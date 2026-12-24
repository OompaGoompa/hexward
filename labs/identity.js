/* Gull Point's fictional tenant. The people are the Change Window team.
   Access here is specific to this customer, independent of shift bookings. */
window.ACCESS_DESK = (function () {
  'use strict';
  const roles=[
    {name:'Dispatch',permissions:['manifest.read']},
    {name:'Publisher',permissions:['board.publish']},
    {name:'Duty lead',permissions:['manifest.read','board.publish','roles.manage']}
  ];
  const tickets=[
    {id:'GP-41',title:'First boarding',who:0,pay:140,role:'Dispatch',
      note:'Rin · I’ve approved Ari to read the crew manifest. No publishing or account administration. Verify the new starter at the desk before issuing access.',
      hint:'Compare the badge on the approved roster with the person at the desk. Create a named account and bind a security key with a local PIN. Grant only Dispatch.',
      lesson:'An identity check ties the account to the right person. Multifactor authentication (MFA) checks who signs in. Role assignments limit what they can do.'},
    {id:'GP-52',title:'A change of duty',who:0,pay:180,role:'Publisher',
      note:'Rin · Ari moves to passenger communications today. Keep the same account. Allow departures updates and withdraw all access to the manifest, including yesterday’s open tab.',
      hint:'Permissions from multiple roles add together. Compare a new permission check with the open manifest session. The app took a copy of the old grant at sign-in.',
      lesson:'A role change must remove obsolete permissions as well as grant new ones. An app session that retained the old permission needs separate attention.'},
    {id:'GP-63',title:'Two green ticks',who:0,pay:220,role:'Publisher',
      note:'SOC · Two sign-ins for Ari passed MFA within minutes. One device was issued for this shift. Correlate the records, preserve the evidence and contain the disputed access.',
      hint:'Read the sign-ins, equipment log and independent callback. Identify the disputed session before containment. End both kinds of sessions and complete the supervised recovery before restoring Ari.',
      lesson:'Successful MFA is one piece of evidence. The equipment record and a callback through a trusted channel help identify the disputed session. The cause still needs investigation.'},
    {id:'GP-74',title:'The last contractor',who:2,pay:200,role:'No access',
      note:'Rin · Kit’s ferry support contract ended at 18:00. Retire the ferry account, including the temporary exception. Preserve the record and keep Ari’s publishing access working.',
      hint:'Check the role and the direct grant separately. Disable new sign-ins, revoke identity sessions and close the application session. Retain the disabled account for this audit.',
      lesson:'The contractor had a direct permission outside the role. Checking only the group list would miss that grant. Testing the existing session also reveals whether the app enforced revocation.'}
  ];
  const people=CHANGE_WINDOW.staff.map((staff,n)=>({
    name:staff.name,icon:staff.icon,account:['ari','noa','kit'][n]+'@pier.test',
    assignment:['Ferry employee','Duty lead','Outside cover'][n]
  }));
  function evidence(seed) {
    const rng=new Eng.World(seed);
    const known='LT-'+rng.int(110,189), other='LT-'+rng.int(210,289);
    const disputed=rng.int(0,1);
    const signins=['08:12','08:19'].map((time,n)=>({
      time,device:n===disputed?other:known,session:'S-'+(rng.int(100,499)+n*500)
    }));
    return {signins,disputed,sources:[
      {name:'Sign-in history',icon:'log',text:signins.map(x=>`${x.time} · ${x.session} · ${x.device} · MFA passed · Board opened`)},
      {name:'Equipment register',icon:'laptop',text:[`07:55 · ${known} issued to Ari for the morning sailing.`,`${other} has no assignment to Ari in the register.`]},
      {name:'Call the roster number',icon:'phone',text:[`08:31 · Ari confirms using ${known} at ${signins[1-disputed].time}.`,
        `“Only once. I didn’t open another session.” The analyst used the pre-existing staff directory.`]}
    ]};
  }
  return {roles,tickets,people,evidence};
})();
