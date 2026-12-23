/* Dead Air · fictional exports from Port Meridian. The first option in each
   decision is the supported one. The UI shuffles them independently. */
window.DEAD_AIR = [
  {
    title: 'The midnight boat', client: 'Gull Point Ferries', icon: 'globe',
    brief: 'A passenger paid a “priority boarding” fee after the radio announced a cancelled sailing. The ferry never stopped running. Your phone rings while the last boat is still loading.',
    collect: 'The station keeps only the last 30 minutes of playback history. The duty manager has authorized you to preserve records. What do you collect first?',
    intake: [
      ['Export the expiring playback log with its clock offset and record who collected it', 'The playback record can show what actually went on air. Preserve the original export and examine a copy.'],
      ['Wait for the morning team to request all the logs together', 'The playback history will be overwritten before the morning shift.'],
      ['Take a picture of the current timetable and close the request', 'The timetable shows what should have happened. It cannot establish what listeners heard.']
    ],
    objective: 'Pin the production bulletin change and the first confirmed broadcast of that same revision. Exclude rehearsal traffic.',
    rows: [
      ['F1','2026-06-19T00:01:10Z','Off-air recorder','B17','First broadcast of priority boarding fee'],
      ['F2','2026-06-18T16:54:00-07:00','Ferry desk','B16','Scheduled sailing confirmed'],
      ['F3','2026-06-18T19:59:30-04:00','Publisher','B17','Production text changed by vendor session V42'],
      ['F4','2026-06-18T23:58:30Z','Studio','B17','Rehearsal on isolated test output'],
      ['F5','2026-06-18T17:04:10-07:00','Off-air recorder','B17','Repeat bulletin'],
      ['F6','2026-06-19T01:00:10+01:00','Publisher','B18','Weekend timetable drafted']
    ],
    pair: ['F3','F1'],
    advice: ['The studio rehearsal carries the right revision but never reached listeners.', 'Follow B17 through midnight UTC. Find the first recorder entry after the production edit.'],
    question: 'The ferry desk denies the fee. What should the duty manager do now?',
    choices: [
      ['Stop B17, issue a verified correction and preserve the session history', 'An independent recording confirms B17 aired. The session label gives you a lead without identifying the person behind it.'],
      ['Wait to identify the operator before correcting the notice', 'Listeners are still hearing the false fee request. The manager can correct the broadcast while the investigation continues.'],
      ['Name the vendor employee as the offender', 'A session identifier cannot identify the person using that session.']
    ],
    clue: 'B17 aired after an edit from vendor session V42.',
    ending: 'The ferry crew reads the correction over the pier speakers. The station engineer finds V42 on another client’s records.'
  },
  {
    title: 'The borrowed badge', client: 'Harbour Radio', icon: 'router',
    brief: 'A former contractor calls the studio. Their project ended last month, yet a vendor session is still appearing in reports. The engineer wants to know whether disabling a grant stopped access.',
    collect: 'Which records will let you distinguish a policy change from an actual end to access?',
    intake: [
      ['Preserve the grant audit and the application’s session activity with their original clocks', 'A grant audit records an administrative change. Application activity tells you whether a session was still accepted.'],
      ['Collect only today’s list of enabled users', 'A current list cannot show what the application accepted at the time.'],
      ['Replace historical entries with the corrected end date', 'Correct the live configuration separately. Rewriting history loses the evidence you need to compare.']
    ],
    objective: 'Pin the withdrawal of the V42 grant and the first successful application action under V42 after withdrawal.',
    rows: [
      ['R1','2026-06-19T00:07:03Z','Billing app','V42','Invoice preview allowed'],
      ['R2','2026-06-18T17:05:01-07:00','Directory','V42','Vendor grant withdrawn'],
      ['R3','2026-06-19T01:04:50+01:00','Billing app','V42','Supplier list read allowed'],
      ['R4','2026-06-19T00:05:20Z','Sign-in service','V42','New sign-in denied'],
      ['R5','2026-06-18T20:06:13-04:00','Billing app','V42','Payment change P08 submitted successfully'],
      ['R6','2026-06-19T00:06:02Z','Billing app','V24','Invoice read allowed']
    ],
    pair: ['R2','R5'],
    advice: ['A denied sign-in and an accepted application request can coexist. Look for what succeeded.', 'Withdrawal happened at 00:05:01 UTC. Compare the two later successful V42 actions.'],
    question: 'The contractor disputes the payment change. What do you recommend to the authorized response team?',
    choices: [
      ['Revoke remaining sessions, verify denial at the app and ask finance to hold P08', 'Activity after withdrawal warrants containment. Check the application directly and follow the pending payment change.'],
      ['Accept the denied sign-in as proof that all access ended', 'A later application success contradicts that conclusion.'],
      ['Close every customer account until the contractor replies', 'The evidence points to one session. A blanket closure would disrupt unrelated customers.']
    ],
    clue: 'V42 submitted payment change P08 after the grant was withdrawn.',
    ending: 'The engineer verifies the old session is rejected. Finance finds P08 in a batch bound for Thistle Bank.'
  },
  {
    title: 'The second ledger', client: 'Thistle Bank', icon: 'till',
    brief: 'Kestrel Couriers has a payment queued under the changed details. A rival claims the money has already left. Finance needs to explain the difference between a request and a settled transfer.',
    collect: 'A forwarded message says “paid”. Which evidence should you request under the bank’s incident agreement?',
    intake: [
      ['Obtain the scoped payment audit and independent settlement feed, recording their sources', 'The audit traces the request. Settlement records show the bank’s recorded disposition.'],
      ['Use the screenshot in the forwarded message alone', 'A screenshot alone cannot establish the bank’s current settlement state.'],
      ['Download every customer’s account history', 'The investigation is limited to the affected batch. Unrelated customer histories exceed the approved scope.']
    ],
    objective: 'Pin the P08 release request and the bank’s final disposition for that exact reference. Look out for similar identifiers.',
    rows: [
      ['B1','2026-06-19T00:12:04Z','Settlement','P80','Funds settled'],
      ['B2','2026-06-19T02:10:05+02:00','Finance','P08','Release requested for batch K6'],
      ['B3','2026-06-18T17:10:30-07:00','Gateway','P08','Request received for processing'],
      ['B4','2026-06-19T00:09:15Z','Finance','P08','New payment details saved'],
      ['B5','2026-06-18T20:12:40-04:00','Settlement','P08','Rejected before settlement · hold H3'],
      ['B6','2026-06-19T00:11:32Z','Mailbox','P08','Forwarded message claims paid']
    ],
    pair: ['B2','B5'],
    advice: ['P80 and P08 are different transactions. The gateway only acknowledges receipt.', 'Compare Finance with Settlement. Identify the request and the independent final decision.'],
    question: 'What can you tell the courier’s finance lead?',
    choices: [
      ['P08 was rejected. Maintain the hold and verify the payee independently before retrying', 'The rejection covers P08. It says nothing about other payments or what passengers may have paid.'],
      ['P08 settled because a similar reference shows a debit', 'The debit belongs to P80. A nearby timestamp cannot override the reference mismatch.'],
      ['No one lost money anywhere in the city', 'The settlement feed covers this batch. It cannot resolve the passenger’s separate report.']
    ],
    clue: 'P08 was rejected under hold H3. Passenger losses are still unconfirmed.',
    ending: 'The bank keeps the hold in place. Harbour Radio wants to reopen automatic broadcasts before the commuter rush.'
  },
  {
    title: 'Back on air', client: 'Harbour Radio', icon: 'tv',
    brief: 'The station has rebuilt its publication queue and disabled the disputed session. A clean studio preview is playing. The mayor wants an all-clear and the name of the offender.',
    collect: 'What evidence would give you confidence that the correction reached the public?',
    intake: [
      ['Keep the authorized release record and an independent off-air capture of the same revision', 'Test the end of the delivery path. A studio preview cannot show what listeners actually received.'],
      ['Keep only the editor’s preview of the replacement', 'A correct local preview can coexist with an outdated transmission.'],
      ['Discard the original recording to avoid confusion', 'The original recording documents the incident. Keep it separate from the recovered output.']
    ],
    objective: 'Pin approval of the replacement bulletin and the first independent off-air confirmation of that approved correction.',
    rows: [
      ['A1','2026-06-19T00:20:25Z','Studio','B19','Preview reads correct timetable'],
      ['A2','2026-06-18T17:23:00-07:00','Transmitter','B19','Queued for broadcast'],
      ['A3','2026-06-18T20:22:05-04:00','Duty officer','B19','Correction approved for public release'],
      ['A4','2026-06-19T01:24:02+01:00','Off-air recorder','B19','Correct sailing and no fee confirmed'],
      ['A5','2026-06-19T00:21:20Z','Off-air recorder','B16','Archived timetable used as filler'],
      ['A6','2026-06-19T00:25:10Z','Off-air recorder','B19','Correct announcement repeated']
    ],
    pair: ['A3','A4'],
    advice: ['The transmitter queue tells you what was scheduled. Find a separate observer.', 'There are two B19 confirmations. The earliest one is 117 seconds after approval.'],
    question: 'The station lead confirms containment checks passed. What belongs in the public handoff?',
    choices: [
      ['Report the verified correction, continue monitoring and leave attribution and passenger losses open', 'The release and recording establish recovery of this output. Keep unresolved harm and attribution separate from the recovery decision.'],
      ['Say the former contractor is responsible and all money is safe', 'The records identify a session and one rejected payment. Neither establishes a person’s identity or total losses.'],
      ['Report a successful recovery based solely on the preview', 'The preview never left the studio. Cite the independent confirmation listeners could hear.']
    ],
    clue: 'B19 was approved and heard on air. The operator behind V42 remains unidentified.',
    ending: 'At dawn, ferries cross the harbour to a live weather report. The station keeps an independent receiver running. The passenger’s report goes to a separate investigation.'
  }
];
