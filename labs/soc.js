/* Port Meridian's defensive exercises. Each export is a five-minute summary
   from one service. Keep the response key and follow-up evidence out of the log. */
window.SOC_DATA = (function () {
  'use strict';
  const sites = [
    { id: 'clinic', name: 'Fernhill Dental', label: 'Clinic', icon: 'pc' },
    { id: 'post', name: 'Silverline Post', label: 'Post', icon: 'mail' },
    { id: 'ferry', name: 'Gull Point Ferries', label: 'Ferry', icon: 'globe' },
    { id: 'radio', name: 'Harbour Radio', label: 'Radio', icon: 'tv' }
  ];
  const kinds = {
    auth: { team: 'Identity', unit: 'denied prompts', threshold: 3, role: 'Accounts and active sessions' },
    logs: { team: 'Network', unit: 'undelivered events', threshold: 5, role: 'Log transport and continuity' },
    restore: { team: 'Recovery', unit: 'failed restore tests', threshold: 2, role: 'Backups and service validation' }
  };
  const entry = (site, kind, failures, planned, impact, event, note, response) =>
    ({ site, kind, failures, planned, impact, event, note, response });
  const quiet = (site, kind, event) => entry(site, kind, 0, false, false, event);
  const waves = [
    {
      title: 'First watch', hour: 6,
      // Round-trip milliseconds from the SOC to each collector, in site order.
      latency: [[26,24,28,25,23,26],[34,31,29,36,32,30],[35,50,86,170,211,108],[18,19,21,19,23,19]],
      brief: 'The morning clinics are opening. Separate a disputed session from routine tests before the first commuter boat.',
      outcome: 'Reception is back online and the pier’s audit trail is complete. A second relay is now falling behind across town.',
      events: [
        quiet('radio', 'logs', 'Studio relay healthy'),
        entry('clinic', 'auth', 3, false, false, 'Reception tablet · repeated denials',
          'Mara denies signing in. The application shows an active session on a replacement tablet. The clinic has approved scoped containment.',
          [
            ['Revoke the disputed session and confirm it no longer works', 'The tablet loses access. Mara signs in on a verified device and the clinic preserves the session history.'],
            ['Wait for another denial', 'There is already an unrecognized active session. Waiting leaves the disputed access in place.'],
            ['Close the case after a password reset alone', 'A reset alone does not establish that this application ended its existing session. Check the session directly.']
          ]),
        entry('post', 'restore', 2, true, false, 'Approved damaged-copy rehearsal',
          'The rehearsal ticket names this copy and time. The control restore succeeded and no users were affected.'),
        quiet('clinic', 'logs', 'Clinic audit batch delivered'),
        entry('ferry', 'logs', 5, false, false, 'Pier collector · delivery acknowledgments missing',
          'The pier collector restarted. The source still holds all five events. The destination has a gap.',
          [
            ['Replay the missing IDs and reconcile the destination against the source', 'The five IDs are present once each. The next batch arrives on schedule.'],
            ['Clear the source queue to reset the counter', 'That would discard the only known copies of the missing events.'],
            ['Close when the collector responds to a health check', 'Reachability cannot establish that the destination received the missing IDs.']
          ]),
        entry('radio', 'auth', 1, false, false, 'Engineer cancelled a prompt',
          'The engineer confirmed the cancelled request in person. One denial is below the threshold and there was no impact.')
      ]
    },
    {
      title: 'Broken relay', hour: 13,
      latency: [[41,39,40,94,56,51,38,35],[38,97,202,219,188,129,68,62],[27,30,32,38,34,36,31,35],[30,65,61,41,38,35,33,36]],
      brief: 'A scheduled network change overlaps the lunch rush. One client reports real disruption inside the maintenance window.',
      outcome: 'Labels are printing, the clinic has a verified recovery point and the studio session review is complete. A storm is approaching the waterfront.',
      events: [
        quiet('ferry', 'restore', 'Booking test restored successfully'),
        entry('radio', 'logs', 7, true, false, 'Scheduled relay move · test stream',
          'The change ticket covers the test feed. Production delivery is complete and the planned test ended on time.'),
        entry('post', 'logs', 1, true, true, 'Sorting desk reports stalled labels',
          'The change covered the test relay only. Dispatch labels stopped after one production message went missing. The lead has authorized a rollback.',
          [
            ['Roll back the change, reconcile the missing job and verify a label prints', 'The job is accounted for and a test shipment receives exactly one label.'],
            ['Silence the report until maintenance ends', 'Confirmed production impact overrides the planned test window.'],
            ['Submit the entire morning queue a second time', 'The missing job is known. Bulk resubmission risks duplicate labels.']
          ]),
        entry('clinic', 'restore', 2, false, false, 'Appointment archive failed validation twice',
          'The newest archive opens but its appointment table is incomplete. An earlier protected copy is available for a rehearsal.',
          [
            ['Restore the earlier copy in isolation and verify appointments with the owner', 'The owner checks sample bookings and records the gap since the verified copy. Production remains untouched.'],
            ['Promote the newest archive because the file opens', 'Opening a file does not establish that its contents are complete.'],
            ['Overwrite the earlier copy with the newest one', 'That would discard an independent recovery option before testing it.']
          ]),
        entry('ferry', 'auth', 2, false, false, 'Two cancelled prompts at ticket office',
          'The ticket officer verified both cancellations. No successful session followed. Record and monitor below the threshold.'),
        quiet('post', 'auth', 'Dispatch supervisor signed in normally'),
        entry('radio', 'auth', 6, false, false, 'Repeated denials for overnight producer',
          'The producer confirms they were asleep. The identity log shows denied attempts only. There is no confirmed successful access.',
          [
            ['Check application sessions and alert the account owner through a trusted channel', 'The application shows no active session. The owner confirms the report and the desk retains the evidence.'],
            ['Announce a confirmed breach on air', 'Denied prompts alone cannot establish successful access or identify an actor.'],
            ['Treat denials as proof there is no risk', 'The owner disputes the activity. Check the application separately before closing.']
          ]),
        entry('clinic', 'logs', 4, false, false, 'Brief exporter delay · caught up',
          'The destination now contains all four buffered events. The peak fell below the local threshold and no service was affected.')
      ]
    },
    {
      title: 'Storm surge', hour: 21,
      latency: [[40,58,93,142,129,80,45,42,37,34],[75,102,185,234,210,179,147,96,79,65],[54,77,97,103,92,88,52,55,42,45],[64,82,79,92,109,86,63,53,48,38]],
      brief: 'Four sites lose reliable service during a coastal storm. Keep public updates accurate and check the recovery evidence at every site.',
      outcome: 'The final ferry docks. Dispatch confirms its records, the clinic can reach its schedule and the station has a verified bulletin. The city desk signs off.',
      events: [
        entry('ferry', 'auth', 5, true, false, 'Approved gate training drill',
          'The instructor confirms the exercise roster, time and device match. The real gates stayed online.'),
        entry('radio', 'restore', 1, false, true, 'Emergency bulletin missing after failover',
          'The studio can play audio, but the public feed has an older storm notice. A separately approved current recording is available.',
          [
            ['Restore the approved recording and verify it on an independent receiver', 'The station lead confirms the approved notice on the public feed. The old copy is retained for review.'],
            ['Accept the studio preview as evidence of public recovery', 'The preview tests only the local system. Listeners may still hear stale content.'],
            ['Use the latest filename without checking the release record', 'A filename does not confirm authorization or content.']
          ]),
        quiet('clinic', 'restore', 'Archive consistency test complete'),
        entry('post', 'logs', 12, false, false, 'Parcel history gap across two collectors',
          'Both collectors buffered overlapping parcel events. Original IDs are available at the source.',
          [
            ['Reconcile by original ID and verify missing and duplicate counts', 'All expected IDs are present once. Parcel histories match the source.'],
            ['Compare only the number of rows', 'One duplicate can hide one missing record in an equal total.'],
            ['Replace source times with the replay time', 'This would obscure the original order. Retain source time separately from delivery time.']
          ]),
        entry('clinic', 'auth', 1, true, true, 'Reception locked out during a scheduled exercise',
          'The clinic reports that a real reception account was included in a training restriction. The lead can reverse that single change.',
          [
            ['Reverse the affected restriction with approval and verify reception access', 'Reception confirms a successful sign-in. The team checks the exercise list and preserves the audit trail.'],
            ['Disable sign-in protection for every employee', 'A single mistaken restriction does not justify removing protection across the clinic.'],
            ['Dismiss the report as exercise traffic', 'Staff have confirmed a service interruption. The training label does not cancel it.']
          ]),
        entry('radio', 'logs', 5, true, false, 'Change ticket · spare feed disconnected',
          'The approved spare-feed test accounts for the count. Independent production monitoring remained healthy.'),
        entry('post', 'restore', 1, false, false, 'One failed sandbox restore · retry passed',
          'The owner verified a successful retry. Log the isolated failure for trend review under the local policy.'),
        quiet('ferry', 'logs', 'Pier relay caught up'),
        entry('ferry', 'restore', 4, false, false, 'Manifest recovery tests failing',
          'A replica lacks the last boarding updates. The harbour master has an approved offline manifest and a separate boarding journal.',
          [
            ['Reconcile the manifest and journal in isolation and obtain owner sign-off', 'The harbour master verifies the passenger count and exceptions before approving the recovered manifest.'],
            ['Replace the live manifest with the incomplete replica', 'The replica is missing updates. Verify completeness before promotion.'],
            ['Approve the copy because it is the newest available', 'Freshness alone cannot show that all boarding updates are present.']
          ]),
        entry('post', 'auth', 2, false, false, 'Replacement reader · user cancelled twice',
          'The desk confirms both cancellations. No unexpected access or interruption was reported. Record and monitor.')
      ]
    }
  ];
  return { sites, kinds, waves };
})();
