---
name: feature-workflow
description: The primary workflow for implementing any new feature in Nestor. Use this skill whenever the user says they want to add a feature, implement a use case, build something new, or start any piece of functionality. This skill takes precedence over ad-hoc implementation — always start here. It drives a TDD loop grounded in business specifications, assuming clean-arch and redux-arch conventions are already in place.
version: 1.1.0
user-invocable: true
---

# Feature Workflow Skill

This is the master workflow for every new feature. It drives a TDD loop where tests are written first, read like functional specifications, and live exclusively in `src/core`.

**Prerequisites:** `/clean-arch` and `/redux-arch` conventions are assumed to be in place.

---

## Step 1 — Clarify the feature

Ask the user:
> "What is the feature you want to implement? Describe it in business terms (what the user can do, not how the code works)."

Wait for the answer. Do not start writing code yet.

---

## Step 2 — Identify the first test

Ask the user:
> "What is the first unit test to write? Describe the scenario in plain language: given [context], when [action], then [expected outcome]."

If the user is unsure, suggest the simplest happy-path scenario for the use case.

Do not write code until the user has described at least one test scenario.

---

## Step 3 — Write the test (Red)

Write the test file before writing any implementation. Tests live **exclusively in `src/core`**.

### Test location

```
src/core/{feature}/__tests__/MyUseCase.test.ts
```

### Test structure — reads like a specification

Tests must express business intent, not implementation details. A non-technical reader should be able to understand what the system does by reading the test descriptions.

Use `createState()` + Object Mothers to set up context (see Steps 5 and 6).

```ts
// src/core/projects/__tests__/AddProjectToList.test.ts

describe('Add project to list', () => {
  it('adds a new project to an empty list', async () => {
    const store = createTestStore(createState().build(), dependencies);

    await store.dispatch(addProject(Project.painting()));

    expect(store.getState()).toEqual(
      createState().withProject(Project.painting()).build(),
    );
  });

  it('preserves existing projects when adding a new one', async () => {
    const store = createTestStore(
      createState().withProject(Project.houseCleaning()).build(),
      dependencies,
    );

    await store.dispatch(addProject(Project.painting()));

    expect(store.getState()).toEqual(
      createState()
        .withProject(Project.houseCleaning())
        .withProject(Project.painting())
        .build(),
    );
  });

  it('does not add a project with a blank name', async () => {
    const store = createTestStore(createState().build(), dependencies);

    await store.dispatch(addProject({ ...Project.painting(), name: '' }));

    expect(store.getState()).toEqual(createState().build());
  });
});
```

**Rules for test descriptions:**
- `describe` = the use case or business capability, in plain English
- `it` = a sentence completing "it [verb]…" that a product owner would write
- No implementation words in descriptions (`reducer`, `dispatch`, `selector`, `thunk`, etc.)

---

## Step 4 — Test doubles (no Jest mocks)

Dependencies (gateways) are replaced with **Fake** implementations — concrete classes that implement the gateway interface with in-memory behaviour. No `jest.fn()`, no `jest.mock()`, no `vi.spyOn()`.

### Fake location

```
src/core/gateways/infra/test/FakeActionGateway.ts
```

### Fake structure

```ts
// src/core/gateways/infra/test/FakeActionGateway.ts
import type { ActionGateway } from '../../../gateways/ActionGateway';
import type { Action } from '../../../entities/Action';

export class FakeActionGateway implements ActionGateway {
  private store: Action[] = [];

  async save(action: Action): Promise<void> {
    const index = this.store.findIndex(a => a.id === action.id);
    if (index >= 0) this.store[index] = action;
    else this.store.push(action);
  }

  async findById(id: string): Promise<Action | null> {
    return this.store.find(a => a.id === id) ?? null;
  }

  async listAll(): Promise<Action[]> {
    return [...this.store];
  }

  // Failure simulation — opt-in only
  willFailOnSave() {
    this.save = async () => { throw new Error('Save failed'); };
  }
}
```

