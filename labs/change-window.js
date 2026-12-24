/* Port Meridian · Service agreements and synthetic release notices.
   The version labels are fictional. Each patch applies to one managed service. */
window.CHANGE_WINDOW = (function () {
  'use strict';
  const assets = [
    {
      id:'gate', name:'Ticket gate', host:'gate-01', icon:'globe', team:0, product:'PierPass', version:'2.8.9',
      client:'Gull Point Ferries', owner:'Rin', role:'Terminal manager',
      request:'The gates are reading passes again, but a cancelled ticket still appeared in yesterday’s export. Can you change the booking service without holding the boat?',
      issue:'Cancelled passes may stay valid until the cache refreshes.', priority:'High · public entry',
      test:'Run one valid boarding and one cancelled pass. Only the valid ticket should open the gate.',
      good:'Valid pass admitted once. Cancelled pass refused. Boarding total increased by one.',
      bad:'Both passes opened the gate. Boarding total increased by two.',
      callback:'I’m watching the test lane. The passenger count has to agree with the gate before we reopen.',
      done:'The manifest agrees with the reader. I can release the boarding queue now.',
      defer:'I’ve staffed the manual lane. Keep that fallback until we verify the replacement.',
      impact:'Manual boarding adds waiting time at the pier.'
    },
    {
      id:'relay', name:'Audit relay', host:'relay-02', icon:'router', team:1, product:'ParcelWire', version:'4.1.7',
      client:'Silverline Post', owner:'Tomas', role:'Sorting supervisor',
      request:'Our receiving team needs a complete parcel history. The vendor flagged a queue problem after restarts. Can you preserve the audit trail while you update it?',
      issue:'A restarted relay may acknowledge records before durable storage.', priority:'High · audit continuity',
      test:'Replay 20 numbered test records. Recover all 20 distinct IDs with no extra deliveries.',
      good:'20 delivered. 20 distinct IDs. The receiver confirms all 20 expected IDs.',
      bad:'20 delivered but only 19 distinct IDs. Parcel 14 occurred twice and parcel 18 is absent.',
      callback:'I kept a read-only source list. Row totals alone won’t tell me if a scan is missing.',
      done:'Our destination matches the source list, including the late deliveries. The hold is lifted.',
      defer:'We’ll retain the original spool and reconcile it on the next attempt.',
      impact:'The sorting floor must retain an extra copy of each event.'
    },
    {
      id:'archive', name:'Records vault', host:'vault-03', icon:'vault', team:1, product:'BirchStore', version:'6.3.2',
      client:'Fernhill Dental', owner:'Mara', role:'Practice manager',
      request:'Our last restore opened, but an appointment was missing its attachments. The clinic wants the archive fix and proof we can get a complete record back.',
      issue:'The restore index can omit attached documents.', priority:'High · clinical continuity',
      test:'Open an isolated synthetic appointment and recover all three attachments with the original dates.',
      good:'Appointment opened. Three attachments recovered and all dates agree with the reference.',
      bad:'Appointment opened. Two attachments recovered. One file is missing from the index.',
      callback:'Use the synthetic appointment only. Our clinical team will compare the attachments before signing.',
      done:'The isolated exercise recovered the whole record. I’ve signed the restore check.',
      defer:'We’ll keep the previous recovery procedure in place for the next clinic shift.',
      impact:'Reception must keep a second appointment record.'
    },
    {
      id:'radio', name:'Bulletin desk', host:'studio-04', icon:'tv', team:0, product:'WaveDesk', version:'3.5.8',
      client:'Harbour Radio', owner:'Eli', role:'Station engineer',
      request:'Our accessibility feed is carrying yesterday’s bulletin after failover. The editor sees the new version. Can you make sure listeners get it too?',
      issue:'A standby publisher may distribute an expired bulletin.', priority:'Critical · public notices',
      test:'Switch the rehearsal feed to standby. The independent receiver must see bulletin B42 and its captions.',
      good:'Independent receiver reports B42, current captions and one publication.',
      bad:'The editor displays B42. The independent receiver still reports B41 without captions.',
      callback:'Use the rehearsal output for the probe. The editor preview alone can’t tell us what reached the receiver.',
      done:'I heard the current bulletin and checked the captions on the separate receiver. We’re ready.',
      defer:'I’ll keep the live announcer on duty while your team checks the replacement.',
      impact:'An announcer must cover the standby feed manually.'
    }
  ];
  // Return visits use the same system and installed build, with a new
  // service requirement. Each final-week probe has two plausible shortcuts.
  const followups = {
    'CW-202': {
      issue:'Offline readers may count one boarding twice when they reconnect.',
      request:'Cancelled tickets now stay closed. Yesterday one test boarding appeared twice after a brief outage. Can you check our offline queue?',
      callback:'The purser counts people, even when a reader sends the same receipt twice.',
      test:'Reconnect the rehearsal reader and retry receipt R17. The manifest should contain exactly one R17 and one passenger.',
      good:'Two deliveries acknowledged. One R17 in the manifest. Passenger count rose by one.',
      bad:'Two R17 entries appeared and the count rose twice.',
      done:'The purser matched one passenger to one receipt after the reconnect.'
    },
    'CW-301': {
      issue:'The standby feed may keep playing a withdrawn emergency bulletin.',
      request:'The caption repair held. We’ve now withdrawn the storm warning. Our standby transmitter still has a copy. Can you prove the cancellation reaches the audience?',
      callback:'Test on the rehearsal channel. We have a human announcer standing by for two shifts.',
      test:'Withdraw alert W9 and switch over. A separate receiver must lose W9 and receive the all-clear with captions.',
      good:'Receiver on standby reports W9 absent, all-clear present, captions current.',
      bad:'Editor says withdrawn. Standby receiver plays W9 once before the all-clear.',
      probes:['Withdraw W9, switch to standby and inspect receiver playback and captions',
        'Confirm the withdrawal in the editor’s history',
        'Listen for the all-clear on the primary transmitter'],
      gap:'The editor and primary output can both be correct while the standby feed is stale. Check what reaches a separate receiver.',
      done:'The standby receiver played the all-clear without repeating the withdrawn warning.',
      defer:'The announcer has control. We’ll keep the standby transmitter off air until tomorrow’s rehearsal.'
    },
    'CW-302': {
      priority:'High · passenger privacy',
      issue:'The boarding display may reveal passenger contact details.',
      request:'The counts match now. The storm has moved check-in to a public screen. It needs the queue number, but I spotted an email in the preview.',
      callback:'Use a fictional booking. A supervisor still needs the contact field in the private office.',
      test:'Display booking Q18 in both roles. Public view must show only Q18. Private supervisor view must retain the test contact.',
      good:'Public view shows Q18 alone. Supervisor view shows Q18 and the synthetic contact.',
      bad:'Public view shows Q18 with the synthetic email. Supervisor view also shows it.',
      probes:['Compare Q18 on the public screen and in the private supervisor view',
        'Confirm that the supervisor still sees the contact',
        'Confirm that the public screen hides the contact'],
      gap:'A public screen can hide everything while the private workflow is broken. Confirm what each role can see.',
      done:'Visitors see their queue number and the office can still contact them.'
    },
    'CW-303': {
      issue:'Late events may lose their original scan time during queue recovery.',
      request:'The parcel IDs reconcile. After the storm outage, though, several scans appear to have happened at exactly the same second. Can our team still reconstruct the order?',
      callback:'The source clock and central log both use UTC. Our test events will arrive in reverse order.',
      test:'Deliver P8 then P7. P7 must retain 04:02 UTC and P8 must retain 04:05 UTC, regardless of arrival order.',
      good:'P8 recorded at 04:05 UTC. P7 recorded at 04:02 UTC. Both original scan times match the source.',
      bad:'P7 and P8 both show their replay time of 09:00 UTC.',
      probes:['Replay out of order and compare each stored scan time with the source by ID',
        'Check that two distinct parcels arrived',
        'Sort the central log by arrival time and confirm P8 arrived first'],
      gap:'Counts and receipt order cannot establish when each scan occurred. Match the original time to its parcel ID.',
      done:'The receiver kept the original scan times. We can now reconstruct the route in order.'
    },
    'CW-304': {
      priority:'High · access control',
      issue:'A restored archive may inherit broader viewing permissions.',
      request:'We can restore all three attachments now. We’re moving recovery to an alternate site. I need to know who will be able to open the restored record there.',
      callback:'Use the isolated copy, the two approved test roles and a fictional appointment.',
      test:'After restoration, the clinician test role should open all three files. The reception role should open none.',
      good:'Isolated restore complete. Clinician role opened 3 of 3 files. Reception role was refused all three.',
      bad:'Clinician and reception roles both opened three attachments.',
      probes:['Restore the synthetic record and test each attachment under both test roles',
        'Inspect the permission list on the source archive',
        'Open all restored files with the clinician test role'],
      gap:'A source policy does not prove access on the restored copy. Check legitimate access and refusal on the destination.',
      done:'The clinician can see the restored documents. Reception confirmed that all three stay private.'
    }
  };
  const staff = [
    { name:'Ari', role:'Application engineer', focus:0, icon:'pc', description:'Ticket gate and bulletin desk' },
    { name:'Noa', role:'Data engineer', focus:1, icon:'disk', description:'Audit relay and records vault' },
    { name:'Kit', role:'Reserve engineer', focus:2, icon:'laptop', description:'All four services · outside cover' }
  ];
  const chapters = [
    { name:'Opening tide', brief:'Two clients need updates. Test the fallback, compare the pilot with the owner’s criteria and verify the live service.',
      tickets:[['gate',1,'clean'],['relay',2,'pilot']] },
    { name:'The overnight queue', brief:'The clinic has a narrow recovery deadline. Start there today. Even a successful pilot can fail in production. Reserve a slot tomorrow for any correction.',
      tickets:[['archive',2,'live'],['gate',2,'clean'],['radio',2,'pilot']] },
    { name:'Breakwater', brief:'A storm moves the last sailing forward. Protect the pier and emergency broadcast first. Choose a live test for each service. Allow another day for any failed release.',
      tickets:[['radio',2,'live'],['gate',1,'pilot'],['relay',2,'clean'],['archive',3,'clean']] }
  ];
  const slots = ['06:00','14:00','22:00'];
  const actions = {
    investigate:'Investigate the change record',
    approve:'Confirm the owner’s window',
    prepare:'Test the recovery point',
    pilot:'Run the staging pilot',
    replace:'Request a corrected build',
    deploy:'Deploy in the approved window',
    verify:'Verify the live workflow',
    rollback:'Roll back and reopen',
    close:'Record the verified outcome'
  };
  return {assets,followups,staff,chapters,slots,actions};
})();
