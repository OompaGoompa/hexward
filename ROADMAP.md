# Hexward roadmap

**Playable now · [3.8 Cyber Crisis](README.md#nightfall)**

**Next proposed milestone · 3.9 Career Mode**

Open **Range → Nightfall**. A compromised update has taken five services offline at midnight. Can you meet every recovery target with two crews and keep customers informed?

Tap your character in **HQ** or **Shop** to [customise your operator](README.md#your-operator), set a reward goal and upgrade the field kit. The wardrobe brings the first career rewards into the game ahead of the proposed Career Mode expansion.

[Getting started](README.md#run-it-on-your-computer) · [Curriculum and sources](CURRICULUM.md) · [Contributing](CONTRIBUTING.md)

## Shipped milestones

| Milestone | What you can play |
| --- | --- |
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

**3.8 verification** includes 1,180 automated checks, phone-size and desktop browser playthroughs, backup restoration and offline reloads. The Python reader and the game agreed on 3,540 service results across 40 crew schedules. Physical iPhone testing remains unverified.

## Proposed milestones after 3.8

The order and scope may change. No release dates are set.

| Milestone | Proposed player experience |
| --- | --- |
| **3.9 · Career Mode** | Recruit staff, specialise, earn promotions and complete advanced practical assessments. |
| **4.0 · The Open Cyber World** | Run a persistent organisation where staffing, network and security decisions shape future incidents. See the effects in the city, at HQ and on the job. |

## Graphics goals for 4.0

Use [Beacon Station in the storm](docs/screenshots/station-storm.png), [Cloudline at departure](docs/screenshots/cloud-flight.png), [the subsea observatory](docs/screenshots/intel-station.png), [the festival finale](docs/screenshots/turnstile-finale.png) and [Summit Rail in the snow](docs/screenshots/cold-station.png) as the starting point for a game-wide pixel art pass. Compare the [midnight outage](docs/screenshots/night-start.png) with the [recovered city](docs/screenshots/night-end.png) to see how player decisions can change the scene.

- **Port Meridian.** Give each district a recognisable skyline and street life. Layer moving ferries, traffic, weather and window lights behind the action. Let the city reflect the time of day and which clients have recovered.
- **Your crew.** Carry the player’s outfit, field kit and companion into each workplace. Add short animations for inspecting equipment, helping a teammate and celebrating a hard-earned promotion.
- **HQ.** Show new desks, staff, decorations and equipment as the company grows. Give the home office, loft and tower distinct views of the same city.
- **Incident scenes.** Make problems visible in the world. During a ferry outage, show the stale board, waiting passengers and a delayed boat. Pair changes in lights with readable labels, symbols and evidence a player can check.
- **Release checks.** Compare scenes at 320 and 390 CSS pixels wide, on a desktop and on a physical iPhone. Check pixel sharpness, touch targets, text contrast and animation performance. Reduced motion should preserve every clue in a still frame.

## How the systems could connect in 4.0

A dispatcher transfers to another team before a storm. Weeks later, the SOC flags access to a crew manifest under their old role. The player checks the transfer record, compares sign-ins with network logs and discovers which permission survived the move. To close the incident, they must remove the obsolete access, verify that the employee can still do their new job and keep the ferry terminal running.
