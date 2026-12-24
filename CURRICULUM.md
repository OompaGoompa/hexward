# What Hexward teaches, and where it comes from

Use this to plan training, or to see what is missing. Letters and codes are contract ids. `R` and a number is a lab in the Range.

Hexward explains everything in its own words. It is not connected with, or approved by, Harvard, NIST, OWASP, MITRE, CISA or anyone else named here, and finishing it is not a qualification.

## Beside Harvard's CS50 Cybersecurity

[CS50 Cybersecurity](https://cs50.harvard.edu/cybersecurity/) is a free course in five lectures. It is a very good partner to the game: watch a lecture, then play the matching contracts.

| Lecture | Play |
| --- | --- |
| 0. Securing accounts | P1 Password rules, P2 How long would it last?, P3 Seen before, P4 Passkeys, O Online guessing, B5 Rate and reset, R7 Crack the sack |
| 1. Securing data | H Hashes, X XOR, K Keys, S2 Signed and sealed, C4 No weak ciphers, C7 Rotate the keys, V Virus, W Witness |
| 2. Securing systems | C Connections, F Firewall, D DNS, P6 Evil twin, B Big sweep, M Mapping, R3 Open mic, R4 Knock knock, R10 Uninvited process, R12 Hold the gate |
| 3. Securing software | J Junk mail, Q Queries, R Rendering, S1 Forged clicks, B3 Command the line, S3 Lookalike packages, N N-days, R5 The forgotten page |
| 4. Preserving privacy | P5 The watchers, P3 Seen before, D DNS, K Keys |

## OWASP Top 10:2025

[The list](https://owasp.org/Top10/2025/) of the biggest risks for web applications.

| Risk | Play |
| --- | --- |
| A01 Broken Access Control | G, P, B2, B4, B8, S1 |
| A02 Security Misconfiguration | S, C2, R4, R5, R12 |
| A03 Software Supply Chain Failures | S3, S4 |
| A04 Cryptographic Failures | H, K, C4, R3, R7 |
| A05 Injection | Q, R, B3, B7 |
| A06 Insecure Design | C6, C8, C9 |
| A07 Authentication Failures | O, B1, B5, P1, P3, P4 |
| A08 Software or Data Integrity Failures | I, B6, S2 |
| A09 Security Logging and Alerting Failures | U, H1, R2, night shift |
| A10 Mishandling of Exceptional Conditions | S5 |

## The kinds of work

The US [NICE Framework](https://niccs.cisa.gov/workforce-development/nice-framework) describes cyber security jobs. These are the day-to-day tasks behind some of them, not official work roles.

| Work | Play |
| --- | --- |
| Watching alerts and logs | U, H1, H2, H5, R2, night shift |
| Responding to an incident | V, W, H4, R10, ZZ |
| Hunting for intruders | Y, H3, H6, H7, H8 |
| Testing with permission | L, M, O, P, Q, R, B1 to B8, R4, R5, R7, R9, R11 |
| Running networks | A to F, W1 to W6, R12 |
| Designing safe systems | Z, C1 to C9 |
| Building safe software | S1 to S6, R8 |
| Advising people | J, P1 to P6, R6 |

## Port Meridian and HexCode

Players practise an expression on labelled examples, deploy it to a fictional client and investigate its results on fresh records. The waterfront has nine dispatches. The Heights, Foundry and Exchange each have six. Each dispatch awards one star for the recommendation, one for matching the review policy and one for checking both sources and getting the first recommendation right. The numerical thresholds are fictional client policies.

| Client | Practice | References |
| --- | --- | --- |
| Fernhill Dental | Combine independent evidence and verify disputed sign-ins, extending U | [Microsoft Entra risk investigation](https://learn.microsoft.com/en-us/entra/id-protection/howto-identity-protection-investigate-risk) |
| Bramble Hotel | Compare SHA-256 file digests and distinguish an approved update from an unexplained change, extending I | [Python hashlib](https://docs.python.org/3/library/hashlib.html), [Web Crypto digest](https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/digest) |
| Gull Point Ferries | Check backup age and restore results, then select a recovery point, extending V | [CIS Control 11](https://www.cisecurity.org/controls/data-recovery) |
| Larkspur University | Reconcile active access with departures and expired grants | [CIS Control 5](https://www.cisecurity.org/controls/account-management) |
| Oxbow Museum | Compare public sharing with sensitivity and approval | [CIS Control 3](https://www.cisecurity.org/controls/data-protection) |
| Redgate Hospital | Identify online devices with missing ownership or inventory records | [CIS Control 1](https://www.cisecurity.org/controls/inventory-and-control-of-enterprise-assets) |
| Juniper Vets | Apply a local patch deadline based on criticality and check the installed version | [CIS Control 7](https://www.cisecurity.org/controls/continuous-vulnerability-management) |
| Moonbeam Apps | Reconcile installed software with vendor support and approval | [CIS Control 2](https://www.cisecurity.org/controls/inventory-and-control-of-software-assets) |
| Silverline Post | Spot missing events and distinguish a quiet source from failed collection | [CIS Control 8](https://www.cisecurity.org/controls/audit-log-management) |
| Kestrel Couriers | Investigate payment changes using independent contact details and a second approver | [FBI business email compromise guidance](https://www.fbi.gov/how-we-can-help-you/common-frauds-and-scams/business-email-compromise) |
| Thistle Bank | Check third-party access against termination dates and review history | [CIS Control 15](https://www.cisecurity.org/controls/service-provider-management) |
| Harbour Radio | Review administrator grants for current authorization and sign-in protection | [CIS Control 6](https://www.cisecurity.org/controls/access-control-management) |

**On-call exercise.** Start with the three records in `shift.jsonl`. Explain which field or combination meets the client policy. Compare the result with the deployed rule, then read the independent follow-up. Decide whether to escalate, document an explained alert or seek missing evidence. Download the handoff and ask which new fact would change that decision. Rules can pass the practice set and still miss a live exercise. Try a boundary value and retest.

Correct decisions earn $55 plus $5 per field kit level. Other decisions earn $12. An accurate rule plus a correct first pick adds $15. The shift payout, office costs, retainer rates and standing are game mechanics. Handoffs, logs and clients are simulated. Files includes generated training records and excludes personal files loaded in HexCode.

The exported scripts read [JSON](https://docs.python.org/3/library/json.html) records. The browser evaluates a bounded Python condition in the game interpreter. The downloaded version wraps that condition in a standalone Python function.

## The Hacker Underground

The league practises reviewing event records, tuning alerts and explaining the cost of a missed incident or an unnecessary page. [CIS Control 8](https://www.cisecurity.org/controls/audit-log-management) informs the emphasis on log review and alerting. The [OWASP Logging Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html) discusses event attributes, correlation and testing. The [NIST incident response recommendations](https://csrc.nist.gov/pubs/sp/800/61/r3/final) provide broader context for detection and response.

Each trace is a separate exercise in one simulated hour. The event type is constant within a round. The city’s rules assume that repeated deliveries of the same event keep their original ID and timestamp. In real data, confirm the source’s identifier semantics before deduplicating. The thresholds, grouping, points and costs are fictional.

### Reading the rule

The [local Python reader](README.md#run-the-league-reader) uses the same five positions for the city policy and player rule.

| Index | Setting | Values |
| --- | --- | --- |
| 0 | Grouping | 0 groups by unit, 1 by the larger service group |
| 1 | Duplicate handling | 0 counts deliveries, 1 counts unique event IDs |
| 2 | Rolling interval | 0 means 2 minutes, 1 means 5, 2 means 10 |
| 3 | Minimum count | 0 means 2 events, 1 means 3, 2 means 4 |
| 4 | Scope | 0 includes drills, 1 accepts live records only |

For example, at 00:12 a five-minute window includes 00:07 and excludes 00:06. First select the relevant rows. Count each group separately as the window advances. Record the earliest minute the threshold is reached. The heat scores whether a trace generated an alert. The deciding replay checks timing separately.

**Debrief.** Ask how two rules could score equally while one wakes the crew earlier. Compare a single change under **Table → Review round**, then use a copy of the exported JSON to change two settings. Explain why the combined effect might differ from the sum of both individual changes.

## Free Roam

The four patrols teach asset reconciliation and the limits of an observation. [CIS Control 1](https://www.cisecurity.org/controls/inventory-and-control-of-enterprise-assets) covers inventory and correction of unmanaged assets. Port Meridian’s single-day loans, physical tags, rewards and return deadlines are exercise rules.

1. Interview the worker. Distinguish a reported request from an approval.
2. Compare the observed device with the loan register by serial. Evaluate the approved site and the time window. Each case has at most one matching row. The [Python exercise](README.md#check-a-loan-with-python) stops for review if two rows share the observed serial.
3. Decide whether to keep the device in use, check a transfer, request renewal or flag a missing record. Explain what the owner would have to confirm before work continues. A missing record alone cannot establish intent.

The street calls test whether a player can find an independent verification channel and act on the reply. The ferry fare sign follows [FTC guidance on QR code substitution](https://consumer.ftc.gov/consumer-alerts/2023/12/scammers-hide-harmful-links-qr-codes-steal-your-information). The gallery invoice, failed delivery and studio reset draw on [FTC guidance on recognising phishing](https://consumer.ftc.gov/articles/how-recognize-avoid-phishing-scams). Discuss why a genuine delivery delay can coexist with a false fee request.

## Crosscurrent

The player reviews four staff transfers during a storm. The exercise separates three questions. Did a person sign in? Was there a network path? Did the application permit the requested action?

| Practice | What the player demonstrates | Reference |
| --- | --- | --- |
| Review a transfer | Identify the approved new duty and revoke an obsolete grant. Test both allowed and denied requests, including anonymous access. | [CIS Control 6 · Access Control Management](https://www.cisecurity.org/controls/access-control-management) |
| Correlate records | Follow one staff ID and synthetic session reference across three sources. Check the resource and application outcome before making a claim. | [CIS Control 8 · Audit Log Management](https://www.cisecurity.org/controls/audit-log-management) and the [OWASP Logging Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html) |
| Verify and hand off | Compare service continuity with and without a backup, validate the change, then record the evidence and allocate relief. | [NIST SP 800-61 Rev. 3](https://csrc.nist.gov/pubs/sp/800/61/r3/final) |

**Debrief.** A successful sign-in and a connected gateway are consistent with either application outcome. An allow decision alone cannot establish that a file was downloaded or that the employee acted maliciously. Ask what further evidence would support either claim. Repeat the tour with a different allocation and compare the service impact with the access decision.

The [local Python audit](README.md#audit-a-visit-with-python) expects a single morning in UTC, a shared synthetic correlation ID and one supported decision. These IDs are invented labels. Keep real session tokens out of logs. The four switches model a fictional policy. The audit checks the supplied proposal without touching any accounts, services or network equipment.

## Highrise

**Career Mode** gives the player a customer brief, a colleague to consult and a decision to explain. The [NIST NICE Framework](https://csrc.nist.gov/pubs/sp/800/181/r1/final) informs the emphasis on observable tasks and skills. Hexward’s titles, promotion rules and customer policies are fictional. The practice record is an in-game achievement.

| Practical | Decision to explain |
| --- | --- |
| Borrowed keys | Why would an inner join hide an active account without a matching approval? Keep missing decisions visible and distinguish them from refusals. See [CIS Control 5 on account management](https://www.cisecurity.org/controls/account-management). |
| Dry run | Does a passed test exactly at the age limit meet this service’s policy? Compare missing, failed and late drills and explain why a flagged service needs follow-up. See [CIS Control 11 on recovery](https://www.cisecurity.org/controls/data-recovery). |
| Paper trail | Which inactive archives qualify for owner review? Exclude missing clearance and active holds. The query cannot grant disposal authority. See [CIS Control 3 on data protection](https://www.cisecurity.org/controls/data-protection). |
| Opening night | The launch plan calls for a fresh check on the deadline itself. Show how using `>=` changes the result compared with `>`. Limit the handoff to the active critical systems in scope. |

**Lab setup.** Each item has zero or one matching review by ID. Multiple items can share a desk. Ask the learner to join by desk, inspect duplicate IDs and explain what would happen to a count based on those rows. Then compare `JOIN` with `LEFT JOIN`. SQLite documents [join processing and row filters](https://www.sqlite.org/lang_select.html) and [comparisons involving NULL](https://www.sqlite.org/lang_expr.html).

**Assessment.** Use the [Python and SQLite kit](README.md#highrise) to run the learner’s query against eight sample items and 24 additional cases. The additional cases combine both activity states, both priority levels and six review conditions. Compare the ordered lists including duplicates. More than one query can meet a brief. The desktop exercise accepts edits to the SQL and has no effect on the game save.

## Nightfall

**Cyber Crisis** starts after containment. The player directs two recovery crews, checks service readiness and approves simulated customer updates. All organisations, vault records, staffing levels and deadlines are fictional.

| Decision | Question for the debrief |
| --- | --- |
| Prioritise dependencies | Why might you restore sign-in before a public-facing service? The clinic, ferry and market all need it for acceptance. The museum has an independent till. Compare [CISA’s guidance on critical services and their dependencies](https://www.cisa.gov/sites/default/files/publications/CISA_MS-ISAC_Ransomware%20Guide_S508C_.pdf#page=11). |
| Choose a restore point | What does each vault check establish? The digest compares bytes against a reference, approval records the owner’s decision and a drill tests recoverability. New paper transactions can still be missing. |
| Reopen a service | Why keep the manual desk open after staging? A restored copy may fail the owner’s business test. Reconcile missing entries and repeat the test. See [NIST SP 800-61 Rev. 3 on recovery execution](https://nvlpubs.nist.gov/nistpubs/specialpublications/nist.sp.800-61r3.pdf#page=42). |
| Update customers | Which claims can the crews support? Give a verified status, a fallback and a time for the next update while disruption continues. A successful test leaves questions about exposure unresolved. See [NIST on recovery communications](https://nvlpubs.nist.gov/nistpubs/specialpublications/nist.sp.800-61r3.pdf#page=43). |

**Practical exercise.** Compare the [recovery time objective](https://csrc.nist.gov/glossary/term/recovery_time_objective) for each service with its observed outage duration. In the [downloaded CSV](README.md#nightfall), subtract the `offline` timestamp from the `open` timestamp for one service. Check your result with `recovery.py`. A service that opens after 36 hours against a 48-hour target has 12 hours to spare. With `--delay 12` it still meets the target. What happens with `--delay 13`?

The simulation uses fixed shifts, one outage per service and a single owner acceptance event. A held or staged service has no final duration yet. The delay exercise changes completed durations independently. It does not reschedule crews or propagate delays through dependencies. Real organisations set targets, approval rules and communication intervals in their own plans.

## Cold Trace

**Digital Forensics II** follows a railway notice from approval to display. Players work on a copy, preserve original timestamps, select relevant events and write a finding that another analyst can check. The sequence draws on [NIST SP 800-86](https://csrc.nist.gov/pubs/sp/800/86/final) and [RFC 3227 on handling evidence](https://www.rfc-editor.org/rfc/rfc3227.html).

| Case | What to explain |
| --- | --- |
| Two departures | Why do two readable transfers have different checksums? A missing final newline changes the bytes. The intake digest covers the entire capture. Each record also has a separate digest for the notice itself. |
| The moving file | What connects two paths? Follow the recorded rename on one filesystem within a single allocation. Another disk can reuse the same inode number. A mode change updates `ctime` while `mtime` can stay put. Linux `ctime` records status changes. See [inode(7)](https://man7.org/linux/man-pages/man7/inode.7.html). |
| A minute fast | Why does the board seem to display a notice before receipt? Apply the timestamp’s [UTC offset](https://www.rfc-editor.org/rfc/rfc3339.html#section-4.2), then subtract the station’s measured 60-second error. Keep the original reading alongside the correction. |
| Last train | Which revision did the board log? Group by transfer, order by corrected time and compare approval with display. A mismatch warrants review. The records alone cannot establish intent or tell us what a passenger saw. Replay to compare both outcomes. |

**Practical exercise.** The [downloadable reader](README.md#cold-trace) checks the raw capture using Python’s [hashlib](https://docs.python.org/3/library/hashlib.html) before decoding JSON Lines. It uses [sqlite3](https://docs.python.org/3/library/sqlite3.html) to sort all records. Ask learners to identify the first event where the digest differs from approval, or explain why there is no such event within the assigned transfer.

**Limits.** The game supplies fictional records, a trusted archive checksum and a known constant clock error. In an investigation, document how you obtained the reference and measured clock error, including uncertainty. A digest comparison alone cannot authenticate the source or prove authorship. The practice report records the handoff and analysis. A real chain of custody also needs a history of who handled the evidence, when, where and why.

## Turnstile

At Gull Point the ferry booking team is preparing for a festival. Each change starts with a short Python decision function and a written requirement. Ask learners to run the opening draft, explain one incorrect decision, write a test that catches it and repair the function.

| Release | Discussion prompt | Checks |
| --- | --- | --- |
| Closing time | A traveller previously signed in. What else must the server know before opening the account? Compare a current session with one that expired or ended at logout. | 4 |
| Private receipt | A closed page protects privacy but prevents every legitimate receipt download. Keep the same session and change only the owner relationship. Which result should change? | 4 |
| At the gate | Why does the crew role need a sailing assignment? Verify that the owner and crew paths both require a valid session. | 16 |
| Change of plans | The app accepts owner cancellations via POST. What independent evidence must its framework check before allowing the change? | 16 |
| Festival express | Ticket reissue permits both owners and assigned crew. Predict what happens if the session, method or forgery protection check fails on either route. Replay to start with the other route missing. | 64 |

**Regression exercise.** Each saved test specifies inputs and an expected Boolean. The game checks predictions against the release brief independently of the draft, then checks the draft against every combination. Ask for one example the old version fails and two cases with opposite outcomes that differ by exactly one input. For example, keep a current session fixed and change receipt ownership. A player can revise predictions without losing stars.

**Python practical.** In **Kit**, save a draft before and after repair. Compare the failing inputs with the player’s tests using `python test_booking.py`. The file uses [Python’s unittest](https://docs.python.org/3/library/unittest.html) to check the complete table and each saved example. Change the decision function in a local copy. Which test catches a regression first?

**What the simulation assumes.** In these functions, the inputs stand for server decisions. The game does not implement sign-in, a session store, token verification, routing or a database. Real systems must derive the facts on the server and apply the checks on each request. The test table covers the listed Boolean combinations only. Integration testing is still needed to verify how these values are obtained and used.

**References.** OWASP’s [Session Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html) covers server-side expiry and logout. Its [Authorization Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html) covers object permissions, default denial and automated tests. Its [CSRF Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html) covers framework protection, request methods and validation for state changes. The festival’s particular role assignments and POST-only policy belong to the exercise.

## Undercurrent

Give the learner the bulletin and nine local records from **Kit**. Ask them to separate three questions. Did the reported value occur on the assigned device during this watch? What does another source add? Who may receive the resulting handoff?

| Dive | Evidence to discuss |
| --- | --- |
| A quiet buoy | A resolver rejected a lookup. What additional claim can the gateway log support for this interval? What remains unknown about the device? |
| Shared waters | Two services can use one address. Compare the reported address with the proxy’s named service and the owner’s confirmation. What legitimate work would a broad block interrupt? |
| The old chart | Compare the observation with the report’s expiry, then consider the provider’s reassignment notice. Why retain the historical record? |
| Second signal | Separate a completed transfer from a later launch. Explain what warrants escalation and why attribution or data loss would require more evidence. |
| Midnight crossing | Compare an approved exercise with an unexpected launch. Replay the same brief with the other outcome. Explain which local fact changes the response despite the source’s high confidence. |

**Correlation exercise.** In this lab the watch starts inclusively and ends exclusively, in UTC. Require an exact indicator and device match. Pair it with a later context row (`value` is `null`) from a different source on that device within five minutes, including the fifth minute. A second notice from the same sensor does not qualify. Run `python link_watch.py watch.json` and try `--minutes 1` and `--minutes 10`. The short window misses the relevant context. The longer one also catches the unrelated shift change. A pair is a candidate for review. The time threshold is a local exercise rule.

**Handoff.** Use the widest audience allowed by the simulated report, assuming a protective need for the duty team and affected client. The port community includes peers outside the client relationship. The exercise covers `TLP:AMBER+STRICT`, `TLP:AMBER` and `TLP:GREEN`. In live work respect the source’s restrictions and share only with appropriate recipients. The game sends nothing. One star rewards filing, one rewards the first correct pairing and one rewards a correct first assessment and sharing decision.

**References.** [RFC 9424](https://www.rfc-editor.org/rfc/rfc9424.html) covers indicator context, expiry and false positives. [FIRST TLP 2.0](https://www.first.org/tlp/) defines the sharing boundaries. [NIST SP 800-150](https://csrc.nist.gov/pubs/sp/800/150/final) describes how organisations plan threat information sharing. The fictional domains and addresses use [reserved example names](https://www.rfc-editor.org/rfc/rfc2606.html) and [documentation address space](https://www.rfc-editor.org/rfc/rfc5737.html).

## Cloudline

The weather fleet needs the latest charts before it can fly. Pilot reads `charts/` objects, Weather writes `charts/` objects and Clerk reads `crew/` objects. All three roles must stay out of `archive/`. The bucket and the roles belong to one fictional account.

| Flight | Ask the learner | Reference |
| --- | --- | --- |
| Crew manifest | Find the successful Pilot read of a crew object. What can you establish from the event? What would you need to know before claiming the data was shared onward? | [CloudTrail record fields](https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-event-reference-record-contents.html) |
| Missing weather | Distinguish a rejected chart upload from a successful read. Predict what would happen to an archive upload if you broadened the writer’s resource to every object. | [S3 actions](https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-with-s3-policy-actions.html), [Resource wildcards](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_elements_resource.html) |
| Ground stop | Why does a bucket deny block a chart read even when the Pilot role allows it? Compare disabling the rule with narrowing it to crew. Both can pass the request tests. Which meets the additional requirement to retain a crew safeguard? | [IAM policy evaluation](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic.html) |
| Last airlift | The role no longer grants archive reads. Trace a remaining allow to the bucket. Remove that grant, restore the Weather upload and check that Clerk can still do the approved work. | [Same-account evaluation](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic.html) |

**Evidence.** Each flight has five synthetic opening events from before the edit. Times are UTC. For this exercise a missing error code marks a successful request, and `role` summarises the caller. In real investigations inspect the identity and session details and confirm logging coverage. CloudTrail trails omit S3 object data events by default. An empty search alone cannot establish that nobody read an object. See [S3 data event logging](https://docs.aws.amazon.com/AmazonS3/latest/userguide/enable-cloudtrail-logging-for-s3.html).

**Offline practical.** Download the first repaired flight. In a copy of `flight.json`, change the resource in the Pilot statement from `arn:aws:s3:::hexward-skyport-lab/charts/*` to `arn:aws:s3:::hexward-skyport-lab/*`. Predict which two additional reads the Python checker will flag. Compare the results and explain why the five opening events remain the same.

**Scope and grading.** The tests cover three roles, two actions and one sample key in each of three prefixes. The checker also enforces the required bucket guard in flights three and four and removal of the obsolete bucket grant in flight four. A star goes to each of signing, choosing the right event first and answering the handoff correctly on the first try. This model omits conditions, session policies, boundaries, organisation controls, ACLs, encryption permissions and cross-account access. Empty lists represent absent policies. The JSON is a training format, unsuitable for deployment or live authorisation decisions.

## Beacon Station

At Gull Point a Linux service reads a private timetable. A Windows worker reads a local layout file each time it renders a departure. Ask the learner to draw the path from the timetable to a passenger and name one observation that tests each step.

| Shift | Evidence to explain | Command references |
| --- | --- | --- |
| Before first light | What distinguishes a planned stop from a startup failure? Compare service state with the publisher’s recent events. Check the state again after the approved start. | [systemctl](https://www.freedesktop.org/software/systemd/man/latest/systemctl.html), [journalctl](https://www.freedesktop.org/software/systemd/man/latest/journalctl.html) |
| A sealed timetable | Read the owner and group alongside the mode. The publisher belongs to `pier`. Explain why `640` gives it read access while `600` does not. Why does fixing the file alone leave the board stale? | [GNU stat](https://man7.org/linux/man-pages/man1/stat.1.html), [chmod](https://man7.org/linux/man-pages/man1/chmod.1.html) |
| The quiet concourse | Use the Application log for the display provider to explain a planned stop. Check the service after starting it and test a fresh departure. | [Get-WinEvent](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.diagnostics/get-winevent?view=powershell-7.5), [Start-Service](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/start-service?view=powershell-7.5), [Get-Service](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/get-service?view=powershell-7.5) |
| One right too many | Test the display before inspecting the layout file. Why can the correct ferry appear while the service account has Modify? Explain how `/grant:r` replaces the account’s explicit allow rights and check the other entries. | [Microsoft icacls](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/icacls) |
| Storm crossing | Check both replacement hosts. Which fault prevents the publisher starting? Which leaves a running worker showing a cached sailing? Compare the new ferry and gate with the public display. | [systemctl](https://www.freedesktop.org/software/systemd/man/latest/systemctl.html), [Get-Service](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/get-service?view=powershell-7.5) |

**Practical exercise.** Save a CSV before changing either host and another after testing. Use [Import-Csv](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/import-csv?view=powershell-7.5) and [Where-Object](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/where-object?view=powershell-7.5) to filter the current rows. Predict which observations will differ from the targets, then run `python review_station.py station.csv` on each export. The checker trusts the supplied targets. It can identify missing checks and mismatches within the exercise. It cannot authenticate an export or inspect a live system.

**Assessment.** Award a star for signing, one for avoiding a blocked permission change and one for a correct first handoff answer. Replays keep the best score. The fox requires five signed shifts, so learners can recover from mistakes.

**Lab assumptions.** The consoles simulate authorised administration with abbreviated output. The Linux file has a fixed owner and group. The Windows file has explicit entries only. The preflight checks and approved permissions belong to this exercise. Real access reviews also need to account for group membership, inheritance, other access rules and the application’s actual behaviour.

## Enterprise Identity

Access Desk follows three service desk engineers in a single fictional customer directory. Account status, multifactor authentication (MFA), assigned permissions and existing sessions are separate pieces of evidence. The four reviews carry signed decisions forward.

| Review | What to ask the learner | Reference |
| --- | --- | --- |
| First boarding | Two profiles have the same display name. Which identifier and independent check establish the correct person? How do possession of a security key and knowledge of its local PIN differ from the role that authorises work? | [NIST SP 800-63B-4](https://pages.nist.gov/800-63-4/sp800-63b.html) |
| A change of duty | Explain how adding Publisher while keeping Dispatch affects access. Compare a fresh request with a previously opened manifest tab. | [CIS Control 6](https://www.cisecurity.org/controls/access-control-management) |
| Two green ticks | Match the time and device in each successful sign-in against the issue register and the independent callback. Which event is disputed? What remains unknown about the cause? | [Microsoft Entra risk investigation](https://learn.microsoft.com/en-us/entra/id-protection/howto-identity-protection-investigate-risk) |
| The last contractor | Identify a direct grant that survives role removal. Show that new sign-ins fail, old sessions have ended and a different employee can still publish. | [Microsoft guidance on revoking access](https://learn.microsoft.com/en-us/entra/identity/users/users-revoke-access) |

**Network comparison.** Look at the three Switchyard paths in Tests. A staff workstation can reach a service that the account cannot use. A blocked kiosk request tells you about the gateway policy. Use the directory and an allowed path to check the account’s own rights.

**Python practical.** Export the contractor snapshot after disabling sign-in. Review the role list, direct grant and two session flags using `python review_access.py access.json`. Repeat after removing the grants and closing the sessions. Explain which observations changed. The reader compares the supplied evidence with the four lab approvals. It cannot verify the truth of an export or perform a live access review.

The lab application retains a permission until its old session is ended. Real applications have different token lifetimes and revocation behaviour. Recovery here represents an approved response team completing verification and remediation. MFA enrolment, session invalidation and calls to employees are simulations.

## Switchyard

The player operates a small ferry network. Dispatch belongs to the staff segment on VLAN 10. The public kiosk belongs to VLAN 20. Each access VLAN has its own IPv4 /24 subnet. Three services sit on a separate routed subnet. Students can change the assignment and watch the source address change when the simulated client receives its new lease.

| Shift | Evidence and discussion | Technical reference |
| --- | --- | --- |
| Missing from the board | Pair the question and response using the transaction ID. An NXDOMAIN response differs from receiving no answer. Identify the name and compare its A record with inventory. | [RFC 1035, section 4](https://www.rfc-editor.org/rfc/rfc1035.html#section-4) |
| The rule above | A permit exists, yet the gateway logs a deny. Trace the first matching rule and explain which traffic a change would affect. Ask what an unanswered SYN alone can establish. | [NIST SP 800-41 Rev. 1](https://csrc.nist.gov/pubs/sp/800/41/r1/final) |
| Crossed cables | Compare the kiosk source address, port assignment and intended role. Require both a successful public workflow and enforced denial of the private one. | [CIS Control 12, safeguard 12.2](https://cas.docs.cisecurity.org/en/latest/source/Controls12/) |
| Yesterday’s address | Compare a positive cached answer with the published record and the approved destination. Explain the remaining time to live and why changing the record alone may leave one client behind. | [RFC 1034, resource records](https://www.rfc-editor.org/rfc/rfc1034.html#section-3.6) |
| Green lights, empty pier | Reconstruct SYN, SYN-ACK and ACK. Use the separate application result to diagnose HTTP 503. Confirm the standby serves the expected content. | [TCP connection establishment](https://www.rfc-editor.org/rfc/rfc9293.html#section-3.5) and [HTTP 503](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.6.4) |
| Last sailing | Build the policy and name records from scratch. Repeat the acceptance matrix after opening. A backend outage can temporarily hide a failure of access control. Explain what happens once the service recovers. | [CIS network infrastructure management](https://cas.docs.cisecurity.org/en/latest/source/Controls12/) |

**Packet practical.** On the working Dispatch to Manifest path, compare `tcp.flags.syn == 1` with `tcp.flags.syn == 1 && tcp.flags.ack == 0`. Explain why the first includes the server reply. Inspect the same PCAP in Wireshark or use the offline Python reader. Check [Wireshark’s TCP fields](https://www.wireshark.org/docs/dfref/t/tcp.html) and [DNS fields](https://www.wireshark.org/docs/dfref/d/dns.html) for flag names.

**Model boundaries.** These are fixed, fictional systems using [reserved .test names](https://www.rfc-editor.org/rfc/rfc2606.html). A rule matches a source segment and one or all of three predefined service endpoints. Unmatched requests are denied. Replies to permitted flows are allowed. This exercise uses short UDP DNS exchanges and an IPv4 TCP handshake. It omits DHCP packet exchange, retransmissions, DNS over TCP, TLS payloads and other traffic. The capture point is on the client access link, so VLAN membership comes from switch configuration. Simulated time stays fixed during troubleshooting. Probes use the displayed cache state without populating new entries. A destination that disagrees with inventory stops the probe before connection setup.

## Change Window

The service desk starts with fictional vendor notices and ends with signed change records. The learning goal is to explain why a particular release is ready, which observation would stop it and how to recover. Players revisit four systems over three weeks, with new customer requirements on each visit.

| Practice | Evidence to ask for | Reference |
| --- | --- | --- |
| Prioritize updates and track outstanding work | Which service is affected, what happens during a delay and who can cover the next maintenance window? | [CIS Control 7](https://www.cisecurity.org/controls/continuous-vulnerability-management) |
| Manage the change against a known configuration | Record the prior and approved builds, owner permission, test results and fallback. Explain any unexpected build. | [NIST SP 800-128](https://csrc.nist.gov/pubs/sp/800/128/upd1/final) |
| Install and verify an update | Check the installed build, then demonstrate the business function the owner depends on. | [NIST SP 800-40 Rev. 4](https://csrc.nist.gov/pubs/sp/800/40/r4/final) |
| Test recovery | Open an isolated synthetic appointment, compare its attachments and confirm each role has the expected access. | [CIS Control 11](https://www.cisecurity.org/controls/data-recovery) and [CIS Control 6](https://www.cisecurity.org/controls/access-control-management) |

**Opening tide** introduces acceptance criteria, which are the observable results the customer agrees to accept. Ask why 20 parcel deliveries can still mean one missing parcel. Compare the distinct identifiers with the original list. A failed staging test blocks rollout until a corrected build passes.

**The overnight queue** separates installation, process health and customer outcomes. A responding service can return an incomplete appointment. Ask which version went live, what evidence prompted recovery and what risk remains on the restored version. The ticket stays open until the correction passes.

**Breakwater** makes the player select an independent check. Inspect the receiver after failover, compare public and private views, match event times by parcel ID and check restored access under both permitted and restricted roles. Discuss the evidence a shortcut would miss.

**Local exercise.** Export an Audit snapshot and run `python change_review.py changes.jsonl`. Use only synthetic or authorized, de-identified records. Compare a verified release with the same record missing authorization. Ask what the script can infer from the flags and what a person must verify separately. The script reads supplied evidence. The game simulates all installations, recovery checks and client responses.

The two assessments score five release decisions and six recovery decisions. The downloadable portfolio is a self-reported training record. The schedules, fees, build numbers, approval rules and decision tree are teaching choices for these service agreements. Real change procedures depend on the organization, risk and system.

## Cyber Range Academy

Three paths each contain two guided drills and one independent practical. The exercise seed determines the files, identifiers, client addresses or service ports. A fresh case after completion changes the seed. The browser and the local kit use the same starting data. The assessments are formative exercises, and the downloadable checker is open to inspection.

| Path | Guided work | Practical | References |
| --- | --- | --- | --- |
| Linux operations | Read file modes, limit access and filter a log for one desk | Prepare a clinic handoff with different owner and group permissions and a private extract | [chmod](https://man7.org/linux/man-pages/man1/chmod.1.html), [grep](https://man7.org/linux/man-pages/man1/grep.1.html), [Python platform limitations](https://docs.python.org/3/library/os.html#os.chmod) |
| Network defence | Build a minimal allow list, then place an exception before a broader rule | Maintain both required services while denying unauthorized clients | [NIST SP 800-41 Rev. 1](https://csrc.nist.gov/pubs/sp/800/41/r1/final) |
| Evidence analysis | Compare an independent digest, preserve original files and deduplicate collector records | Produce a verified bulletin copy, a checksum file and an ordered list of distinct delivery IDs | [NIST SP 800-86](https://csrc.nist.gov/pubs/sp/800/86/final), [sha256sum](https://man7.org/linux/man-pages/man1/sha256sum.1%40%40coreutils.html), [sort](https://man7.org/linux/man-pages/man1/sort.1%40%40coreutils.html) |

**Instructor checks.** Ask the player to explain who can read each file and whether group membership is appropriate. Have them trace a permitted path and a blocked path through the ordered rules. Ask how a matching digest could still leave questions about the source. Compare raw delivery rows with distinct event IDs and retain both counts.

**Limits.** The shell and network are simulations. The permission exercises use regular Unix mode bits and assume the intended group is already assigned. The offline kit checks actual mode bits on POSIX and models them in a JSON file on Windows. The inbound policy model uses first-match IPv4 TCP rules and default deny. It excludes connection tracking, routing, IPv6 and live services. Evidence exercises use synthetic text, an assumed trusted reference and simple comma-delimited records with no quoted fields.

## Security Operations Centre

Players compare a rule’s alerts with a separate review queue across 24 synthetic service summaries. The city expects nine team investigations, nine monitored exceptions and six routine records. The exercise uses fictional service limits and independent field reports. The five-minute windows, delay samples, rank names and payouts are game mechanics.

| Watch | Practice | Debrief |
| --- | --- | --- |
| First watch | Compare sign-in denials and delivery gaps against the city policy. Check a disputed session and reconcile missing IDs. | Why can a quiet detector leave reviews open? |
| Broken relay | Identify real impact during a planned change. Verify a recovery point and distinguish denied prompts from confirmed access. | What would an unconditional maintenance exclusion miss? |
| Storm surge | Coordinate all three teams across four sites. Verify public output, reconcile duplicate records and obtain owner sign-off. | What independent evidence demonstrates that each service recovered? |

The Identity team reviews three or more denied prompts, Network reviews five or more undelivered events, and Recovery reviews two or more failed restore tests. A matched planned exercise suppresses threshold alerts. Confirmed service impact always requires review. Use these local rules to explore false positives and missed incidents. Compare the 12 calibration examples with the signed results. The Python tool expects pre-aggregated summaries and needs local validation before any operational use.

The dashboard separates network reachability from evidence of successful delivery. Its monitoring and log exercises draw on [CIS Control 13](https://www.cisecurity.org/controls/network-monitoring-and-defense) and [CIS Control 8](https://www.cisecurity.org/controls/audit-log-management). Team decisions and recovery checks draw on [NIST SP 800-61 Rev. 3](https://csrc.nist.gov/pubs/sp/800/61/r3/final) and [CIS Control 11](https://www.cisecurity.org/controls/data-recovery).

## Dead Air and digital forensics

Four linked case files teach evidence selection, examination, analysis and reporting. The scenario, companies, payment data and competition are fictional. The teaching model draws on [NIST SP 800-86](https://csrc.nist.gov/pubs/sp/800/86/final) for forensic work during incident response and [NIST SP 800-61 Rev. 3](https://csrc.nist.gov/pubs/sp/800/61/r3/final) for response and recovery. The game uses simplified copies and assumes synchronized source clocks. It does not model a legal chain of custody.

| File | Skill | Debrief prompt |
| --- | --- | --- |
| The midnight boat | Preserve volatile records and reconcile time zones | Which source shows what a listener actually heard? |
| The borrowed badge | Compare a grant change with later application activity | How can a sign-in denial coexist with a successful request? |
| The second ledger | Match exact references and distinguish receipt from settlement | Which claim is specific to one payment? |
| Back on air | Verify the restored output and state remaining uncertainties | Which conclusions about identity and harm are still unsupported? |

In the practice lab, sort a mixed-offset log using the browser and the downloaded script. Compare the first production edit and broadcast. Students should find 100 seconds between them across midnight UTC. Ask what would change if the recorder clock were two minutes fast. Converting offsets cannot repair clock drift or establish causation.

The lab uses a limited [RFC 3339](https://www.rfc-editor.org/rfc/rfc3339#section-4.2) timestamp format with whole seconds and known offsets. The Python export converts aware timestamps with [datetime.astimezone](https://docs.python.org/3/library/datetime.html#datetime.datetime.astimezone). It keeps the original timestamp and preserves input order when times tie.

## Incident Files and Detection Workshop

Incident Files use fictional records to teach investigation, containment, recovery and handoffs. The three cases share a client, so an evidence-backed handoff carries forward to the next case.

| Exercise | What you practice | References |
| --- | --- | --- |
| Before the First Appointment | Compare sign-in and device records, verify through a trusted callback, and check access after revocation | [Microsoft Entra risk investigation](https://learn.microsoft.com/en-us/entra/id-protection/howto-identity-protection-investigate-risk), [Microsoft Entra access revocation](https://learn.microsoft.com/en-us/entra/identity/users/users-revoke-access) |
| The Friday Invoice | Preserve mailbox evidence, verify changed payment details using a directory number, and contain the affected account | [Microsoft mailbox incident response](https://learn.microsoft.com/en-us/defender-office-365/responding-to-a-compromised-email-account), [FBI business email compromise guidance](https://www.fbi.gov/how-we-can-help-you/common-frauds-and-scams/business-email-compromise) |
| Restore the Schedule | Isolate a host, compare recovery points, and test a staged restore before reopening service | [CISA StopRansomware guide](https://www.cisa.gov/sites/default/files/publications/CISA_MS-ISAC_Ransomware%20Guide_S508C_.pdf#page=11), [NIST SP 800-61 Rev. 3](https://csrc.nist.gov/pubs/sp/800/61/r3/final) |
| Detection Workshop | Compare alert thresholds and narrow exceptions on two sets of sign-in records | [Microsoft Sentinel false positives](https://learn.microsoft.com/en-us/azure/sentinel/false-positives) |

## How it teaches

- **Predict, run, then change.** Lesson examples ask for a guess before they run, then invite a change. This follows [PRIMM](https://static.raspberrypi.org/files/curriculum/quickreads/11-Pedagogy_Summary_PRIMM_V4_2023.pdf), a way of teaching programming.
- **Put the pieces in order.** The blocks builder is a [Parsons problem](https://par.nsf.gov/servlets/purl/10510493): arranging working code before writing your own.
- **Attack and defence together.** Every attack comes with permission, a limit and the fix.
- **A different client each time.** Addresses, names and answers change, so a copied answer does not help.

## What it does not teach

- The game's Python and Linux are small copies of the real things. They leave a lot out.
- It covers the law only in outline. Rules on testing, privacy and evidence differ between countries.
- It does not teach memory corruption, reverse engineering of real programs, radio, phones or industrial control systems.
- After Hexward, practise on systems built for it, such as the free labs at the [PortSwigger Web Security Academy](https://portswigger.net/web-security) or [OverTheWire](https://overthewire.org/wargames/).
