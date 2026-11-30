---
status: Proposed
date: 2026-11-30
deciders: KelyanIndustries
---

# User accounts and privacy

## Context and Problem Statement

Exclusions, saved journeys and reports are personal. Put together they show
where someone lives, works and when they travel. Spook falls under the GDPR.
Should users need an account, and where is their data kept?

## Considered Options

* Works without an account, account optional
* Account required
* No accounts at all

## Decision Outcome (proposed)

Spook works without an account, and an account is optional.

* Without an account, exclusions and saved journeys are stored on the device.
  They are sent along with each search and not kept on the server.
* An optional account could come later, to sync between devices. If we add
  one, it uses email links or passkeys, so no passwords are stored.
* No third-party analytics or tracking.
* Server logs don't keep full origin and destination coordinates.
* A privacy policy in FR, NL and EN is published before v1.

Open questions:

* Do reports require an account? It would help against abuse (ADR-0010) but
  adds friction.
* iOS can clear the storage of PWAs. Is local storage reliable enough there,
  or should we offer an export/import of exclusions?

### Consequences

* Good, because there's nothing to leak for users without an account.
* Good, because the main feature works without signing up.
* Bad, because users without an account lose their exclusions if they clear
  their browser data.

### Confirmation

Accepted before M4, when reports are designed.

## More Information

* GDPR: <https://gdpr-info.eu/>
* Related: ADR-0007, ADR-0010.
