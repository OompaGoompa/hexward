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
