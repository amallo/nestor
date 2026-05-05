---
name: clean-arch
description: Enforces the Clean Architecture conventions for Nestor. Use when creating or reviewing features, use cases, or gateways. Triggers on any task involving folder structure, layer dependencies, gateway interfaces, infra implementations, or use case boundaries — including questions like "where does this code go?" or "how do I add a new feature?".
version: 1.0.0
user-invocable: true
---

# Clean Architecture Skill

Enforces the Clean Architecture conventions for this project. Use alongside `/redux-arch` (state management patterns) when building features end-to-end.

## Folder structure

```
src/
  app/          ← React Native screens, navigation, UI components
  core/
    usecases/   ← Business logic entry points (one file per use case)
    gateways/   ← Interfaces (TypeScript interfaces only, no implementation)
      infra/    ← Concrete implementations of gateway interfaces
```

## Layers and responsibilities

### `src/core/usecases/`
- One file per use case, named after the action (`AddActionToInbox.ts`, `MoveActionToProject.ts`)
- Accepts gateway interfaces via dependency injection (never imports infra classes)
- Contains **only** business logic — no framework code, no UI, no direct I/O
- **Never calls another use case** — shared logic lives in a plain helper in `src/core/`
- Returns plain data or throws domain errors

### `src/core/gateways/`
- TypeScript `interface` files only — no classes, no logic
- Named with a `Gateway` suffix (`ActionGateway.ts`, `ProjectGateway.ts`)
- Describe what use cases need, not how it is done

```ts
export interface ActionGateway {
  save(action: Action): Promise<void>;
  findById(id: string): Promise<Action | null>;
  listAll(): Promise<Action[]>;
}
```

### `src/core/gateways/infra/`
- Concrete classes implementing a gateway interface
- Named after the storage technology (`AsyncStorageActionGateway.ts`)
- Allowed to import React Native APIs, AsyncStorage, SQLite, network clients, etc.
- Must implement **every method** declared in the corresponding interface

```ts
export class AsyncStorageActionGateway implements ActionGateway {
  async save(action: Action): Promise<void> { … }
  async findById(id: string): Promise<Action | null> { … }
  async listAll(): Promise<Action[]> { … }
}
```

### `src/app/`
- React Native screens, navigation, and UI components
- Instantiates infra gateways and passes them into the store (see `/redux-arch`)
- Never imports from `core/gateways/infra/` in tests — use a mock implementing the interface

## Rules (always enforced)

1. **Use cases never call other use cases.** Shared logic lives in a plain helper in `src/core/`.
2. **Gateway interfaces live in `src/core/gateways/`** — no classes, no logic.
3. **Infra implementations live in `src/core/gateways/infra/`** and import nothing from `src/app/`.
4. **`src/app/` depends on `src/core/`**, never the reverse.
5. **Use cases depend only on interfaces**, never on concrete infra classes.

## Step-by-step: adding a new feature

1. Define or update the gateway interface in `src/core/gateways/`.
2. Write the use case in `src/core/usecases/` — inject the interface, implement business logic.
3. Implement (or extend) the infra class in `src/core/gateways/infra/`.
4. Wire state management in `src/core/` and expose via ViewModel hook in `src/app/` (see `/redux-arch`).

## Checklist before submitting

- [ ] Use case file is in `src/core/usecases/`
- [ ] Use case only imports gateway interfaces, not infra classes
- [ ] Use case does not call another use case
- [ ] Gateway interface is in `src/core/gateways/`
- [ ] Infra implementation is in `src/core/gateways/infra/` and implements the interface
- [ ] No `src/core/` import in `src/app/` that bypasses the interface layer