**Rules for fakes:**
- One fake per gateway interface, named `Fake{InterfaceName}`
- Implement every method of the interface — no partial mocking
- Never throw by default — throw only when explicitly configured (`willFailOnSave()`, etc.)
- The core must be agnostic of non-deterministic choices (random values, current time, etc.) — route these through injectable gateway interfaces so tests can control their output. Example: `IdGenerator`, `Clock`.

---

## Step 5 — Object Mothers

An Object Mother is a namespace of named factory methods for a domain entity. It replaces JSON literals with expressive, domain-language names.

### Location

```
src/core/__tests__/mothers/Project.ts
src/core/__tests__/mothers/Action.ts
```

### Structure

```ts
// src/core/__tests__/mothers/Project.ts
import type { Project } from '../../entities/Project';

export const Project = {
  painting: (): Project => ({
    id: 'project-painting',
    name: 'Peinture salon',
    actions: [],
  }),

  houseCleaning: (): Project => ({
    id: 'project-house-cleaning',
    name: 'Ménage',
    actions: [],
  }),
};
```

```ts
// src/core/__tests__/mothers/Action.ts
import type { Action as ActionModel } from '../../entities/Action';

export const Action = {
  callAccountant: (): ActionModel => ({
    id: 'action-call-accountant',
    title: 'Appeler le comptable',
    tags: ['finance'],
  }),

  weeklyReview: (): ActionModel => ({
    id: 'action-weekly-review',
    title: 'Réserver un créneau pour la révision hebdo',
    tags: ['organisation'],
  }),
};
```

**Rules for Object Mothers:**
- Names are business-meaningful, not technical (`painting`, not `projectWithTwoActions`)
- Each factory returns a valid, self-contained entity — no required overrides
- Add a new named factory whenever a test needs a semantically distinct entity
- Do not add a generic `default()` — every factory must have a meaningful name

---

## Step 6 — createState() builder

A single fluent builder used for **both input state (Given) and expected state (Then)**. It initialises every slice with its default value so `store.getState()` can be compared directly with `createState().withXxx().build()`.

### Location

```
src/core/createState.ts
```

### Structure

```ts
// src/core/createState.ts
import type { RootState } from '../store/createStore';
import type { Action } from './models/Action';

class StateBuilder {
  private state: RootState = {
    actions: { items: [] },
    // add one entry per slice, matching each slice's initialState
  };

  withAction(action: Action): this {
    this.state.actions.items.push(action);
    return this;
  }

  build(): RootState {
    return {
      actions: { items: [...this.state.actions.items] },
    };
  }
}

export function createState(): StateBuilder {
  return new StateBuilder();
}
```

### Usage in tests

```ts
// Given — pre-existing state
const store = createStore(
  createState().withAction(Action.callAccountant()).build(),
  dependencies,
);

// Then — full-state assertion, no selectors
expect(store.getState()).toEqual(
  createState().withAction(Action.callAccountant()).build(),
);
```

**Rules for the builder:**
- Initialise every slice with its default value — `build()` always returns a complete `RootState`, never partial
- Add a `.withXxx()` method for every top-level slice
- `build()` returns a shallow copy — safe to use for both input and assertion in the same test
- Used in test files only; lives in `src/core/`
- Assertions compare `store.getState()` against `createState().withXxx().build()` — **never use selectors in assertions**

---

## Step 7 — createTestStore and createAppStore

### createTestStore (tests only)

Signature: `createTestStore(state, dependencies)` — state first, fakes second.

```ts
// src/core/createTestStore.ts
import { createCoreStore, type CoreState } from './store';
import { FakeActionGateway } from './gateways/infra/test/FakeActionGateway';
import { FakeProjectGateway } from './gateways/infra/test/FakeProjectGateway';
import type { Dependencies } from './Dependencies';

export function createTestStore(
  state: DeepPartial<CoreState>,
  dependencies: Partial<Dependencies>,
) {
  return createCoreStore(
    {
      actionGateway: new FakeActionGateway(),
      projectGateway: new FakeProjectGateway(),
      ...dependencies,
    },
    state,
  );
}
```

