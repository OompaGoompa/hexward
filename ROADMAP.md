# Hexward roadmap

**Playable now · [4.2.10 First steps](README.md)** · **Current focus · Playtesting**

**First playtest.** Ask someone who has never typed code to open **Jobs → Names → Learn**. Can they change the greeting, write a message and open a different room without help? Ask them to explain why `door` and `"door"` give different results. Note the first place they get stuck and what they expected to happen.

**The goal for 5.0** is to make Port Meridian feel like one city. A rule you tune below the tram tracks should affect which call wakes your crew. An upgrade you earn should give you a new way to help. When you leave a case, you should be able to explain what happened and reproduce the key finding with a real tool.

[Playtest 4.2](#playtest-42) · [Blackout Protocol](#43--blackout-protocol) · [Road to 5.0](#road-to-50) · [Shipped milestones](#shipped-milestones)

[Getting started](README.md#run-it-on-your-computer) · [Curriculum and sources](CURRICULUM.md) · [Contributing](CONTRIBUTING.md)

## Playtest 4.2

**Explain code · 4.2.8** starts with the purpose of the highlighted line and connects it to the steps around it. After reading the first drill, can a new player predict what changes when they replace the room name? Can they explain why saving the name leaves the door locked?

**Try it with Pip · 4.2.6** adds short guided experiments and memory practice. Ask a first-time player to explain a decision in their own words. A day later, try the same idea in a different setting without showing the original example. Track which steps still need a hint and whether a missed question makes sense after the explanation.

**Read the code · 4.2.4** adds line explanations, visible spaces and six predictions. After trying the second drill, can you explain which spaces affect the output? In the fourth drill, can you make a line run just once by changing its indentation?

**Boot Camp · 4.2.3** gives each drill numbered instructions, examples you can edit and a direct path to the next lesson. Try the first drill on a small phone. Can you tell which lines to keep, where to type the new ones and how to check the doors?

**First Shift · 4.2.2** adds character creation, a guided sign-in investigation and three early rewards. New players start at the creator. Returning players can start the tutorial from HQ or Manual without resetting progress. Can you tell which device needs a check, explain how you verified it and find your first coding contract?

Start at **HQ → Free Roam**. Walk to the **T** sign, find **Platform 09** and take on Rin and Noor. **Range → Underground** is the shortcut. If you want a copy of your progress, use **Record → Copy backup code**.

### Three things to watch for

- **Getting around.** Where did you hesitate or tap something that looked interactive? On a phone, can you still move comfortably when a street call arrives?
- **Learning.** After the first heat, open **Table → Review round**. Can you explain one missed incident or false alarm and predict which setting would help?
- **Coming back.** Leave a case halfway through, then return. Is the next step clear? Which reward would make you play another round?

A useful playtest note can be one line. *“On my phone I finished the ferry job, tapped the locker and expected the new tool to appear on my belt.”* Include the device and a screenshot if the problem is visual.

**Proposed 4.2.x polish pass.** Fix lost progress, blocked objectives and unreadable controls first. Then use the playtest to decide whether the next priority is navigation, clearer feedback or more variety. Check touch controls, offline relaunch and save recovery on a physical iPhone.

## 4.3 · Blackout Protocol

**First proposed build · One evening, two districts, one available crew.**

At 18:10 the Waterfront departure board freezes. Across town, Harbour Radio is still broadcasting the old timetable. A third alert looks urgent, but its event ID matches one you already saw. The last commuter ferry leaves in twenty minutes. Where do you send the crew?

1. **Investigate on foot.** Talk to Mira at the gate and Paz in the studio. Compare what each saw with the timestamps in HexOS. Decide whether the faults share a cause.
2. **Commit a shift.** Send the crew to restore the feed or arrange a verified manual announcement first. Show the consequence in the queue, the street signs and the next call. Advance time when the player acts so there is room to read.
3. **Put earlier work to use.** Offer a saved Underground rule alongside a starter rule. A Crosscurrent backup link can keep one feed current. Give fresh saves a complete route through the incident.
4. **Prove recovery.** Check a new departure at both ends. Export the fictional event log and use Python to calculate how long each audience saw stale information. Replay the same evening with a different first decision.

[Nightfall](README.md#nightfall) already covers recovery planning from the response tower. Blackout starts on the street while the cause is uncertain. **Expand to all four districts only when** two different response plans produce visible, explainable outcomes and the Python timeline agrees with the game.

## Road to 5.0

These are proposals in priority order. Version numbers help organise the ideas. Dates and scope stay open until playtesting.

| Version | What you would play | What would make it worth shipping |
| --- | --- | --- |
| **4.4 · Field Kit** | Choose two tools before a shift. A portable display compares feeds on site. A battery pack keeps a monitor recording during a power cut. Show equipped gear on the operator and display earned trophies at HQ. | Two loadouts open different ways through the same case. A starter kit can still finish it. |
| **4.5 · The Workshop** | Move from guided controls to editing a short Python check or SQL query. Run it on a local training file, then try an unseen shift with duplicate or missing records. | A player can explain a failed test, fix it and reproduce the result outside Hexward. |
| **4.6 · After Hours** | Follow a recurring cast through night markets, storm closures and a festival. A promise made to a client changes who calls next and what help they offer. | Revisit a street and recognise the effect of a previous choice through dialogue, artwork and accessible text. |
| **4.7 · Crew Command** | Pair Highrise recruits with mentors, assign work by specialty and write a handoff for the next shift. Give each colleague a personal case and an earned outfit. | The next crew can act on the evidence you left. An incomplete handoff causes a recoverable delay. |
| **4.8 · Rival Seasons** | Rematch Kestrel and Lantern on fresh cases. Race a recording of your personal best or share a challenge code that generates the same fictional shift for a friend. | Both players can compare decisions offline without sharing a save, real logs or account details. |
| **4.9 · Citywide Rehearsal** | Play a full linked case with beginner guidance, then replay with fewer prompts. Refine pixel art, movement, readable clues and the route back into a saved case. | Existing saves survive the upgrade. Test the complete route on desktop and physical phones, offline and with reduced motion. |
| **5.0 · Port Meridian** | Run a company through a citywide season. Prepare staff and equipment, investigate a live incident, restore services and face the residents at a public debrief. | A newcomer can reach an ending. An experienced player can defend every major choice with evidence and export a private portfolio of their work. |

### Ideas to try before committing

- **The quiet shift.** Every alert has a legitimate explanation. Earn the best result by protecting service and documenting why escalation was unnecessary.
- **One case, two desks.** Play a shift as the analyst, then take over as the engineer with only the notes you wrote.
- **A city that remembers.** Hang a photo in HQ after a major recovery. Select it to revisit the street, your original decision and the outcome you never saw.

### Keep through every release

Keep practice local with synthetic records, explain the limits of each simulation and link lessons to primary sources in the [curriculum](CURRICULUM.md). Give every important visual clue a text equivalent. Keep accessibility features available from the start. Preserve offline play, backups and earned appearances.

## Shipped milestones

| Milestone | What you can play |
| --- | --- |
| **4.2 · [The Hacker Underground](CURRICULUM.md#the-hacker-underground)** | Tune alert rules against two simulated teams, choose a partner and a finale, review each round with Python and customise the hidden Platform 09 base. |
| **4.1 · [Free Roam](CURRICULUM.md#free-roam)** | Explore four neighbourhoods and eight interiors. Check borrowed equipment, answer unexpected calls and collect four tools. Run a Python asset review with the same data. |
| **4.0 · [Crosscurrent](CURRICULUM.md#crosscurrent)** | Plan coverage across four districts, investigate staff transfers, test repairs and send relief ahead. Review the same synthetic evidence with Python. |
| **3.9 · [Highrise](CURRICULUM.md#highrise)** | Recruit three colleagues, specialise and earn four promotions through hands-on SQL reviews. Run your queries with Python and SQLite and save your career record. |
| **3.8 · [Nightfall](CURRICULUM.md#nightfall)** | Coordinate the recovery of five services, reconcile missing transactions and publish simulated updates. Analyse downtime in Python and unlock the Ember owl. |
| **3.7 · [Cold Trace](CURRICULUM.md#cold-trace)** | Verify copies, follow a Linux file through a rename and reconstruct a railway timeline with Python and SQLite. File four cases to earn the Glacier parka. |
| **3.6 · [Turnstile](CURRICULUM.md#turnstile)** | Repair five ferry booking decisions, write regression tests, and run your code locally with Python. Open the festival gates and unlock Prism shades. |
| **3.5 · [Undercurrent](CURRICULUM.md#undercurrent)** | Investigate five threat reports from the subsea observatory. Link local records, decide who needs to know, export a handoff and compare time windows with Python. Unlock the Moon jelly. |
| **3.4 · [Cloudline](CURRICULUM.md#cloudline)** | Investigate four weather flights, change role and bucket policies and test 18 requests per flight in the game or with Python. Unlock the winged Flight suit. |
| **3.3 · [Beacon Station](CURRICULUM.md#beacon-station)** | Restore two servers across five shifts in an animated harbour control room. Compare inspections with Python, PowerShell or grep. Unlock the Beacon fox, the eighth campaign reward. |
| **3.2 · [Enterprise Identity](CURRICULUM.md#enterprise-identity)** | Complete four linked access reviews, investigate sign-in evidence and run a local Python review. Earn seven appearance rewards and upgrade your operator’s field kit through three levels. |
| **3.1 · [Switchyard](README.md#switchyard)** | Work six network shifts. Configure VLANs, firewall rules and DNS, investigate outages and export packet captures for Wireshark or Python. |
| **3.0 · [The Living Cyber World](README.md#change-window)** | Run the Change Window service desk. Assign staff, handle nine tickets over three weeks, roll back failed updates and export a skills portfolio. |
| **2.9 · [Cyber Range Academy](README.md#cyber-range-academy)** | Practise Linux operations, network defence and evidence analysis in six drills and three practical assessments. Take the same data into local Python exercises. |
| **2.8 · [Security Operations Centre](README.md#security-operations-centre)** | Monitor four sites across three emergencies. Tune a detector, dispatch responders and write a handoff. |
| **2.7 · [Dead Air](README.md#dead-air-and-the-forensics-lab)** | Investigate a false ferry announcement across four linked cases. Reconstruct the timeline from 24 records. |
| **2.6 · [The Living World](CURRICULUM.md#port-meridian-and-hexcode)** | Serve 12 clients across Port Meridian through 27 dispatches and repeatable on-call shifts. Manage retainers, staffing and office costs. |
| **2.5 · [HexOS and Incident Files](CURRICULUM.md#incident-files-and-detection-workshop)** | Investigate three linked incidents, verify recovery and test detection rules against a different shift. |

The core game also includes **76 coding contracts**, **12 terminal labs** and night-shift alert triage. Client systems and incidents are simulated. Players can run the exported Python exercises locally and inspect the synthetic captures with real tools.

## Inside 4.2

- **Rivals.** Kestrel and Lantern use two different rules on the same eight competition traces. Compare their [results](docs/screenshots/underground-race.png) with your own. In a separate replay, pin down the first minute that meets the brief.
- **Five scenarios, four endings.** Follow one of two captains after the depot qualifier, then choose the joint broadcast or the independent night watch. Each combination has an ending. Repeat seasons keep your best reputation for each round.
- **Platform 09.** Mix three lighting schemes, three workstations and three backdrops. Compare the [original platform](docs/screenshots/underground-base.png), [sunset skyline](docs/screenshots/underground-amber.png) and [constellation wall](docs/screenshots/underground-final.png).
- **Review.** Use the [round review](docs/screenshots/underground-review.png) to measure how a single change affects the score. Download that round’s [Python exercise](README.md#run-the-league-reader) before starting another season.

**4.2 checks.** 1,696 automated game checks passed. The local reader matched 12,960 trace results. Browser playthroughs covered both captains and finales, a lost heat, a championship, the tram entrance, saved rules, cosmetics, reduced motion, phone layouts and desktop. Physical iPhone testing remains outstanding.

## Inside 4.1

- **Explore.** Walk through the [Waterfront](docs/screenshots/roam-street.png) and inspect the [boarding gate](docs/screenshots/roam-desk.png). Visit Heights, Foundry and Exchange by tram. Your outfit, companion and the city’s storm conditions travel into Free Roam.
- **Investigate.** Follow a serial through a staff report, a tag and a register. Each district saves its own progress. Revisit for a different finding. Compare the [Python reader](README.md#check-a-loan-with-python) with your decision.
- **Take calls.** A [street call in Foundry](docs/screenshots/roam-foundry.png) can arrive while you are following up on a loan. Check the report through an independent channel before you decide what to do.
- **Gear up.** The [field pack](docs/screenshots/roam-pack.png) holds a wayfinder, tram pass, dash boots and pocket radio. All four work together.

**4.1 checks.** 1,601 automated game checks passed. The Python reader agreed on 1,600 patrols. Browser playthroughs covered keyboard and touch controls, reduced motion, phone and desktop layouts, interrupted calls, alternate clue order, indoor saves and all four rewards. Physical iPhone testing remains open.

## Inside 4.0

- **City and crew.** The [Highrise team](docs/screenshots/highrise-director.png) joins you on site. Your first recruit, Shop staff, office lease and Switchyard experience affect the next coverage plan. A committed plan lasts four visits, even if the company changes in the meantime. On Call keeps its own calendar and expenses.
- **Incident scenes.** Compare the [stalled ferry](docs/screenshots/cross-storm.png) with the [restored board](docs/screenshots/cross-sail.png). Watch for the queue, the time and the boat. Each site has a written status so the clues survive reduced motion.
- **HQ.** Compare the [home office](docs/screenshots/cross-home.png), [Market loft](docs/screenshots/cross-loft.png) and [Harbour tower](docs/screenshots/cross-tower.png). Keep your outfit and companion as the view expands and the team moves in.
- **Handoffs.** Send a mobile link or an owner liaison to the next site. Replay with new session references and a different audit question. Compare your [SOC evidence](docs/screenshots/cross-trace.png) with the [Python audit](README.md#audit-a-visit-with-python).

### Art references

The city builds on [Beacon Station in the storm](docs/screenshots/station-storm.png), [Cloudline at departure](docs/screenshots/cloud-flight.png), [the subsea observatory](docs/screenshots/intel-station.png), [the festival finale](docs/screenshots/turnstile-finale.png) and [Summit Rail in the snow](docs/screenshots/cold-station.png). Nightfall shows the [midnight outage](docs/screenshots/night-start.png) and [recovered city](docs/screenshots/night-end.png).

### Release checks

4.0 passed 1,491 game checks. The Python audit matched the game for 1,536 proposals and rejected every incomplete chain in the comparison. Browser playthroughs covered 320 and 390 CSS pixels, desktop layout, reduced motion, save and resume, replay, all three offices, backup restoration and offline reloads. A physical iPhone check is still outstanding.
