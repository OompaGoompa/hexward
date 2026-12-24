/* Write a short, synthetic Ethernet PCAP from a client-side observation.
   No input addresses, traffic collection, sockets or transmit path. */
window.YardCapture = (function () {
  'use strict';
  const u16=n=>[n>>>8&255,n&255];
  const u32=n=>[...u16(n>>>16),...u16(n)];
  const ip=s=>s.split('.').map(Number);
  const name=s=>s.split('.').flatMap(x=>[x.length,...Array.from(x,c=>c.charCodeAt(0))]).concat(0);
  function checksum(data) {
    let sum=0;
    for (let n=0;n<data.length;n+=2) sum+=(data[n]<<8)+(data[n+1]||0);
    while (sum>65535) sum=(sum&65535)+(sum>>>16);
    return 65535-sum;
  }
  function dns(p) {
    const yes=p.reply && !!p.addr, no=p.reply && !p.addr;
    const body=[...u16(p.id),...u16(no?0x8503:yes?0x8500:0x0100),0,1,0,+yes,0,+no,0,0,
      ...name(p.host),0,1,0,1];
    if (yes) body.push(192,12,0,1,0,1,...u32(120),0,4,...ip(p.addr));
    if (no) {
      const soa=[...name('ns.pier.test'),...name('hostmaster.pier.test'),
        ...[1,3600,600,86400,60].flatMap(u32)];
      body.push(...name('pier.test'),0,6,0,1,...u32(60),...u16(soa.length),...soa);
    }
    return body;
  }
  function ethernet(p,index) {
    const udp=p.kind==='DNS', proto=udp?17:6;
    const addresses=[...ip(p.src),...ip(p.dst)];
    const segment=[...u16(p.sport),...u16(p.dport)];
    if (udp) {
      const data=dns(p);
      segment.push(...u16(data.length+8),0,0,...data);
    } else {
      const seq=p.reply?8000:p.kind==='ACK'?1001:1000;
      const ack=p.reply?1001:p.kind==='ACK'?8001:0;
      segment.push(...u32(seq),...u32(ack),80,p.reply?18:ack?16:2,...u16(16384),0,0,0,0);
    }
    const sum=checksum([...addresses,0,proto,...u16(segment.length),...segment]);
    segment.splice(udp?6:16,2,...u16(udp && sum===0?65535:sum));
    const header=[69,0,...u16(20+segment.length),...u16(index+1),64,0,p.reply?63:64,proto,0,0,...addresses];
    header.splice(10,2,...u16(checksum(header)));
    const device=[2,0,0,0,1,p.client+1], gateway=[2,0,0,0,2,1];
    const bytes=[...(p.reply?device:gateway),...(p.reply?gateway:device),8,0,...header,...segment];
    while (bytes.length<60) bytes.push(0);
    return bytes;
  }
  function pcap(probe) {
    // Big-endian classic PCAP, microseconds, Ethernet without FCS.
    const file=[...u32(0xa1b2c3d4),0,2,0,4,...u32(0),...u32(0),...u32(65535),...u32(1)];
    probe.records.forEach((p,i)=>{
      const bytes=ethernet(p,i);
      file.push(...u32(1767225600),...u32(p.ms*1000),...u32(bytes.length),...u32(bytes.length),...bytes);
    });
    return Uint8Array.from(file);
  }

  // Small display-filter grammar for the fields present in these excerpts.
  // No evaluation of source text or access to the host network.
  function displayFilter(text) {
    if (!text.trim()) return ()=>true;
    const terms=text.trim().split(/\s*(?:&&|\band\b)\s*/);
    if (text.length>160 || terms.length>4) throw new Error('Use up to four short conditions.');
    const predicates=terms.map(term=>{
      const dns=p=>p.kind==='DNS';
      if (term==='dns' || term==='udp') return dns;
      if (term==='tcp') return p=>!dns(p);
      if (term==='ip') return ()=>true;
      const test=/^([a-z.]+)\s*==\s*([0-9.]+)$/.exec(term);
      if (!test) throw new Error('Use a protocol or a field == value comparison. Join conditions with &&.');
      const [,field,value]=test;
      if (['ip.addr','ip.src','ip.dst'].includes(field)) {
        const parts=value.split('.');
        if (parts.length!==4 || parts.some(x=>!/^(0|[1-9]\d{0,2})$/.test(x) || Number(x)>255))
          throw new Error('Enter an IPv4 address with four decimal octets.');
        return p=>field==='ip.addr'?p.src===value || p.dst===value:p[field.slice(3)]===value;
      }
      const n=Number(value);
      if (!/^(0|[1-9]\d{0,4})$/.test(value) || n>65535) throw new Error('Use a decimal integer from 0 to 65535.');
      if (field==='tcp.port' || field==='udp.port')
        return p=>dns(p)===(field==='udp.port') && (p.sport===n || p.dport===n);
      if (field==='dns.flags.rcode' && n<=15)
        return p=>dns(p) && p.reply && (p.addr?0:3)===n;
      if (['tcp.flags.syn','tcp.flags.ack'].includes(field) && n<=1)
        return p=>!dns(p) && Number(p.kind!==(field==='tcp.flags.syn'?'ACK':'SYN'))===n;
      throw new Error('Check the supported field list. Flags take 0 or 1 and DNS codes take 0 to 15.');
    });
    return p=>predicates.every(fn=>fn(p));
  }

  function python() {
    return `"""Read a Hexward Switchyard PCAP locally using only Python 3.8+.
Usage: python read_pier.py pier.pcap
This small teaching decoder handles the lab's Ethernet/IPv4 excerpts only.
It opens a file and prints JSON lines. No capture privileges are needed.
"""
import argparse
import json
import struct
import sys


def word(data, offset):
    return struct.unpack_from("!H", data, offset)[0]


def address(data):
    return ".".join(str(byte) for byte in data)


def decode(frame):
    if len(frame) < 42 or frame[12:15] != b"\\x08\\x00\\x45":
        raise ValueError("expected Ethernet and IPv4 without options")
    end = 14 + word(frame, 16)
    if end > len(frame) or end < 42 or word(frame, 20) & 0x3fff:
        raise ValueError("incomplete or fragmented IP packet")
    body = frame[34:end]
    row = dict(src=address(frame[26:30]), dst=address(frame[30:34]),
               sport=word(body, 0), dport=word(body, 2))
    if frame[23] == 6 and len(body) >= 20:
        row["kind"] = {2: "SYN", 18: "SYN-ACK", 16: "ACK"}.get(body[13], "TCP")
        return row
    if frame[23] != 17 or 53 not in (row["sport"], row["dport"]) or word(body, 4) != len(body):
        raise ValueError("expected a lab DNS or TCP segment")
    msg = body[8:]
    if len(msg) < 17 or word(msg, 4) != 1:
        raise ValueError("expected one DNS question")
    pos, labels = 12, []
    while pos < len(msg) and msg[pos]:
        size = msg[pos]
        if size > 63 or pos + size >= len(msg):
            raise ValueError("bad question label")
        labels.append(msg[pos+1:pos+1+size].decode("ascii"))
        pos += size + 1
    if msg[pos:pos+5] != b"\\x00\\x00\\x01\\x00\\x01":
        raise ValueError("expected an IN A question")
    pos += 5
    row.update(kind="DNS", name=".".join(labels), transaction=word(msg, 0))
    if msg[2] & 128:
        row["rcode"] = msg[3] & 15
        if word(msg, 6):
            if (pos + 16 > len(msg) or msg[pos:pos+6] != b"\\xc0\\x0c\\x00\\x01\\x00\\x01"
                    or word(msg, pos+10) != 4):
                raise ValueError("expected a lab A answer")
            row["answer"] = address(msg[pos+12:pos+16])
            row["ttl"] = struct.unpack_from("!I", msg, pos+6)[0]
    return row


def read_capture(source):
    header = source.read(24)
    if (header[:8] != bytes.fromhex("a1b2c3d400020004")
            or header[20:24] != bytes.fromhex("00000001")):
        raise ValueError("choose a Switchyard Ethernet PCAP")
    rows = []
    while True:
        record = source.read(16)
        if not record:
            return rows
        if len(record) != 16 or len(rows) >= 100:
            raise ValueError("bad record header or too many frames")
        seconds, micros, size, original = struct.unpack("!IIII", record)
        if not 1 <= size <= 65535 or size != original or micros >= 1000000:
            raise ValueError("unexpected frame length or timestamp")
        frame = source.read(size)
        if len(frame) != size:
            raise ValueError("incomplete frame")
        rows.append(dict(frame=len(rows)+1, **decode(frame)))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("file")
    args = parser.parse_args()
    try:
        with open(args.file, "rb") as source:
            packets = read_capture(source)
        if not packets:
            print("No frames in this excerpt.", file=sys.stderr)
        for packet in packets:
            print(json.dumps(packet))
    except (OSError, ValueError, struct.error) as error:
        parser.error(str(error))
`;
  }
  return {pcap,displayFilter,python};
})();
