/* Fictional case files. Times are minutes relative to the start of the shift. */
(function () {
  'use strict';
  const event = (id, time, title, detail) => ({ id, time, title, detail });
  const source = (id, label, minutes, ...events) => ({ id, label, minutes, events });
  const action = (id, label, minutes, effect, note) => ({ id, label, minutes, effect, note });
  const nist = ['NIST incident response guidance', 'https://csrc.nist.gov/pubs/sp/800/61/r3/final'];
  const identity = ['Microsoft Entra sign-in investigation', 'https://learn.microsoft.com/en-us/entra/id-protection/howto-identity-protection-investigate-risk'];
  const revoke = ['Microsoft Entra access revocation and application sessions', 'https://learn.microsoft.com/en-us/entra/identity/users/users-revoke-access'];
  const mail = ['Microsoft compromised mailbox response', 'https://learn.microsoft.com/en-us/defender-office-365/responding-to-a-compromised-email-account'];
  const fbi = ['FBI business email compromise guidance', 'https://www.fbi.gov/how-we-can-help-you/common-frauds-and-scams/business-email-compromise'];
  const backups = ['CISA StopRansomware response checklist', 'https://www.cisa.gov/sites/default/files/publications/CISA_MS-ISAC_Ransomware%20Guide_S508C_.pdf#page=11'];
  const escalate = action('escalate', 'Escalate to the incident lead', 5, 'escalate', 'The lead reviews the available records and contains the affected system. You still own recovery.');

  window.INCIDENTS = [
    {
      id: 'first-appointment', name: 'Before the First Appointment', client: 'Fernhill Dental', sprite: 'user',
      topic: 'Suspected account takeover', variants: 2, start: 8 * 60 + 45, limit: 11, pay: 140,
      opens: 'Finish Paper Trail in the Range.',
      make(variant) {
        const people = [
          { name: 'Rowan', desk: 'FD-07', id: 'SA-380', time: -8 },
          { name: 'Casey', desk: 'FD-12', id: 'SA-391', time: -6 }
        ];
        const [suspect, approved] = variant === 0 ? people : [...people].reverse();
        return {
          brief: 'Two staff sign-ins were flagged just before reception opens. The practice manager needs the check-in desk online. Find out whose session to contain and confirm that reception can still check in patients.',
          service: 'Patient check-in', asset: 'Staff sessions', serviceSprite: 'laptop', assetSprite: 'key',
          initial: people.map(p => event(p.id, p.time, `Unusual sign-in · ${p.name}`, `Sign-in ${p.id} succeeded from an unexpected location. Risk alert opened.`)),
          sources: [
            source('ticket', 'Read the support ticket', 2,
              event('change', -15, 'Scheduled remote support', `CHG-214 lists ${approved.name}, managed laptop ${approved.desk}, and the approved support VPN between 08:30 and 09:00.`)),
            source('device', 'Compare device records', 3,
              event('device-match', approved.time, `Device match · ${approved.id}`, `${approved.desk} matches the enrolled device and the VPN address on CHG-214.`),
              event('device-gap', suspect.time, `Device mismatch · ${suspect.id}`, `The session reported no managed device ID and its network did not match the approved support VPN.`)),
            source('callback', 'Call staff on their directory numbers', 3,
              event('call', 0, 'Staff callback', `${suspect.name} denies making sign-in ${suspect.id}. ${approved.name} confirms being on the scheduled support call.`))
          ],
          support: [['device-gap'], ['call']],
          responses: [
            ...people.map(p => action(p.id, `Secure ${p.name}’s account and revoke its sessions`, 2,
              p === suspect ? 'target' : 'wrong', p === suspect
                ? `The identity team blocks ${p.name}’s access and revokes sessions. Reception remains signed in.`
                : `${p.name}’s legitimate support session was interrupted. The unrecognized session is still active.`)),
            action('block-all', 'Pause all staff sign-ins', 2, 'broad', 'The identity team secures the affected account, but reception sign-in goes offline until access is restored.'),
            action('dismiss', 'Close both alerts as support activity', 2, 'dismiss', 'A fresh alert reopens the case. Review the staff callback and compare both device records.'),
            escalate
          ],
          followup: event('followup', 0, 'New activity on the affected account', 'The identity console reports an additional app request from the unrecognized session. The manager wants an update.'),
          verify: [
            action('check', 'Verify revoked access and test reception sign-in', 3, 'verified', 'The identity team confirms the affected app rejects the old session, and a receptionist completes a test check-in.'),
            action('green', 'Read the identity dashboard status only', 2, 'retry', 'The dashboard confirms a request was sent. It cannot confirm the app rejected the old session or that reception can sign in.')
          ],
          explanation: `${suspect.id} mattered because the device did not match the approved baseline and ${suspect.name} denied the activity on a trusted callback. The location alert alone did not distinguish the two sessions. Identity and app behavior vary, so this case verifies access at the affected app after containment.`,
          prevention: 'Maintain a device inventory and a record of approved remote support. Investigate unusual sign-ins using the account, app, device and the user’s confirmation together.',
          follow: 'Retain the approved change and device records for the next shift.',
          links: [identity, revoke, nist]
        };
      }
    },
    {
      id: 'friday-invoice', name: 'The Friday Invoice', client: 'Fernhill Dental', sprite: 'mail',
      topic: 'Mailbox compromise and payment fraud', variants: 1, start: 15 * 60 + 42, limit: 12, pay: 190,
      opens: 'Finish Before the First Appointment.',
      make(variant, returning) {
        return {
          brief: 'Finance has a supplier payment in the queue and an email asking to change the recipient account. The message came from a real mailbox. The transfer is still waiting for approval.',
          service: 'Finance operations', asset: 'Accounts mailbox', serviceSprite: 'till', assetSprite: 'mail',
          initial: [
            event('payment', -3, 'Changed payment details', 'Payables flagged a last-minute recipient change on an invoice due today. A separate payroll batch is also scheduled.'),
            event('auth', -8, 'Mailbox sign-in', 'Accounts mailbox access succeeded. The audit view shows first use of an unrecognized device.')
          ],
          returning: source('baseline', 'Read the last shift handoff', 0,
            event('baseline', -26, 'Known finance equipment', 'The last incident left a verified device inventory. FD-FIN-02 is the enrolled finance device. The device from the mailbox alert is absent from the inventory.')),
          sources: [
            source('audit', 'Review mailbox audit events', returning ? 2 : 3,
              event('rule', -6, 'Unauthorized mailbox rule', 'A rule created in the unrecognized session moves replies from the supplier out of the inbox. The mailbox owner confirms this rule is unfamiliar.')),
            source('vendor', 'Call the supplier using the directory', 3,
              event('vendor', 0, 'Supplier callback', 'The supplier confirms the original payment details. They did not ask finance to change the recipient.')),
            source('queue', 'Check the transfer queue', 2,
              event('queue', 0, 'Payments waiting for approval', 'The suspect invoice and payroll are separate entries. Finance can hold one transfer without pausing the other.'))
          ],
          support: [['rule'], ['vendor']],
          responses: [
            action('hold', 'Hold this transfer and secure the accounts mailbox', 2, 'target', 'Finance holds the single payment. The response team preserves the audit trail, contains the account and removes the unauthorized rule. Payroll can proceed.'),
            action('mail-filter', 'Quarantine the email thread', 2, 'retry', 'The thread is hidden, but the mailbox session and pending transfer are still active.'),
            action('freeze', 'Pause all payments and secure the mailbox', 2, 'broad', 'The suspect payment is held and the mailbox is contained. The finance team now has to release an unrelated payroll batch.'),
            action('dismiss', 'Close it because the sender is genuine', 2, 'dismiss', 'The finance approver notices the changed details and sends the case back to you. The transfer is still on hold for approval.'),
            escalate
          ],
          followup: event('followup', 0, 'Finance asks for a decision', 'The payment window is closing. Finance has switched the transfer to manual review and needs a verified destination before releasing it.'),
          verify: [
            action('check', 'Verify mailbox access and release only verified payments', 3, 'verified', 'The audit check confirms the rule is gone and the old session is rejected. Finance verifies the approved details before releasing payments.'),
            action('green', 'Check that the invoice email is gone', 2, 'retry', 'Deleting an email leaves the payment instruction and mailbox state unverified. Compare with finance’s approved record and recheck mailbox access.')
          ],
          explanation: 'The message originated from a real mailbox, so the sender address was weak evidence on its own. The audit record links the unusual session to a mailbox change. A separate call to a known number established whether the supplier requested a payment change.',
          prevention: 'Give finance a separate approval process for changes to a supplier’s banking details. Review mailbox audit records and limit the damage a single compromised mailbox can cause.',
          follow: 'The handoff recommends independent verification of changes to payment details and keeping mailbox audit records.',
          links: [mail, fbi, nist]
        };
      }
    },
    {
      id: 'restore-schedule', name: 'Restore the Schedule', client: 'Fernhill Dental', sprite: 'server',
      topic: 'Ransomware containment and recovery', variants: 1, start: 7 * 60 + 40, limit: 9, pay: 240,
      opens: 'Finish The Friday Invoice.',
      make(variant, returning) {
        return {
          brief: 'Staff can sign in, but files on the scheduling share are becoming unreadable. An approved data export is running elsewhere. Contain the affected host, preserve evidence, and bring the schedule back from a verified copy.',
          service: 'Reception network', asset: 'Scheduling share', serviceSprite: 'laptop', assetSprite: 'server',
          initial: [
            event('files', -2, 'Scheduling share error', 'Multiple appointment files became unreadable in the last minute. Reception activates its temporary paper workflow.'),
            event('bulk', -4, 'Two bulk file activity alerts', 'SCHED-01 and EXPORT-02 both touched many files. Only one of these systems hosts the active scheduling share.')
          ],
          returning: source('baseline', 'Read the last shift handoff', 0,
            event('baseline', -21, 'Continuity contacts', 'The prior handoff lists the reception continuity lead and the owner of the isolated backup store. Both acknowledge the incident.')),
          sources: [
            source('endpoint', 'Read endpoint and file alerts', 2,
              event('endpoint', -2, 'SCHED-01 file integrity alert', 'Endpoint telemetry and the share audit both place the unreadable file writes on SCHED-01. The volume of failures is rising.')),
            source('change', 'Check scheduled changes', 2,
              event('change', -14, 'Approved export on EXPORT-02', 'CHG-301 authorizes the bulk read on EXPORT-02. The export processed copies and had no write access to the active scheduling share.')),
            source('backup', 'Read backup and restore manifests', returning ? 2 : 3,
              event('backup', -25, 'Recovery points', 'The 07:20 snapshot includes unreadable files. The 06:00 offline copy passed a staging restore and a sample file check. Restoring it will require reconciling changes since 06:00.'))
          ],
          support: [['endpoint'], ['change']],
          responses: [
            action('isolate', 'Isolate SCHED-01 and preserve telemetry', 1, 'target', 'SCHED-01 is isolated. The response team preserves endpoint and share records. Reception’s fallback remains available.'),
            action('export', 'Isolate EXPORT-02', 1, 'wrong', 'The scheduled export stops. File integrity errors on the scheduling share continue.'),
            action('all', 'Disconnect the clinic network', 2, 'broad', 'The affected server is isolated and its logs are preserved. The network-wide shutdown also disconnects unrelated clinic services.'),
            action('dismiss', 'Close both alerts as routine export activity', 2, 'dismiss', 'Reception reports further unreadable files. The export ticket covers only EXPORT-02.'),
            escalate
          ],
          followup: event('followup', 0, 'More schedule files unavailable', 'Reception stays on its paper workflow. The incident lead adds the unavailable files to the recovery list.'),
          verify: [
            action('offline', 'Test the 06:00 offline copy on a clean host', 4, 'verified', 'The staged copy opens correctly. The clean replacement passes the reception test and staff reconcile updates made since 06:00. The original host stays isolated.'),
            action('latest', 'Test the most recent snapshot in staging', 2, 'retry', 'The sample appointment file cannot open. The snapshot contains damage already present on the share. Production stays isolated.')
          ],
          explanation: 'The write failures and endpoint records pointed to the same host. Backup freshness and backup usability are different checks. A clean restore needs a known recovery point, sample validation, and a plan to reconcile changes after that point.',
          prevention: 'Keep an offline backup and rehearse a restore to a clean environment. Track the recovery point and which business records will need to be recreated after a restore.',
          follow: 'The handoff records affected systems, evidence preserved, the chosen recovery point and the remaining reconciliation work.',
          links: [backups, nist]
        };
      }
    }
  ];

  /* The workshop uses separate labeled corpora so an apparent improvement can be tested on another shift. */
  const login = (who, detail, signals, bad) => ({ who, detail, signals, bad });
  window.DETECTION = {
    notes: ['location', 'device', 'prompts', 'vpn', 'managed', 'report'],
    labels: {
      location: 'Unexpected location', device: 'New device', prompts: 'Repeated denied prompts',
      vpn: 'Approved VPN', managed: 'Managed device', report: 'Verified staff denial'
    },
    practice: [
      login('Sam', 'Support confirms an approved VPN session.', ['location', 'vpn', 'managed'], false),
      login('Jo', 'The endpoint team confirms a laptop enrollment.', ['device', 'managed'], false),
      login('Vic', 'The activity was linked to confirmed unauthorized access.', ['device', 'prompts', 'location'], true),
      login('Ari', 'A staff callback confirms the sign-in was unauthorized.', ['device', 'report'], true),
      login('Lee', 'Device enrollment and support VPN both match the change record.', ['location', 'device', 'vpn', 'managed'], false),
      login('Ren', 'An administrator confirms a scheduled sign-in test.', ['prompts', 'managed'], false)
    ],
    validation: [
      login('Mika', 'A ticket confirms a new managed laptop on an approved VPN.', ['device', 'location', 'vpn', 'managed'], false),
      login('Paz', 'A verified staff callback confirms the unexpected session.', ['report'], true),
      login('Shay', 'The audit trail confirms unauthorized access from an unmanaged device on an approved network.', ['location', 'device', 'vpn'], true),
      login('Cam', 'The approved inventory and change record confirm the laptop replacement.', ['device', 'managed'], false),
      login('Finn', 'The account investigation confirmed an unauthorized session.', ['location', 'prompts'], true),
      login('Drew', 'A staff member confirms the sign-in followed travel.', ['location'], false),
      login('Ash', 'Support reproduced the denied prompts during a legitimate sign-in.', ['prompts', 'managed'], false)
    ],
    link: ['Microsoft Sentinel guidance on false positives', 'https://learn.microsoft.com/en-us/azure/sentinel/false-positives']
  };
})();
