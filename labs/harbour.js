/* Port Meridian. Only the public fields of each record reach the player's rule.
   The shift desk reveals the independent checks separately from the records. */
(function () {
  'use strict';

  function shift(subject, brief, records, questions, choices, cause, outcome) {
    // Choices are shuffled at the desk. The first is the evidence-backed response.
    return { subject, brief, records, questions, choices, cause, outcome };
  }

  const login = (id, new_device, denials, reported = false) => ({ id, new_device, denials, reported });
  const copy = (id, hours, tested) => ({ id, hours, tested });
  const asset = (id, approved, actual) => ({ id, expected: Eng.sha256(approved), observed: Eng.sha256(actual) });
  const same = id => asset(id, 'release-2', 'release-2');

  window.HARBOUR = [
    {
      id: 'signin', name: 'Fernhill Dental', short: 'Clinic', icon: 'key', contact: 'Rowan', role: 'Practice manager',
      title: 'Sign-in review', lesson: 'U', source: ['Microsoft Entra · Investigating risk', 'https://learn.microsoft.com/en-us/entra/id-protection/howto-identity-protection-investigate-risk'],
      policy: 'Flag a sign-in if the owner reports it, or if a new device has three or more denied prompts.',
      terms: 'new_device and reported are True or False. denials counts rejected sign-in prompts in ten minutes. This threshold is Fernhill’s local policy.',
      starter: 'denials >= 3', solution: 'reported or (new_device and denials >= 3)',
      hint: 'Join the device check and the threshold with and. A report is enough on its own, so join it with or.',
      example: 'A single denial on a known laptop can be a mistake. A callback saying “I never signed in” deserves review even when that count is zero.',
      practice: [login('Kira', false, 4), login('Ray', true, 3), login('Kim', true, 2), login('Pat', false, 0, true)],
      expected: r => r.reported || (r.new_device && r.denials >= 3),
      shifts: [
        shift('The second tablet', 'Our new tablet arrived today. Two staff accounts look odd. Which session should we interrupt before check-in?',
          [login('FD-18', true, 4), login('FD-21', true, 0), login('FD-24', false, 1)],
          [['Check the equipment ticket', 'FD-21 is the new reception tablet. Its serial number matches the delivery record.'],
            ['Call the account owners', 'The owner of FD-18 denies the sign-in. FD-24 was a mistap on a staff phone.']],
          ['Contain FD-18 and verify the owner', 'Block the new tablet FD-21', 'Close all three as setup noise'],
          'FD-18 had repeated denials on a new device. The callback supplied the evidence to act. The delivery ticket explained FD-21.',
          'The identity team revoked the affected session, checked the app refused it and confirmed the front desk still works.'),
        shift('A familiar laptop', 'One person called in a sign-in they do not recognize. Another is replacing a phone. Can you sort them out?',
          [login('FD-32', true, 5), login('FD-36', false, 0, true), login('FD-38', true, 1)],
          [['Check the support call', 'FD-32 matches the help desk’s supervised replacement. The user confirms rejecting five prompts during setup.'],
            ['Call the reporting user', 'FD-36 belongs to a staff member who was away. They deny the activity and the app records a successful session.']],
          ['Escalate FD-36 and document FD-32', 'Only interrupt FD-32', 'Clear every familiar device'],
          'Both alerts merited review. An enrolled device can still have a disputed session. A large count alone cannot settle the case.',
          'The clinic secured FD-36 and logged the phone replacement. The hotel asks for a referral.'),
        shift('The open house', 'Guests are arriving for the waterfront festival. Several volunteers had trouble signing in. Are we dealing with another takeover?',
          [login('FD-65', true, 3), login('FD-70', false, 5), login('FD-74', true, 1)],
          [['Call the volunteer coordinator', 'The FD-65 volunteer confirms a supervised sign-in drill with exactly three rejections.'],
            ['Read the app audit', 'FD-70 and FD-74 match registered stations. All three attempts ended with no session issued and no other unusual activity.']],
          ['Record the exercise and monitor', 'Revoke every volunteer’s access', 'Declare a confirmed data breach'],
          'The rule correctly sent FD-65 for review. The exercise record, callback and app audit explain the alert.',
          'The volunteers opened the gates on time. The supervised test is marked in the incident log.')
      ]
    },
    {
      id: 'integrity', name: 'Bramble Hotel', short: 'Hotel', icon: 'disk', contact: 'Noor', role: 'Hotel engineer',
      title: 'File integrity', lesson: 'I', source: ['Python · File hashing', 'https://docs.python.org/3/library/hashlib.html#file-hashing'],
      policy: 'Flag every file whose observed SHA-256 digest differs from its approved digest.',
      terms: 'expected and observed are lowercase hexadecimal strings. The first comes from a separately approved release, the second from the current file.',
      starter: 'expected == observed', solution: 'expected != observed',
      hint: '== asks whether two values match. Use != to ask whether they differ.',
      example: 'A change can be a legitimate update or a problem. Compare the release ticket before deciding what to roll back.',
      practice: [same('rooms.csv'), asset('rates.json', 'rates 1', 'rates 2'), same('stay.html')],
      expected: r => r.expected !== r.observed,
      shifts: [
        shift('Rates after midnight', 'Two files changed overnight. We approved a new dinner menu. A guest has just reported a wrong price.',
          [asset('menu.pdf', 'old menu', 'new menu'), same('rooms.csv'), asset('rates.json', '120', '12')],
          [['Check the release ticket', 'Release H-14 covers only menu.pdf. Its observed digest matches the signed release list.'],
            ['Ask the night clerk', 'A double room now shows $12. The approved rate is $120. We have paused the affected listing.']],
          ['Preserve rates.json and restore approved prices', 'Roll back the dinner menu only', 'Approve both changes as H-14'],
          'Both files changed. Only the menu had an approved change. The clerk confirmed an impact on bookings, but the digest alone cannot identify a cause.',
          'The hotel preserved the changed file and verified the corrected rate on a test booking.'),
        shift('The phantom redesign', 'Our lobby screens look different. The old file list flags a change. Is the new layout safe to keep?',
          [same('rates.json'), asset('lobby.css', 'slate', 'amber'), same('menu.pdf')],
          [['Find the signed release', 'The new release lists exactly the observed digest of lobby.css. The monitor is still using yesterday’s list.'],
            ['Confirm with the designer', 'The approved accessibility update changed lobby colours. The release passed a display check.']],
          ['Update the baseline from the approved release', 'Trust every current file automatically', 'Shut down reservations'],
          'The approved list and independent confirmation agree. Taking a new baseline directly from a suspect machine could bless unrelated changes.',
          'The monitor now uses the approved release list. Gull Point Ferries asks for help with its sailing records.'),
        shift('No rooms available', 'Our booking page says the hotel is full. Did the festival release change the site files?',
          [same('booking.html'), same('rooms.csv'), same('rates.json')],
          [['Check the deployment history', 'The three monitored files match the approved release. The booking service also reads a separate inventory feed.'],
            ['Call reservations', 'The inventory feed stopped at 06:00. The service owner confirms rooms are still available.']],
          ['Escalate the stale feed and verify inventory', 'Restore the unchanged page files', 'Report that the entire system is healthy'],
          'An empty alert queue only covers the tested files. The inventory feed is a separate dependency with its own health checks.',
          'Reservations verified a live booking after the inventory feed resumed.')
      ]
    },
    {
      id: 'recovery', name: 'Gull Point Ferries', short: 'Ferries', icon: 'db', contact: 'Mai', role: 'Dispatch lead',
      title: 'Backup readiness', lesson: 'V', source: ['CIS Control 11 · Data recovery', 'https://www.cisecurity.org/controls/data-recovery'],
      policy: 'Flag a copy if it is older than 24 hours or has not passed a test restore.',
      terms: 'hours is the age in whole hours. tested is True only after a successful restore check. Exactly 24 hours is within this client’s limit.',
      starter: 'hours >= 24', solution: 'hours > 24 or not tested',
      hint: 'Use > for strictly older than. not tested is True when the restore check is missing or failed.',
      example: 'A two-hour-old backup with an unreadable manifest is a recovery risk. A test restore tells the team more than a green upload icon.',
      practice: [copy('north', 24, true), copy('south', 25, true), copy('east', 2, false), copy('west', 14, true)],
      expected: r => r.hours > 24 || !r.tested,
      shifts: [
        shift('Last boat home', 'A failed disk took the passenger list offline. Pick a recovery plan before the last departure.',
          [copy('A', 1, false), copy('B', 7, true), copy('C', 31, true)],
          [['Check the staging report', 'Copy A failed a sample read. B passed its restore check in isolation. C predates yesterday’s sailing.'],
            ['Ask about recent changes', 'Dispatch has a separate record of the past seven hours. Staff can reconcile changes from B before opening the desk.']],
          ['Stage B and reconcile seven hours of changes', 'Use A solely because it is newest', 'Open C without reconciling changes'],
          'The monitor flags A and C for different reasons. The successful staging check and the independent change log make B usable.',
          'Dispatch compared the restored list with the change log before resuming check-in.'),
        shift('A green dashboard', 'The dashboard says every copy finished. Can we sign off on recovery readiness?',
          [copy('D', 24, true), copy('E', 6, false), copy('F', 2, true)],
          [['Review the test queue', 'E has never been restored. The other two copies passed checks. D has just reached the age limit.'],
            ['Ask the backup owner', 'The green dashboard tracks completed uploads only. F is available while we test E.']],
          ['Arrange an isolated test of E and refresh D soon', 'Sign off on all three uploads', 'Delete the older tested copies'],
          'The alert identifies E because an upload does not establish recoverability. Exactly 24 hours is still inside the policy.',
          'The crew found a missing export in E during the test and arranged a new copy.'),
        shift('Harbour lights', 'The festival starts tonight. A rehearsal just changed our recovery priorities. Which copy can we rely on?',
          [copy('G', 27, true), copy('H', 3, true), copy('J', 8, true)],
          [['Read the rehearsal notes', 'H passed its earlier test, but a new audit places it after a bad timetable import. G is from yesterday.'],
            ['Ask dispatch for a clean point', 'J predates the import. Staff can account for the intervening eight hours using the signed sailing ledger.']],
          ['Validate J in isolation and reconcile the ledger', 'Choose H using age alone', 'Assume all tested copies are clean'],
          'A past restore test cannot guarantee the data is correct for today’s incident. The rehearsal placed the problem between J and H.',
          'The desk restored the last verified timetable and checked it against the sailing ledger.')
      ]
    }
  ];
})();