### createAppStore (production)

```ts
// src/app/createAppStore.ts
import { createCoreStore } from '../core/store';
import { AsyncStorageActionGateway } from '../core/gateways/infra/AsyncStorageActionGateway';
import { AsyncStorageProjectGateway } from '../core/gateways/infra/AsyncStorageProjectGateway';

export function createAppStore() {
  return createCoreStore({
    actionGateway: new AsyncStorageActionGateway(),
    projectGateway: new AsyncStorageProjectGateway(),
  });
}
```

**Rule:** `createTestStore` is imported only from test files. `createAppStore` is called once at app startup and is the only place real dependencies are instantiated.

---

## Step 8 — TDD loop (core only)

Repeat until all core scenarios are covered:

```
1. Write ONE failing test (Red)         ← business scenario, createState() + Object Mothers
2. Write the minimum code to pass it    ← use case thunk + slice extraReducers
3. Run the test — it must pass (Green)
4. Refactor if needed                   ← no new tests during refactor
5. Go back to step 1 for the next scenario
```

Do not write multiple tests at once. Do not implement beyond what the current failing test requires.

> **IMPORTANT — minimum implementation only.**
> Write exactly the code needed to make the current test pass — nothing more.
> No extra methods, no extra fields, no anticipating future tests.
> If the test doesn't require it, don't write it.

> **IMPORTANT — full-state assertions, no selectors.**
> Assert `store.getState()` directly against `createState().withXxx(Mother.fixture()).build()`.
> Never use selectors in assertions — selectors are UI concerns, not test oracles.
> Never cherry-pick fields (`[0].title`) or use `toHaveLength` alone — these hide unintended state changes.

**STOP here.** Do not touch `src/app/` yet.

---

## Step 9 — Validate core before wiring the UI

Once all tests pass, stop and show the user:
- the list of files created in `src/core/`
- the test results

Then ask:
> "Le core est prêt. On passe au ViewModel et au câblage UI ?"

Do not create any ViewModel, screen, or Redux store until the user confirms.

---

## Step 10 — ViewModel and UI wiring

Only after user confirmation:
1. Create the ViewModel hook **next to the screen it serves** (e.g. `src/screens/useInboxViewModel.ts`)
2. Wire the Redux `Provider` and store in `App.tsx` if not already present
3. Update the screen to use the ViewModel hook

---

## File checklist for a complete feature

```
src/core/
  entities/
    Project.ts                            ← domain type (if new)
  gateways/
    ProjectGateway.ts                     ← interface (if new method)
    infra/
      AsyncStorageProjectGateway.ts       ← real impl
      test/
        FakeProjectGateway.ts             ← test double
  usecases/
    AddProject.ts                         ← createAsyncThunk
  projects/
    projectsSlice.ts                      ← extraReducers for the thunk
    projectsSelectors.ts                  ← selectors used in tests + UI
    __tests__/
      AddProject.test.ts                  ← the tests
  __tests__/
    mothers/
      Project.ts                          ← Object Mother
      Action.ts
  createState.ts                          ← fluent state builder
  createTestStore.ts                      ← test store factory

src/app/
  createAppStore.ts                       ← production wiring
  projects/
    useProjectsViewModel.ts               ← exposes the new action to the UI
    ProjectsScreen.tsx                    ← consumes the ViewModel
```

## Checklist before submitting

- [ ] Tests written before implementation (TDD order respected)
- [ ] Tests describe business scenarios, not implementation details
- [ ] No `jest.fn()`, `jest.mock()`, or `jest.spyOn()` — fakes only
- [ ] Each fake implements the full gateway interface
- [ ] Context set up with `createState().withXxx(Mother.name()).build()`
- [ ] `createTestStore(state, dependencies)` used in every test
- [ ] `createAppStore` is the only place real dependencies are instantiated
- [ ] All tests pass before moving to the ViewModel / UI layer
