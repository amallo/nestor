# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Purpose

Nestor is a GTD (Getting Things Done) note and action management app. The GTD methodology drives the core structure: actions land in an **inbox** for capture, then get processed and organized into **projects**. The UI is in French.

## Architecture

This project follows Clean Architecture. Use `/clean-arch` for the full guide and examples.

```
src/
  app/          ← React Native screens, navigation, UI components
  core/
    models/     ← Domain model types (one file per entity)
    usecases/   ← Business logic (one file per use case)
    gateways/   ← TypeScript interfaces only (no implementation)
      infra/    ← Concrete implementations of gateway interfaces
```

**Rules (always enforced):**
- All code is written in English — UI labels and copy stay in French
- Domain model types live in `src/core/models/` — one file per entity
- A use case never calls another use case — extract shared logic to a plain helper in `src/core/`
- Gateway interfaces live in `src/core/gateways/` — no classes, no logic
- Infra implementations live in `src/core/gateways/infra/` and implement the corresponding interface
- Use cases depend only on gateway interfaces, never on infra classes
- ViewModel hooks (`useXxxViewModel.ts`) live in the same folder as the component they serve
- `src/app/` depends on `src/core/`, never the reverse
