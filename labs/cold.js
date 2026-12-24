/* Cold Trace · fictional railway records, never connected to devices.
   Each case describes a different way to select the relevant events. */
window.COLD_LABS = (function(){
  'use strict';
  const cases=[
    {title:'Two departures',pay:200,
      brief:'Summit Rail sent two files named notice.txt. Follow the approved 06:40 notice from dispatch to the station and the public board.',
      task:'Pin the three records with the approved file’s SHA-256, earliest first.',
      hint:'The filename stayed the same. Compare the content digest on each record with the reference. Tap a digest for all 64 characters.',
      question:'What can the matching records establish?',
      answers:['The board logged the same bytes as the approved notice','Every traveller read the notice','The digest proves who wrote the file'],
      lesson:'Matching digests support identical file contents. They cannot identify the author or tell us what a passenger actually saw.'},
    {title:'The moving file',pay:250,
      brief:'A notice disappeared from the staging folder. Follow the Linux file through a recorded rename on the station volume. The capture covers one continuous lifetime without deletion.',
      task:'Pin the write, rename and mode change for the assigned volume and inode, earliest first.',
      hint:'An inode identifies a file within one filesystem while allocated. mtime tracks content modification. ctime reflects a status change, including a permission change.',
      question:'Why is the final ctime later than mtime?',
      answers:['A mode change updated file status without rewriting the notice','ctime is always the file creation time','The matching inode number on the spare disk proves it is the same file'],
      lesson:'The rename record connects the two paths. The mode change explains the later ctime. An inode number alone can recur on another filesystem or be reused after deletion.'},
    {title:'A minute fast',pay:300,
      brief:'The station clock runs 60 seconds fast. Dispatch and the public board agree with the reference clock. Rebuild the handoff around midnight.',
      task:'Pin the three events for the assigned transfer in corrected UTC order.',
      hint:'First convert each local timestamp to UTC. Then subtract the measured clock error. A clock that reads 60 seconds ahead needs 60 seconds taken off.',
      question:'Which order survives the clock correction?',
      answers:['The station received the transfer before the board displayed it','The board displayed the transfer before dispatch sent it','The clock error proves someone changed the log'],
      lesson:'The local readings looked out of order. Correcting the measured error places receipt between dispatch and display. Keep both recorded and corrected times.'},
    {title:'Last train',pay:400,
      brief:'A passenger reported an old notice just before departure. The station clock is 60 seconds fast. Determine which revision the board logged for the final transfer.',
      task:'Pin the four records for the assigned transfer, from approval to display, in corrected UTC order. Compare the final digest with the approved one.',
      hint:'Use the transfer reference to exclude other jobs. An approval and a display can refer to different file contents. Compare both digests before filing.',
      question:'Which finding belongs in the case report?',
      answers:['The board logged a different revision. Preserve both copies and review the handoff.','The board logged the approved bytes. Check the passenger report separately.','The records prove an intentional substitution by a named employee.'],
      lesson:'The file at display differs from the approved copy. The records justify a review, but they do not establish intent.'}
  ];
  const devices={
    Dispatch:{zone:0,volume:'OPS'},Station:{zone:-8,volume:'RAIL'},
    Board:{zone:1,volume:'SIGN'},Spare:{zone:-8,volume:'LAB'}
  };
  return {cases,devices};
})();
