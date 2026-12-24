/* Each seed generates the same work order for the browser and local kit.
   Files have simple ASCII names and LF endings so the bytes travel unchanged. */
window.AcademyLabs = (function () {
  'use strict';
  const tracks = [
    { name:'Linux operations', icon:'laptop', badge:'Systems operator', client:'Fernhill Dental',
      summary:'Set file permissions, then prepare a private incident extract.',
      links:[['chmod manual','https://man7.org/linux/man-pages/man1/chmod.1.html'],['grep manual','https://man7.org/linux/man-pages/man1/grep.1.html']] },
    { name:'Network defence', icon:'router', badge:'Network defender', client:'Silverline Post',
      summary:'Control which services stay reachable and test the exceptions.',
      links:[['NIST SP 800-41 · Firewall policy','https://csrc.nist.gov/pubs/sp/800/41/r1/final']] },
    { name:'Evidence analysis', icon:'vault', badge:'Evidence analyst', client:'Harbour Radio',
      summary:'Check release files and rebuild a list of unique incident IDs.',
      links:[['NIST SP 800-86 · Forensics','https://csrc.nist.gov/pubs/sp/800/86/final'],['sha256sum manual','https://man7.org/linux/man-pages/man1/sha256sum.1%40%40coreutils.html'],['sort manual','https://man7.org/linux/man-pages/man1/sort.1%40%40coreutils.html']] }
  ];
  const titles = ['Shared by mistake','Private extract','The sorting floor','Exception first',
    'The trusted copy','Double delivery','Clinic handoff','Depot cutover','Broadcast review'];
  const trackOf = i => i < 6 ? Math.floor(i/2) : i-6;
  const file = (text, mode='644') => ({ text, mode });
  function linux(lab, rng) {
    if (lab.i !== 1) {
      const [privateName, shared] = rng.shuffle(['blue','amber','green']).slice(0,2).map(s=>s+'.txt');
      lab.files[privateName] = file('Fictional intake notes ' + lab.seed + '\n','666');
      lab.files[shared] = file('Shift rota ' + lab.seed + '\n','666');
      lab.modes[privateName] = '600';
      lab.modes[shared] = '640';
      lab.goals.push(`Keep ${privateName} readable and writable only by its owner. Give ${shared} owner read/write and group read. No execution or other access.`);
      lab.steps.push('ls -l',`chmod 600 ${privateName}`,`chmod 640 ${shared}`,'ls -l');
      lab.lesson.push('In a numeric mode the digits describe owner, group and everyone else. Read adds 4, write 2 and execute 1. A plain text note needs no execute bit. Confirm the group is appropriate before granting group read.');
      lab.after.push('The private note has mode 600. The rota has 640, so a group member can read it without modifying it. These checks model regular Unix permissions only.');
    }
    if (lab.i !== 0) {
      const desk = rng.pick(['west','east','north','south']);
      const rows = rng.shuffle(['DENIED','ALLOWED','DENIED','ALLOWED','DENIED','DENIED','ALLOWED','DENIED'])
        .map((event,n) => `08:${10+n} desk=${n%3===0?'mobile':desk} result=${event} ticket=${rng.int(110,990)}`);
      const needle = `desk=${desk} result=DENIED`;
      lab.files['access.log'] = file(rows.join('\n')+'\n','600');
      lab.files['review.txt'] = file('','600');
      lab.outputs['review.txt'] = rows.filter(line=>line.includes(needle)).join('\n')+'\n';
      lab.modes['review.txt'] = '600';
      lab.goals.push(`Replace review.txt with the complete DENIED lines for the ${desk} desk only. Preserve order and keep review.txt owner read/write only.`);
      lab.steps.push('cat access.log',`grep -F '${needle}' access.log > review.txt`,'cat review.txt','ls -l');
      lab.lesson.push('grep -F searches for literal text. Quote a phrase containing spaces. Redirect with > to replace the pre-created private output. Check the destination before pressing Enter.');
      lab.after.push('The extract excludes successful events and unrelated desks. A denial alone does not establish that someone gained access.');
    }
  }

  function network(lab, rng) {
    const subnet = '10.' + rng.int(10,99) + '.' + rng.int(1,240) + '.';
    const [relay,desk,kiosk] = rng.sample([11,17,22,38,43,59],3).map(n=>subnet+n);
    const server = subnet+'90', network = subnet+'0/24';
    const archive = rng.pick([6514,7443,8443]), web = rng.pick([443,9443]);
    const broad = lab.i !== 2;
    const rules = [
      ['allow',network,web],['deny',kiosk,web],['allow',relay,archive],
      ['allow',desk,web],['allow',network,archive],['allow','0.0.0.0/0',web]
    ];
    const labels = rng.shuffle(['A','B','C','D','E','F']);
    const catalog = rules.map(([act,ip,port],n) => ({ id:labels[n],act,ip,port,proto:'tcp' }));
    const clients = [[relay,'Relay'],[desk,'Desk'],[kiosk,'Kiosk'],[subnet+'203','Spare'],['192.0.2.42','External']];
    const flows = [];
    for (const [ip,name] of clients) {
      for (const port of [archive, web]) {
        const allow = port === archive ? ip === relay : broad ? ip.startsWith(subnet) && ip !== kiosk : ip === desk;
        flows.push({ip,name,port,allow});
      }
    }
    const target = broad ? [labels[1],labels[0],labels[2]] : [labels[2],labels[3]];
    const initial = broad ? [labels[0],labels[1],labels[2],labels[4],labels[5]] : [labels[4],labels[5]];
    lab.net = { clients, server, network, archive, web, flows, catalog: rng.shuffle(catalog), initial };
    lab.goals.push(`Only Relay (${relay}) may send archive traffic to ${server} on TCP ${archive}. Block all other archive senders.`,
      broad ? `Allow TCP ${web} from ${network} except Kiosk (${kiosk}). Block outside traffic.`
        : `Only Desk (${desk}) may reach TCP ${web}. Block all other web traffic.`,
      `Use exactly ${target.length} active rules. The first matching rule wins. Unmatched traffic is denied.`);
    lab.steps.push('Active rule order · ' + target.join(' → '));
    lab.lesson.push('A /24 matches the first three address octets here. A single address matches only that sender. Read each service separately, from the top. Place a narrow exception ahead of a wider rule. Check both required and forbidden paths.');
    lab.after.push('The relay can deliver records without opening archive access to the entire subnet. The policy simulator checks inbound IPv4 TCP decisions. It never changes a host firewall.');
  }

  function evidence(lab, rng) {
    if (lab.i !== 5) {
      const winner = rng.pick(['take-a.txt','take-b.txt','take-c.txt']);
      const original = `Approved bulletin ${rng.int(1000,9999)}\nDeparture ${rng.int(11,21)}:30\n`;
      const digest = Eng.sha256(original);
      for (const name of ['take-a.txt','take-b.txt','take-c.txt']) {
        lab.files[name] = file(name===winner ? original : name=== 'take-b.txt' ? original.replace(':30',':35') :
          name==='take-c.txt' ? original.replace(':30',':45') : original.replace(':30',':20'),'444');
      }
      lab.files['trusted.txt'] = file(digest+'\n','444');
      lab.outputs['verified.txt'] = original;
      lab.outputs['verified.sha256'] = digest+'  verified.txt\n';
      lab.goals.push('The station supplied trusted.txt through a verified channel. Find the take with that SHA-256 digest. Copy its bytes to verified.txt and save the standard sha256sum line for verified.txt in verified.sha256.');
      lab.steps.push('cat trusted.txt','sha256sum take-*.txt',`cp ${winner} verified.txt`,'sha256sum verified.txt > verified.sha256','cat verified.sha256');
      lab.lesson.push('The first column of sha256sum is a file digest. Compare the entire value against the independent reference, then verify the working copy. Newlines affect the bytes. Keep every original intact.');
      lab.after.push('A matching digest establishes agreement with the trusted reference for this exercise. It cannot tell you who authored the bulletin or whether its message is true.');
    }
    if (lab.i !== 4) {
      const channel = rng.pick(['west','coast','harbour']);
      const ids = rng.sample(Array.from({length:60},(_,i)=>'EV-'+(110+i)),5);
      const records = rng.shuffle([0,1,2,0,1,3,3,4]).map((idx,n) =>
        `${idx < 3 ? channel : 'studio'},${ids[idx]},${n%2?'mirror':'main'}`);
      lab.files['delivery.csv'] = file(records.join('\n')+'\n','444');
      lab.outputs['ids.txt'] = ids.slice(0,3).sort().join('\n')+'\n';
      lab.goals.push(`In delivery.csv the columns are channel, event ID and collector. Write the distinct IDs for ${channel} to ids.txt in ascending order, one per line. Keep the original rows.`);
      lab.steps.push('cat delivery.csv',`grep '^${channel},' delivery.csv | cut -d, -f2 | sort -u > ids.txt`,'cat ids.txt');
      lab.lesson.push('The ^ anchor matches the beginning of the row. Use cut -d, -f2 for the second column and sort -u to sort and remove duplicates. This simple format has no quoted commas.');
      lab.after.push('Multiple collectors saw some of the same IDs. A count of lines would have overstated distinct events. The original export retains all observations.');
    }
  }
  function build(i,seed) {
    const track = trackOf(i), rng = new Eng.World(seed);
    const lab = { i, seed, track, exam:i>=6, title:titles[i], files:{}, modes:{}, outputs:{}, goals:[], steps:[], lesson:[], after:[] };
    [linux,network,evidence][track](lab,rng);
    if (!lab.net) lab.goals.push('Leave all source file contents intact. End each output line with a newline.');
    return lab;
  }
  return { tracks, titles, trackOf, build };
})();
