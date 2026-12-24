# Hexward roadmap

**Playable now · [3.1 Switchyard](https://github.com/OompaGoompa/hexward/commit/c2ac928b34c38fd9a8d86e8a1242952a43e2d566)**

**Next milestone · 3.2 Enterprise Identity**

Open **Range → Switchyard** to run a ferry terminal network. Dispatch needs access to the crew manifest. The public kiosk needs departures only. Can you restore service and prove the kiosk still cannot reach private records?

[Getting started](README.md#run-it-on-your-computer) · [Curriculum and sources](CURRICULUM.md) · [Contributing](CONTRIBUTING.md)

## Shipped milestones

| Milestone | What you can play |
| --- | --- |
| **3.1 · [Switchyard](README.md#switchyard)** | Work six network shifts. Configure VLANs, firewall rules and DNS, investigate outages and export packet captures for Wireshark or Python. |
| **3.0 · [The Living Cyber World](README.md#change-window)** | Run the Change Window service desk. Assign staff, handle nine tickets over three weeks, roll back failed updates and export a skills portfolio. |
| **2.9 · [Cyber Range Academy](README.md#cyber-range-academy)** | Practise Linux operations, network defence and evidence analysis in six drills and three practical assessments. Take the same data into local Python exercises. |
| **2.8 · [Security Operations Centre](README.md#security-operations-centre)** | Monitor four sites across three emergencies. Tune a detector, dispatch responders and write a handoff. |
| **2.7 · [Dead Air](README.md#dead-air-and-the-forensics-lab)** | Investigate a false ferry announcement across four linked cases. Reconstruct the timeline from 24 records. |
| **2.6 · [The Living World](CURRICULUM.md#port-meridian-and-hexcode)** | Serve 12 clients across Port Meridian through 27 dispatches and repeatable on-call shifts. Manage retainers, staffing and office costs. |
| **2.5 · [HexOS and Incident Files](CURRICULUM.md#incident-files-and-detection-workshop)** | Investigate three linked incidents, verify recovery and test detection rules against a different shift. |

The core game also includes **76 coding contracts**, **12 terminal labs** and night-shift alert triage. Client systems and incidents are simulated. Players can run the exported Python exercises locally and inspect the synthetic captures with real tools.

**3.1 verification** included 772 passing automated checks, mobile browser playthroughs, backup restoration, offline reloads and Python decoding of exported captures. Physical iPhone testing and opening the files in desktop Wireshark remain unverified.

## Next milestone

### 3.2 · Enterprise Identity

The next goal is to connect employee management, network access and the Security Operations Centre. Today, players already investigate individual sign-ins and review access grants. In 3.2, each employee would have an account whose permissions and activity follow them across assignments.

| Proposed exercise | What the player should be able to demonstrate |
| --- | --- |
| Onboard an employee | Create an account, assign the permissions needed for the job and enrol the employee in multifactor authentication. |
| Change roles | Remove obsolete permissions, grant the new role and test both permitted and restricted actions. |
| Investigate a sign-in | Compare sign-in history, device records and the employee’s account of events before deciding how to respond. |
| Offboard a contractor | Disable access, revoke active sessions and verify that the former contractor can no longer open protected records. |

## Proposed milestones after 3.2

The order and scope may change. No release dates are set.

| Milestone | Proposed player experience |
| --- | --- |
| **3.3 · Server Administration** | Manage Windows and Linux services, repair permissions and use system logs to verify recovery. |
| **3.4 · Cloud Security** | Review storage access, identity policies and audit logs in a simulated cloud environment. |
| **3.5 · Threat Intelligence** | Compare a threat report with local evidence and explain whether the findings warrant action. |
| **3.6 · Web Application Security** | Review code, repair authentication and access checks, and write regression tests. |
| **3.7 · Digital Forensics II** | Preserve evidence, examine filesystem records and reconstruct events across multiple devices. |
| **3.8 · Cyber Crisis** | Manage a multi-day emergency, prioritise critical services and keep customers informed during recovery. |
| **3.9 · Career Mode** | Recruit staff, specialise, earn promotions and complete advanced practical assessments. |
| **4.0 · The Open Cyber World** | Run a persistent organisation in a sandbox where staffing, network and security decisions shape future incidents. |

## How the systems could connect in 4.0

A dispatcher transfers to another team before a storm. Weeks later, the SOC flags access to a crew manifest under their old role. The player checks the transfer record, compares sign-ins with network logs and discovers which permission survived the move. To close the incident, they must remove the obsolete access, verify that the employee can still do their new job and keep the ferry terminal running.
