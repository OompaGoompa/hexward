/* The pier runs a Linux timetable publisher and a Windows display worker.
   Both consoles are simulations. Commands are matched locally as data. */
window.STATION_LABS = (function () {
  'use strict';
  const file='/srv/beacon/sailings.csv', layout='C:\\Pier\\layout.ini';
  const hosts=[
    {id:'pier-lnx',name:'Linux',service:'beacon.service',file,
      guide:'The CSV belongs to root and group pier. The beacon worker belongs to pier. The owner needs read and write, the group read only, and everyone else no access. The worker reads the file at startup.',
      commands:[
        ['status','systemctl status beacon.service','Check whether the publisher is running.'],
        ['logs','journalctl -u beacon.service -n 5 --no-pager','Read up to five recent entries for this unit.'],
        ['access',`stat -c "%a %U %G" ${file}`,'Print numeric permissions, owner and group. Each digit adds read (4), write (2) and execute (1).'],
        ['repair',`chmod 640 ${file}`,'Set owner read/write, group read and no other access. Check ownership first.'],
        ['start','systemctl start beacon.service','Start the existing service. Recheck status after a change.']
      ]},
    {id:'pier-win',name:'Windows',service:'PierDisplay',file:layout,
      guide:'The PierSvc service account needs Read on the layout file. SYSTEM and Administrators retain Full control. This lab file has explicit entries only. The worker reads it every time it renders a departure.',
      commands:[
        ['status','Get-Service -Name PierDisplay','Read the display worker’s current state.'],
        ['logs',"Get-WinEvent -FilterHashtable @{LogName='Application';ProviderName='PierDisplay'} -MaxEvents 5",'Read the five newest application events from this provider.'],
        ['access',`icacls ${layout}`,'Inspect the access list. R means Read, M Modify and F Full control.'],
        ['repair',`icacls ${layout} /grant:r 'PierSvc:R'`,'Replace the explicit allow entry for PierSvc with Read. Keep the maintenance entries intact.'],
        ['start','Start-Service -Name PierDisplay','Start the existing display service and then query its state again.']
      ]}
  ];
  const cases=[
    {title:'Before first light',time:'04:10',pay:120,scope:[0],on:[false,true],mode:'640',acl:'R',
      call:'The operator paused the timetable publisher during maintenance. Dispatch has cleared it to resume. Check the handoff before starting it.',
      logs:['Maintenance stop acknowledged. Publication paused.','Waiting for a new timetable.'],
      ask:'What establishes that passengers can see the new schedule?',
      answers:['The test sailing matches on the public board','The service start returned without an error','The worker has read permission'],
      lesson:'A successful start is one step. The end-to-end test shows whether the expected departure actually reached the board.'},
    {title:'A sealed timetable',time:'04:25',pay:160,scope:[0],on:[false,true],mode:'600',acl:'R',
      call:'A replacement CSV arrived. The publisher failed at startup. Keep the timetable private and restore only the access the worker needs.',
      logs:['Startup failed. Permission denied opening '+file+'.','No fresh timetable received.'],
      ask:'Why does mode 640 fit this file?',
      answers:['The pier group can read without editing','The pier group becomes the owner','Every local user can read the file'],
      lesson:'The three digits describe owner, group and other access. The existing group membership lets the worker read with a group digit of 4.'},
    {title:'The quiet concourse',time:'04:40',pay:160,scope:[1],on:[true,false],mode:'640',acl:'R',
      call:'Dispatch is publishing. The concourse screens still show a previous sailing after a planned Windows service stop. Return them to use.',
      logs:['Published the morning timetable.','Maintenance complete. PierDisplay stopped for the screen replacement.'],
      ask:'Where was the interruption?',
      answers:['The display worker had stopped','The Linux publisher lacked group access','A more permissive layout file was needed'],
      lesson:'The provider log explains the planned stop. A fresh service query and a test sailing establish recovery.'},
    {title:'One right too many',time:'05:00',pay:190,scope:[1],on:[true,true],mode:'640',acl:'M',
      call:'Both services are running. A permissions review flagged the display account after a layout change. Preserve the maintenance accounts.',
      logs:['Published the morning timetable.','Layout loaded. Maintenance review requested for the file access list.'],
      ask:'Why did an apparently healthy screen still need a change?',
      answers:['The display account could modify the layout','The account could not read the layout','Administrators had lost all access'],
      lesson:'A working service can have excess rights. Check both the exact permission and the rendered content.'},
    {title:'Storm crossing',time:'05:30',pay:300,scope:[0,1],on:[false,true],mode:'600',acl:'Missing',
      call:'A storm forced us onto two replacement hosts. Restore the publisher and the display worker. The crew needs proof from both hosts before reopening.',
      logs:['Startup failed. Permission denied opening '+file+'.','Layout read failed. Access denied. Worker remains running with a cached screen.'],
      ask:'What would a process-only check miss during the crossing?',
      answers:['A running display can keep showing a cached sailing','The screen always stops when the publisher stops','A running worker proves that layout access is correct'],
      lesson:'The two faults were independent. The publisher needed group read access, and a running display needed its own layout permission. A new sailing tested the whole path.'}
  ];
  return {hosts,cases};
})();
