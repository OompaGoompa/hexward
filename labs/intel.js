/* Fictional reports for the cable observatory. Times and values are
   generated locally. Sharing choices never transmit anything. */
window.INTEL_LABS = (function(){
  'use strict';
  const marks={
    'AMBER+STRICT':{rule:'Only people in your organisation who need this to protect it.',audience:'Our internal incident team on duty'},
    AMBER:{rule:'Your organisation and its clients, only where needed for protection.',audience:'Our team and the affected client’s duty lead'},
    GREEN:{rule:'Peers and partners within the named community. Keep it off public channels.',audience:'Members of the private port security community'}
  };
  const routes=[...Object.values(marks).map(m=>m.audience),'Everyone on the public status page'];
  const cases=[
    {title:'A quiet buoy',pay:150,mark:'AMBER+STRICT',source:'Coast watch',trust:'Moderate',
      report:'A partner flagged a name seen in suspicious mail. Check whether a buoy console reached the destination.',
      sensor:'Resolver',event:'Name lookup denied',context:'Gateway',note:'No connection recorded. Egress logs complete for this interval.',
      action:'Record the blocked lookup and monitor the console',
      alternatives:['Report a confirmed data leak','Declare the entire fleet clean'],
      why:'The resolver denied the lookup. The gateway adds no evidence of a connection in this interval. Neither record establishes the health of every device.'},
    {title:'Shared waters',pay:190,mark:'GREEN',source:'Port security community',trust:'Low',ip:true,
      report:'A tip names an address shared by several services. Check the service used before interrupting the tide gauges.',
      sensor:'Gateway',event:'Connection allowed',context:'Proxy',note:'Tide feed at tides.example. Service owner confirms scheduled sync.',
      action:'Document the approved sync and keep the feed online',
      alternatives:['Cut access to the shared address for every site','Dismiss every future alert from the address'],
      why:'The matching address also serves a verified tide feed. This session has a local explanation. Keep other sessions open to review.'},
    {title:'The old chart',pay:220,mark:'AMBER',source:'Harbour response team',trust:'High',ip:true,expired:true,
      report:'An old address bulletin has a review deadline. Compare it with the event time and look for an ownership update.',
      sensor:'Gateway',event:'Connection allowed',context:'Provider',note:'Provider confirms reassignment to the new weather service.',
      action:'Retire the old rule for this address and request fresh context',
      alternatives:['Block the new tenant on the old report alone','Delete the original report and all its history'],
      why:'The report expired before this match and the address changed hands. Preserve the history. Expiry alone would not prove the traffic safe.'},
    {title:'Second signal',pay:260,mark:'AMBER+STRICT',source:'Cable response team',trust:'Moderate',
      report:'A client reported a suspicious destination. Check for a completed transfer and independent evidence from the device.',
      sensor:'Proxy',event:'Download completed',context:'Endpoint',note:'Unapproved program launched from the download. No change ticket.',
      action:'Escalate the affected device and preserve both records',
      alternatives:['Close the report because confidence is moderate','Announce that every client lost data'],
      why:'The transfer and unexpected launch justify an incident review for this device. The records do not identify an actor or prove data loss.'},
    {title:'Midnight crossing',pay:330,mark:'AMBER',source:'Ferry security desk',trust:'High',
      report:'A ferry client reports a suspicious destination. The overnight crew may also be running a drill. Let the local evidence decide.',
      sensor:'Proxy',event:'File retrieved',context:'Endpoint',note:'Unexpected launch. The duty officer confirms no exercise was approved.',
      action:'Open an incident for this device and preserve the timeline',
      alternatives:['Close as an authorised drill','Declare an organisation-wide compromise'],
      why:'The transfer and unapproved launch warrant escalation. Keep the scope to the affected device until other records support a wider finding.'}
  ];
  const drill={context:'Change desk',note:'Approved drill. The duty officer confirms the device, time and test file.',
    action:'Record this authorised exercise and review other hits separately',
    alternatives:['Declare an emergency across all ferry terminals','Permanently trust the reported destination'],
    why:'The change desk verified this exercise on this device. A match on another host still needs its own review.'};
  return {marks,routes,cases,drill};
})();
