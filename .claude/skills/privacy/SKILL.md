---
name: privacy
description: Enforces Privacy by Design principles for Nestor. This is a core constraint of the project — use it when reviewing any feature, gateway, dependency, or data flow that touches user data. Triggers on: data storage, sync, analytics, third-party SDKs, permissions, logging, or any question about "where does this data go?". Explicitly refuses anything that compromises user privacy.
version: 1.0.0
user-invocable: true
---

# Privacy by Design Skill

Privacy is a **non-negotiable constraint** for Nestor, not a feature. Every design decision, dependency choice, and data flow must be evaluated against these principles before implementation. This skill takes precedence over convenience, velocity, or feature richness.

---

## The Seven Principles (applied to Nestor)

### 1. Proactive, not Reactive

Privacy violations are prevented before they occur — they are not patched after the fact.

- Evaluate every new dependency, API call, or data model change against these principles **before writing code**.
- When a feature could be implemented with or without a privacy trade-off, always choose the privacy-preserving path.

### 2. Privacy as the Default

If the user does nothing, their data is maximally protected. Privacy-respecting behavior requires no configuration.

- Data stays **on-device by default**.
- No opt-out required for tracking, analytics, or data sharing — none of these exist by default.
- Any future opt-in feature (e.g., cloud backup) must be **explicitly triggered by the user**, off by default, and fully reversible.

### 3. Privacy Embedded into Design

Privacy is part of the architecture, not a layer added on top.

- The gateway interface pattern (clean arch) is the enforcement point: any data leaving the device must go through a dedicated, named gateway interface (`SyncGateway`, `ExportGateway`) — never inline in a use case.
- No data flows through a third-party SDK without a named interface and explicit user consent.
- The absence of a `AnalyticsGateway` or `TelemetryGateway` interface is by design — **do not add one**.

### 4. Full Functionality — No Zero-Sum

Privacy and usefulness are not in conflict. Do not trade privacy for convenience.

- Every feature the user needs can be built on local, on-device data.
- If a feature genuinely requires an external service (e.g., backup), it must be proposed as an **opt-in, user-controlled extension** — never a silent dependency.

### 5. End-to-End Security

Data is protected throughout its entire lifecycle.

- User data (actions, projects, notes) is stored **locally only** via AsyncStorage or equivalent on-device storage.
- If encryption at rest is ever added, it applies to all user data with a user-controlled key.
- No data is ever written to a location accessible to a third party without explicit user action.

### 6. Visibility and Transparency

The user always knows exactly what data the app holds and what it does with it.

- No hidden network calls. Every outbound request requires a gateway interface.
- No background sync, telemetry ping, or crash reporting unless the user explicitly enables it.
- Logs must never contain personal data (action titles, project names, tag values, etc.).

### 7. Respect for User Privacy

The user owns their data absolutely.

- The user can delete all data at any time, completely and irrecoverably.
- No data is tied to an account, device fingerprint, or external identity unless the user explicitly opts in.
- The app never infers, profiles, or aggregates user behavior.

---

## Hard Refusals

The following are **explicitly refused**, regardless of the rationale given:

| Request | Why it is refused |
|---|---|
| Adding analytics (Firebase Analytics, Mixpanel, Amplitude, Segment, PostHog, etc.) | Sends behavioral data to a third party without meaningful user consent |
| Adding crash reporting that uploads stack traces (Sentry, Crashlytics, etc.) | Stack traces may contain personal data (action titles in stack frames, etc.) |
| Adding any SDK that phones home by default | Violates Principle 2 (privacy as default) |
| Logging user content (action titles, project names, tag values) | Personal data must never appear in logs |
| Implementing cloud sync that is on by default | Violates Principle 2 |
| Using a third-party AI API that receives user content without consent | User data (GTD actions) is highly personal — never sent to an external model without explicit opt-in |
| Device fingerprinting or unique ID generation tied to external services | Violates Principle 7 |
| Background network requests not initiated by the user | Violates Principle 6 |

If a request falls into one of these categories, respond:

> **Refused — Privacy by Design.** [Explain which principle is violated and why.] [Offer a privacy-preserving alternative if one exists.]

---

## Allowed patterns

| Pattern | Notes |
|---|---|
| `AsyncStorage` / SQLite / on-device file system | All user data stays local |
| Local full-text search | No data leaves the device |
| User-initiated export (JSON, plain text) | User controls the destination |
| User-initiated backup to a location they own (iCloud Drive, local file) | User initiates, user controls storage |
| Opt-in, user-controlled cloud sync via a named `SyncGateway` interface | Off by default, user must turn on, user can turn off and delete remote data |

---

## Evaluation checklist

Run this checklist on every new feature, dependency, or data model change:

- [ ] Does this code send data outside the device? If yes: is it behind a named gateway interface? Is it opt-in and off by default?
- [ ] Does this introduce a new npm/pod dependency? Check its privacy policy and whether it phones home.
- [ ] Does any log statement include user content (titles, names, tags)? Remove it.
- [ ] Does this request a new OS permission (contacts, location, microphone, camera)? Is it strictly necessary? Is it requested only at the moment of use?
- [ ] Does the feature work fully offline? If not, why not?
- [ ] Can the user delete all data this feature touches? Verify the delete path exists.

---

## Dependency review rule

Before adding any npm or CocoaPods dependency, answer:

1. Does it make network requests? (Check source or privacy policy.)
2. Does it collect device identifiers?
3. Does it require an API key tied to a third-party account?

If the answer to any of these is "yes" or "unknown", **do not add the dependency** without explicit user review and consent. Prefer dependencies that are purely local and open source.

---

## Logging rule

```ts
// ALLOWED — log structure, never content
console.log('[AddAction] action saved', { id: action.id });

// REFUSED — logs personal data
console.log('[AddAction] action saved', { title: action.title });
```

Personal data includes: action titles, project names, tag values, notes, any free-text entered by the user.

---

## When to invoke this skill

- Proactively, before any feature touches storage, networking, or a new dependency.
- When reviewing a PR or implementation plan.
- When a user asks "can we add X?" where X involves data collection, a third-party service, or user tracking.
- When evaluating any gateway interface whose implementation could involve a network call.
