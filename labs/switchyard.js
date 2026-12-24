/* Fictional ferry terminal. All traffic stays inside the model. */
window.SWITCHYARD = (function () {
  'use strict';
  const clients = [
    {name:'Dispatch', icon:'pc', vlan:10, host:11, note:'Ticket office workstation. Staff need both services.'},
    {name:'Kiosk', icon:'tv', vlan:20, host:12, note:'Public departures screen. The manifest is private.'}
  ];
  const services = [
    {name:'Departures', key:'board', icon:'tv', host:'board.pier.test', ip:'10.42.30.10', sample:'Sailing 84 · Gate 2'},
    {name:'Manifest', key:'crew', icon:'vault', host:'crew.pier.test', ip:'10.42.30.20', sample:'Crew roll · 18 confirmed'}
  ];
  const resolver='10.42.30.53';
  const zones={0:'Either',10:'Staff',20:'Public'};
  const targets={dns:'DNS · UDP 53',board:'Departures · TCP 443',crew:'Manifest · TCP 443',all:'All three services'};
  const shifts=[
    {
      name:'Missing from the board', focus:2, icon:'globe', pay:110,
      story:'Rin · We open in twenty minutes. The kiosk says the departures name does not exist. Dispatch can still read the crew list.',
      goal:'Publish the correct IPv4 address for the departures name. Keep the manifest private.',
      hint:'An A record maps a name to an IPv4 address. Look for a DNS reply and compare it with the service directory under Configure.',
      question:'What did the resolver actually report?',
      answers:['The queried name does not exist','The kiosk sent no DNS question','A web server refused a connection'],
      why:'The resolver returned NXDOMAIN, response code 3. This client has no destination address yet, so there is no web connection to diagnose.'
    },
    {
      name:'The rule above', focus:1, icon:'lock', pay:130,
      story:'Noa · Dispatch lost the crew roll just after a policy update. A teammate says there is already a permit for Staff.',
      goal:'Restore staff access by correcting the order or scope of the rules. Keep the kiosk out.',
      hint:'Read the gateway log alongside the capture. This firewall stops at the first matching rule. A later permit may never run.',
      question:'Which evidence locates the drop at our gateway?',
      answers:['A matching deny in the gateway log','A DNS answer containing an address','A SYN without a reply, by itself'],
      why:'A lone SYN only shows an unanswered connection attempt in this sample. The gateway log identifies the rule that dropped this flow.'
    },
    {
      name:'Crossed cables', focus:3, icon:'router', pay:150,
      story:'Ari · Contractors reconnected the kiosk. Our privacy check says it can reach the private service. The gateway policy looks unchanged.',
      goal:'Correct the switch assignment and renew the lease. Prove the kiosk is isolated and still gets departures.',
      hint:'Compare the kiosk address in the first frame with the port plan. In this lab each access VLAN has a different /24 subnet.',
      question:'Why does this kiosk match the staff permit?',
      answers:['Its access port placed it on the staff subnet','The resolver returned a private address','The kiosk connects to TCP port 443'],
      why:'The assigned access VLAN put the kiosk on 10.42.10.0/24. The gateway sees a staff source. Resolving a name alone grants no access.'
    },
    {
      name:'Yesterday’s address', focus:1, icon:'disk', pay:170,
      story:'Noa · We moved the manifest to .20. The directory lists the new endpoint. Dispatch is still using the retired .19 address.',
      goal:'Fix the published A record and clear the stale local answer. Check both warm and fresh clients.',
      hint:'Open DNS and compare the inventory, published record and workstation cache. Clearing one device cannot repair the record for future lookups.',
      question:'Why does the first sample contain no DNS query?',
      answers:['Dispatch reused a cached address','A firewall dropped an outgoing question','The resolver sent a negative answer'],
      why:'The client log shows a cache hit with time remaining. A capture at the client need not include a new lookup. The lab stops on a destination mismatch.'
    },
    {
      name:'Green lights, empty pier', focus:2, icon:'server', pay:190,
      story:'Eli · The network monitor shows a connection. The departures screen reports service unavailable. A checked standby is waiting behind the same address.',
      goal:'Compare the application checks and move departures to the healthy pool. Leave the working manifest alone.',
      hint:'A SYN, SYN-ACK and ACK establish a TCP connection. Compare that result with the separate application monitor. Check the standby content before switching.',
      question:'What proves the failure happened after connection setup?',
      answers:['A completed handshake and a separate HTTP 503 result','The DNS question used UDP','The client transmitted a single SYN'],
      why:'The TCP connection formed. The application monitor received HTTP 503 Service Unavailable. The packet excerpt ends before TLS and contains no HTTP status.'
    },
    {
      name:'Last sailing', focus:0, icon:'laptop', pay:300,
      story:'Rin · The storm took out the gateway. We fitted a blank replacement. Build the minimum service policy and restore the two records before we reopen.',
      goal:'Bring both clients online. Pass every acceptance check, open the pier and recover from the live handover.',
      hint:'Start with DNS for both subnets. Then allow the shared board and the staff-only manifest. Verify guest denial at the firewall, even when DNS is working.',
      question:'What stops the very first request on the blank gateway?',
      answers:['The implicit deny for unmatched traffic','An NXDOMAIN response','An application returning HTTP 503'],
      why:'The resolver never received the question. The gateway logged its default deny. Restore permitted paths and check the answers before testing applications.'
    }
  ];
  return {clients,services,shifts,resolver,zones,targets};
})();
