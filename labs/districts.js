/* Each district has three clients. A waterfront introduction opens its first job. */
(function () {
  'use strict';
  const control = (n, slug) => [`CIS Control ${n}`, 'https://www.cisecurity.org/controls/' + slug];

  // Use the same typed record format for lessons, incoming requests and Python exports.
  function client(info, columns, examples, cases) {
    function records(rows) {
      return rows.map(([id, ...values]) => {
        const row = { id };
        columns.forEach((field, i) => { row[field] = values[i]; });
        return row;
      });
    }
    const shifts = cases.map(([subject, brief, data, questions, choices, cause, outcome]) =>
      ({ subject, brief, records: records(data), questions, choices, cause, outcome }));
    HARBOUR.push({ ...info, practice: records(examples), shifts });
  }

  client({
    id: 'access', name: 'Larkspur University', short: 'Campus', contact: 'Priya', role: 'Registrar', icon: 'books',
    title: 'Offboarding check', lesson: 'G', source: control(5, 'account-management'),
    policy: 'Review enabled accounts when the owner has left or the approved end date has passed.',
    terms: 'enabled means access is still possible. departed is from HR. expired comes from the access agreement.',
    starter: 'departed', solution: 'enabled and (departed or expired)',
    expected: r => r.enabled && (r.departed || r.expired),
    hint: 'Both reasons for a review must sit inside the enabled check. Use parentheses around the alternatives.',
    example: 'A disabled graduate account can stay in an archive. Its history still matters during an investigation.'
  }, ['enabled', 'departed', 'expired'], [
    ['alum', false, true, true], ['intern', true, false, true], ['grad', true, true, false], ['tutor', true, false, false]
  ], [
    ['The empty classroom', 'A former tutor still appears on the class list. Who can actually open grades?',
      [['T-4', false, true, false], ['T-9', true, true, false], ['T-1', true, false, false]],
      [['Check HR', 'T-9 left on Monday. T-4 left last term.'], ['Check the grade portal', 'T-9 still has an active session. T-4 is archived.']],
      ['Suspend T-9 and verify access ended', 'Delete the T-4 archive', 'Wait for the term to finish'],
      'The grade portal still trusted T-9. HR tells you who departed. The application tells you whether access actually ended.',
      'The registrar confirmed T-9 lost access and kept the audit history.'],
    ['An extra semester', 'A research assistant claims their extension went through. The nightly report disagrees.',
      [['R-7', true, false, true], ['R-3', false, true, true], ['R-8', true, false, false]],
      [['Ask the sponsor', 'The sponsor confirms a signed extension for R-7 covering only the research drive.'], ['Check the access record', 'The old grant covers grades too. The extension has a new end date.']],
      ['Replace the stale grant with research-only access', 'Keep all permissions indefinitely', 'Reactivate R-3'],
      'An extension needs a new scope and expiry. Renewing the old grant would keep unrelated access.',
      'The assistant resumed research with a time-limited grant.']
  ]);

  client({
    id: 'sharing', name: 'Oxbow Museum', short: 'Museum', contact: 'Len', role: 'Collections lead', icon: 'vault',
    title: 'Sharing audit', lesson: 'S', source: control(3, 'data-protection'),
    policy: 'Flag public links to sensitive material and public links without publishing approval.',
    terms: 'public means anyone with the link can read it. sensitive marks restricted content. approved covers public release.',
    starter: 'public', solution: 'public and (sensitive or not approved)',
    expected: r => r.public && (r.sensitive || !r.approved),
    hint: 'Start with public. Inside parentheses combine sensitive with the absence of approval.',
    example: 'An approved exhibition flyer can be public. An old approval cannot make private donor details public.'
  }, ['public', 'sensitive', 'approved'], [
    ['poster', true, false, true], ['donors', true, true, true], ['draft', true, false, false], ['vault', false, true, false]
  ], [
    ['The donor wall', 'A volunteer shared the exhibition folder. Can visitors see more than the public artwork?',
      [['wall', true, false, true], ['list', true, true, false], ['plans', false, true, false]],
      [['Read the release sheet', 'Only wall has public approval.'], ['Inspect the listing', 'list includes home addresses. The link is accessible without a login.']],
      ['Restrict list and review its access history', 'Take the entire exhibition offline', 'Approve every file in the folder'],
      'A release decision applies to a specific file. Exposure needs investigation even if nobody has reported misuse.',
      'The museum restricted the list, kept the access records and notified its privacy lead.'],
    ['The vanished label', 'A scanned label has publishing approval but has just been reclassified.',
      [['label', true, true, true], ['guide', true, false, true], ['notes', false, true, false]],
      [['Read the curator’s note', 'The label contains a sensitive site location.'], ['Check the release date', 'Approval predates the new classification. A redacted version is ready for review.']],
      ['Restrict label and review the redacted copy', 'Trust the old approval', 'Publish the internal notes instead'],
      'Classification can change. The publishing record described an earlier understanding of the file.',
      'A newly approved copy went online without the restricted coordinates.']
  ]);

  client({
    id: 'inventory', name: 'Redgate Hospital', short: 'Hospital', contact: 'Jules', role: 'Clinical IT lead', icon: 'laptop',
    title: 'Device inventory', lesson: 'A', source: control(1, 'inventory-and-control-of-enterprise-assets'),
    policy: 'Review online devices missing either an inventory record or an assigned owner.',
    terms: 'online means recently observed, listed means the inventory contains a match, and owned means a responsible team is recorded.',
    starter: 'online and not listed', solution: 'online and not (listed and owned)',
    expected: r => r.online && !(r.listed && r.owned),
    hint: 'A complete record is listed and owned. Negate that group and require online.',
    example: 'Inventory gaps call for identification. Clinical teams need to confirm the role of equipment before a change.'
  }, ['online','listed','owned'], [
    ['A',true,true,true], ['B',true,false,true], ['C',true,true,false], ['D',false,false,false]
  ], [
    ['A cart without a name', 'A device on a moving cart appears in the inventory with no owner.',
      [['cart',true,true,false], ['screen',true,true,true], ['old',false,false,false]],
      [['Call the ward', 'The cart is in active clinical use.'], ['Read the transfer ticket', 'Imaging transferred the cart today. The receiving ward has yet to sign.']],
      ['Verify the serial and record the receiving team', 'Disconnect the cart immediately', 'Delete the inventory entry'],
      'The transfer record explains the gap. An inventory alert alone does not establish compromise.',
      'Clinical IT confirmed the transfer without interrupting patient care.'],
    ['A duplicate on the floor', 'A replacement kiosk appears as a new device. The old record is still present.',
      [['new',true,false,true], ['old',false,true,true], ['desk',true,true,true]],
      [['Review the purchase', 'The replacement has a new serial number.'], ['Ask reception', 'The old kiosk has been returned for disposal. Its return receipt is on file.']],
      ['Register the replacement and document retirement', 'Reuse the old serial number', 'Erase the return history'],
      'A new device needs its own record. Linking the retirement receipt preserves the chain of responsibility.',
      'Every active kiosk now has a verified serial number and owner.']
  ]);

  client({
    id: 'patch', name: 'Juniper Vets', short: 'Vets', contact: 'Kit', role: 'Systems owner', icon: 'chip',
    title: 'Patch deadlines', lesson: 'N', source: control(7, 'continuous-vulnerability-management'),
    policy: 'Review pending updates older than 7 days on critical systems or older than 30 days on other systems.',
    terms: 'pending means still outstanding. days counts whole days since release. critical marks the clinic’s priority systems.',
    starter: 'days > 30', solution: 'pending and (days > 30 or (critical and days > 7))',
    expected: r => r.pending && r.days > (r.critical ? 7 : 30),
    hint: 'Every pending update over 30 days qualifies. Critical systems also qualify beyond seven days.',
    example: 'These are local maintenance targets. A review should also consider impact, current threats and safe rollout options.'
  }, ['pending','days','critical'], [
    ['X',true,8,true], ['Y',true,30,false], ['Z',true,31,false], ['T',false,50,true], ['B',true,7,true]
  ], [
    ['A busy waiting room', 'Two updates are waiting. Which maintenance window needs attention first?',
      [['intake',true,10,true], ['lobby',true,17,false], ['lab',false,43,true]],
      [['Ask the clinic', 'Intake has a tested standby system.'], ['Check testing', 'The intake update passed staging. The lobby screen is within its deadline.']],
      ['Schedule intake with failover and verification', 'Reinstall the completed lab update', 'Prioritize the older lobby update only'],
      'The deadline depends on service priority. A staged rollout with a fallback limits disruption.',
      'The clinic tested intake on the updated system before ending failover.'],
    ['A scanner stays behind', 'A vendor update broke a scanner in staging. Its maintenance deadline has passed.',
      [['scan',true,34,false], ['desk',true,7,true], ['print',false,60,false]],
      [['Check test notes', 'The update blocks image capture on scan.'], ['Call the owner', 'The owner can restrict access during a short exception and has a retest date.']],
      ['Document a time-limited exception with safeguards', 'Mark scan as patched', 'Deploy the failing build immediately'],
      'A documented exception keeps the risk visible while the vendor fixes the compatibility problem.',
      'The owner booked a retest and recorded temporary restrictions.']
  ]);

  client({
    id: 'software', name: 'Moonbeam Apps', short: 'Studio', contact: 'Zoe', role: 'Release manager', icon: 'disk',
    title: 'Software support', lesson: 'S4', source: control(2, 'inventory-and-control-of-software-assets'),
    policy: 'Review installed applications that are unsupported or missing approval.',
    terms: 'installed describes the current machine. supported means the vendor still issues fixes. approved is the software register decision.',
    starter: 'not supported', solution: 'installed and (not supported or not approved)',
    expected: r => r.installed && (!r.supported || !r.approved),
    hint: 'Check installed first, then combine the two missing safeguards with or.',
    example: 'Approval can outlive vendor support. Reconcile the register with what is actually installed.'
  }, ['installed','supported','approved'], [
    ['editor',true,true,true], ['legacy',true,false,true], ['extra',true,true,false], ['gone',false,false,false]
  ], [
    ['The old build room', 'A retired compiler still appears in our release inventory.',
      [['v1',true,false,true], ['v2',true,true,true], ['beta',false,false,false]],
      [['Ask the build owner', 'v1 is only used by a retired project.'], ['Check release history', 'All active projects pass on v2. The build image still includes v1.']],
      ['Remove v1 from the image and retest builds', 'Mark v1 supported', 'Delete the supported compiler'],
      'The installed copy remains an obligation even when no project needs it.',
      'The team rebuilt the image and verified all current releases.'],
    ['A new drawing tool', 'A designer needs an application that is missing from our approved list.',
      [['sketch',true,true,false], ['paint',true,true,true], ['press',false,true,false]],
      [['Check procurement', 'A trial licence was issued for evaluation only.'], ['Ask the designer', 'The trial was installed on a production workstation. An evaluation machine is available.']],
      ['Move the trial into approved evaluation', 'Approve every vendor tool', 'Retire paint without checking dependencies'],
      'Vendor support and permission to run software are separate decisions.',
      'The designer finished the evaluation on a separate machine.']
  ]);

  client({
    id: 'logs', name: 'Silverline Post', short: 'Post', contact: 'Ben', role: 'Sorting lead', icon: 'log',
    title: 'Logging gaps', lesson: 'U', source: control(8, 'audit-log-management'),
    policy: 'Review active log sources that have been silent for over 15 minutes or have dropped any events.',
    terms: 'active means the source should be reporting. minutes measures silence. dropped counts undelivered events in this interval.',
    starter: 'minutes > 15', solution: 'active and (minutes > 15 or dropped > 0)',
    expected: r => r.active && (r.minutes > 15 || r.dropped > 0),
    hint: 'Check that the source is active. A single dropped event matters even when a heartbeat arrived.',
    example: 'A quiet dashboard can mean a broken collector. Test delivery with a known event.'
  }, ['active','minutes','dropped'], [
    ['A',true,16,0], ['B',true,15,0], ['C',true,1,3], ['D',false,99,0]
  ], [
    ['The silent sorter', 'Sorting is running normally but one collector has stopped reporting.',
      [['belt',true,37,0], ['bay',true,2,0], ['shed',false,55,0]],
      [['Check the device', 'The belt controller still records local events.'], ['Check ingestion', 'The relay stopped forwarding them after maintenance. Local history is retained.']],
      ['Restore delivery and reconcile the missing interval', 'Declare the shift incident-free', 'Discard local history'],
      'The relay created a visibility gap. Restoring future delivery leaves the old gap to reconcile.',
      'The team verified an end-to-end test event and reconciled the backlog.'],
    ['Heartbeat only', 'The dashboard is green, but a parcel investigation lacks its audit trail.',
      [['sort',true,0,18], ['dock',true,1,0], ['door',true,3,0]],
      [['Inspect counters', 'The sort queue dropped 18 records while still sending health messages.'], ['Ask the operator', 'A separate spool holds the interval. The operator can replay it with duplicate checks.']],
      ['Reconcile dropped records against the spool', 'Trust the latest heartbeat', 'Reset the counters and close'],
      'A successful heartbeat proves that a message arrived. Delivery counters expose other missing records.',
      'Operations recovered the missing parcel events and verified their count.']
  ]);

  client({
    id: 'mail', name: 'Kestrel Couriers', short: 'Courier', contact: 'Lin', role: 'Finance lead', icon: 'mail',
    title: 'Payment verification', lesson: 'J', source: ['FBI · Business email compromise', 'https://www.fbi.gov/how-we-can-help-you/common-frauds-and-scams/business-email-compromise'],
    policy: 'Review payment changes missing an independent callback or a second approval.',
    terms: 'changed marks new bank details. callback records an independent check using a known number. second records another approver.',
    starter: 'changed and not callback', solution: 'changed and not (callback and second)',
    expected: r => r.changed && !(r.callback && r.second),
    hint: 'When details change, both safeguards must be present to pass.',
    example: 'A supplier can genuinely change banks. Verifying the change separately gives finance evidence for the decision.'
  }, ['changed','callback','second'], [
    ['A',true,true,true], ['B',true,false,true], ['C',false,false,false], ['D',true,true,false]
  ], [
    ['A driver in a hurry', 'Dispatch wants fuel paid before the depot closes. The recipient has changed.',
      [['fuel',true,false,true], ['tires',false,false,false], ['lease',true,true,true]],
      [['Read the payment record', 'The second approver relied on the same email.'], ['Call the depot directory number', 'The depot denies requesting new bank details.']],
      ['Hold fuel and escalate the disputed request', 'Release it because two people saw the email', 'Cancel every standing payment'],
      'Two readers of the same message share one source. The independent callback contradicted it.',
      'Finance stopped the disputed payment and verified the original recipient.'],
    ['A confirmed move', 'The packaging supplier confirmed a new account over the phone. Can accounts pay it?',
      [['boxes',true,true,false], ['labels',true,true,true], ['tape',false,false,false]],
      [['Verify the callback record', 'The call used the number on the signed supplier record.'], ['Check the approval queue', 'The separate approval for boxes is still pending.']],
      ['Keep boxes pending until a second approval', 'Treat the callback as two approvals', 'Flag the supplier as a confirmed criminal'],
      'The supplier check and internal authorization serve different purposes.',
      'A second approver verified the record before release.']
  ]);

  client({
    id: 'vendor', name: 'Thistle Bank', short: 'Bank', contact: 'Asha', role: 'Vendor manager', icon: 'till',
    title: 'Vendor review', lesson: 'C1', source: control(15, 'service-provider-management'),
    policy: 'Review vendors with data access if their contract has ended or their last review was over 365 days ago.',
    terms: 'access means client data is accessible. ended comes from procurement. days counts whole days since the last assessment.',
    starter: 'ended', solution: 'access and (ended or days > 365)',
    expected: r => r.access && (r.ended || r.days > 365),
    hint: 'Only vendors with access enter this report. Either an ended contract or an overdue review is enough.',
    example: 'An annual review is this bank’s policy. The right review frequency depends on the service and its risks.'
  }, ['access','ended','days'], [
    ['A',true,false,365], ['B',true,true,12], ['C',false,true,500], ['D',true,false,366]
  ], [
    ['After the last invoice', 'A former supplier still appears in our export approvals.',
      [['ink',true,true,40], ['paper',false,true,70], ['cloud',true,false,31]],
      [['Check procurement', 'The ink contract ended last month.'], ['Read the export history', 'The scheduled export is still enabled. The last run needs review.']],
      ['Stop the obsolete export and review recent deliveries', 'Wait for the annual assessment', 'Disable every current supplier'],
      'Terminating a contract does not automatically terminate a scheduled data flow.',
      'The bank stopped the old job and assigned a review of previous deliveries.'],
    ['One day overdue', 'An active supplier has passed its review date during a busy renewal.',
      [['pay',true,false,366], ['mail',true,false,365], ['card',false,false,380]],
      [['Check renewal status', 'Pay has a valid contract. The assessment is overdue.'], ['Ask the owner', 'The service is required for payroll. Its data scope is documented.']],
      ['Expedite the pay assessment and review continued access', 'Declare a breach from the date alone', 'Backdate the assessment'],
      'An overdue review is a governance gap. Establish the actual exposure and record an accountable decision.',
      'The owner completed a documented review before the next payroll run.']
  ]);

  client({
    id: 'privilege', name: 'Harbour Radio', short: 'Radio', contact: 'Eli', role: 'Station engineer', icon: 'router',
    title: 'Privilege audit', lesson: 'C8', source: control(6, 'access-control-management'),
    policy: 'Review administrator grants missing strong sign-in protection or an active approval.',
    terms: 'admin identifies elevated access. protected records compliance with the station’s sign-in policy. approved means the grant is still authorized.',
    starter: 'not protected', solution: 'admin and not (protected and approved)',
    expected: r => r.admin && !(r.protected && r.approved),
    hint: 'An administrator needs both safeguards. Use not on the pair.',
    example: 'A properly authenticated person can still have more permissions than their current job requires.'
  }, ['admin','protected','approved'], [
    ['A',true,true,false], ['B',true,true,true], ['C',true,false,true], ['D',false,false,false]
  ], [
    ['The guest presenter', 'A guest broadcast ended yesterday. Its temporary production permissions are still listed.',
      [['guest',true,true,false], ['engineer',true,true,true], ['host',false,true,true]],
      [['Read the approval', 'The guest’s elevation ended with the interview.'], ['Ask production', 'The guest needs only a recording link now. The engineer owns the live feed.']],
      ['Remove guest elevation and verify the live feed', 'Keep elevation because sign-in is protected', 'Revoke the engineer’s role'],
      'Authentication verifies a sign-in. Authorization decides whether that role is still justified.',
      'The guest received a limited recording link and the live feed stayed online.'],
    ['Five minutes to air', 'An approved engineer changed phones. One privileged sign-in no longer meets station policy.',
      [['mix',true,false,true], ['desk',true,true,true], ['guest',false,false,false]],
      [['Verify the engineer', 'The employee confirms the phone replacement using the station’s staffed recovery desk.'], ['Check coverage', 'The desk engineer has verified access and can cover the broadcast.']],
      ['Use desk coverage while mix restores protected sign-in', 'Disable protection for all engineers', 'Share the desk account'],
      'A backup operator preserves service while the named engineer completes verified recovery.',
      'The station confirmed individual protected access before handing back the controls.']
  ]);
})();
