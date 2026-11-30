---
status: Accepted
date: 2026-11-30
deciders: KelyanIndustries
---

# Licence: AGPL-3.0, trademark policy and CLA

## Context and Problem Statement

Spook accepts contributions from the start. At the same time the maintainer
wants to stay the only operator of the official Spook service, and doesn't want
someone to take the code, improve it privately and run a closed competing
service.

No OSI-approved open source licence can prevent others from running the code.
Who is allowed to call their service "Spook" is a trademark question, not a
copyright one. So the setup has to combine several tools.

## Decision Drivers

* Real open source, so that people are willing to contribute.
* Spook is a network service: closed SaaS forks should not be possible.
* The "Spook" name should identify one official service.
* Keep the option to change the licence or sell a commercial licence later.
* Community data (reports) should stay open too.

## Considered Options

* MIT or Apache-2.0
* MPL-2.0
* AGPL-3.0 with a trademark policy and a CLA
* Source-available licences (Functional Source License, Business Source License)
* PolyForm Noncommercial

## Decision Outcome

Chosen option: AGPL-3.0 with a trademark policy and a CLA, and ODbL 1.0 for
community data.

| What | How | Effect |
|---|---|---|
| Code | [AGPL-3.0](../../LICENSE) | Anyone running a modified version as a network service has to publish its source. |
| Name and logo | [TRADEMARK.md](../../TRADEMARK.md) | Only the official instance can be called Spook. Forks have to rebrand. |
| Contributions | CLA, handled by CLA Assistant | Contributors keep their copyright and give the project a broad licence, including the right to relicense. |
| Community data | ODbL 1.0 | Reports and scores can be reused with attribution, under the same licence. |

### Consequences

* Good, because Spook remains OSI open source.
* Good, because improvements made by people hosting their own version have to
  be published.
* Good, because the CLA allows dual licensing later, for example if an
  operator wants to integrate Spook without publishing its changes.
* Bad, because some companies avoid the AGPL. They are not the target here.
* Bad, because some developers don't like CLAs. To reduce that, the CLA will be
  short and will state that contributions will always remain available under
  an OSI-approved licence.
* Bad, because an unregistered trademark is weak legally. A Benelux trademark
  (BOIP) can be filed later if the project takes off.

### Confirmation

* `LICENSE` contains the unmodified AGPL-3.0 text.
* CLA Assistant is enabled before the first external pull request.
* Packages declare `AGPL-3.0-or-later` once code exists.

## Pros and Cons of the Options

### MIT or Apache-2.0

* Good, because it's the easiest to adopt.
* Bad, because anyone can build a closed service on top of it.

### MPL-2.0

* Good, because modified files stay open.
* Bad, because it has no network clause: a hosted modified version doesn't
  have to publish anything.

### FSL or BSL

* Good, because they forbid competing services, and FSL turns into
  Apache/MIT after two years.
* Bad, because they are not open source, which puts off contributors. Spook
  depends on contributions (reports, translations).

### PolyForm Noncommercial

* Good, because it blocks commercial reuse.
* Bad, because a free non-commercial clone is still allowed, and it's not open
  source either.

## More Information

* AGPL-3.0: <https://www.gnu.org/licenses/agpl-3.0.html>
* ODbL: <https://opendatacommons.org/licenses/odbl/1-0/>
* CLA Assistant: <https://cla-assistant.io/>
* This is not legal advice. The CLA text should be reviewed by an IP lawyer
  before external contributions are accepted.
* Follow-up: write `CLA.md`, check that "Spook" is available (BOIP register,
  domain, app stores).
