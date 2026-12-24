/* Cloudline. All principals, keys and events are synthetic. Each flight
   starts with a new configuration for the same weather service. */
window.CLOUD_LABS = (function () {
  'use strict';
  const roles=['Pilot','Weather','Clerk'], paths=['charts','crew','archive'], actions=['GetObject','PutObject'];
  // A slot is [source, principal, effect, action, key prefix]. Identity
  // policies are attached to a role. Bucket rules name that role directly.
  const base=[
    ['Role','Pilot','Allow','GetObject','charts'],
    ['Role','Weather','Allow','PutObject','charts'],
    ['Role','Clerk','Allow','GetObject','crew'],
    ['Bucket','Pilot','Deny','GetObject','crew']
  ];
  const flights=[
    {title:'Crew manifest',pay:150,focus:[0,0,1],
      brief:'A pilot reported seeing a crew list. Find the successful Pilot read of the current crew file. Keep chart downloads working.',
      slots:[{index:0,choices:['*','off','charts','archive']}],
      question:'What did the successful read establish?',
      answers:['The service accepted the crew file request','The pilot shared the file with someone','Every account could read the file'],
      lesson:'A successful GetObject event shows the request succeeded. The event alone cannot tell us what happened to the data afterwards.'},
    {title:'Missing weather',pay:190,focus:[1,1,0],
      brief:'Weather sent a new chart but the crew still sees yesterday’s forecast. Find the denied upload. Move the writer off the archive.',
      slots:[{index:1,choices:['archive','charts','*','off']}],
      question:'Why check an archive upload as well?',
      answers:['The writer needs charts only','Every reader must be a writer','A denied upload proves the archive is empty'],
      lesson:'A positive test checks a needed action. A negative test catches extra access that a successful chart upload would hide.'},
    {title:'Ground stop',pay:230,focus:[0,0,0],
      brief:'A new bucket rule grounded the morning flight. Pin the rejected Pilot chart read. Retain an explicit block on Pilot reads of crew files.',
      slots:[{index:3,choices:['*','charts','off','crew']}],
      guard:true,question:'The Pilot role already allows chart reads. Why did they fail?',
      answers:['A matching bucket deny overrode the role grant','An allow is always evaluated last','All bucket policies block all role policies'],
      lesson:'A matching explicit deny wins. Removing it entirely would leave the crew block dependent on the absence of a grant. The approval requires that safeguard to remain.'},
    {title:'Last airlift',pay:330,focus:[0,0,2],
      brief:'A restored bucket policy went live before the last flight. Find the successful Pilot read of an archived chart. Remove the old bucket grant, limit Clerk to crew and restore Weather uploads.',
      slots:[{index:4,choices:['archive','*','off','charts']},{index:2,choices:['*','crew','off','charts']},{index:1,choices:['off','archive','charts','*']}],
      guard:true,question:'Why did narrowing the Pilot role alone leave the archive accessible?',
      answers:['The bucket separately granted the role a read','Object keys ignore the prefix','Upload permission includes read permission'],
      lesson:'In this account the role and bucket can each grant access. Remove the redundant bucket grant, then test required work and forbidden requests together.'}
  ];
  return {roles,paths,actions,base,flights};
})();
