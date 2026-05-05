---
name: redux-arch
description: Enforces the Redux Toolkit architecture for Nestor. Use when implementing or reviewing state management: creating thunks (use cases), wiring dependencies via dependency injection, configuring stores, writing selectors, or creating ViewModel hooks. Triggers on any task involving Redux slices, thunks, createAsyncThunk, store setup, or ViewModel/selector patterns in this project.
version: 1.1.0
user-invocable: true
---

# Redux Architecture Skill

Use alongside `/clean-arch` (layer boundaries) when implementing state management. This skill covers the Redux Toolkit patterns: two-store setup, thunks as use cases with dependency injection, and ViewModel hooks.

## Two-store architecture

| Store | File | Contents |
|---|---|---|
| Core store | `src/core/store.ts` | Domain state, thunks, real dependency injection |
| UI store | `src/app/store.ts` | UI-only state (modals, transient view state) |

Both stores are mounted in parallel at the app root via two `<Provider>` wrappers.

## Folder structure

```
src/
  core/
    Dependencies.ts           ← interface Dependencies { actionGateway, projectGateway, … }
    store.ts                  ← createCoreStore(dependencies) factory + CoreState/CoreDispatch types
    gateways/
      ActionGateway.ts        ← interface ActionGateway { … }
      ProjectGateway.ts
      infra/
        AsyncStorageActionGateway.ts
        AsyncStorageProjectGateway.ts
    usecases/
      AddActionToInbox.ts     ← one createAsyncThunk per use case
      ToggleDone.ts
      MoveActionToProject.ts
    inbox/
      inboxSlice.ts           ← createSlice + extraReducers for thunk lifecycle
      inboxSelectors.ts       ← typed selectors on CoreState
    projects/
      projectsSlice.ts
      projectsSelectors.ts
  app/
    store.ts                  ← wires real dependencies → coreStore + uiStore
    hooks.ts                  ← useCoreSelector, useCoreDispatch, useAppSelector, useAppDispatch
    inbox/
      useInboxViewModel.ts    ← custom hook exposing state + actions to the screen
      InboxScreen.tsx         ← calls useInboxViewModel() only, no direct Redux import
    projects/
      useProjectsViewModel.ts
      ProjectsScreen.tsx
```

## Dependencies interface

Declared at the root of `src/core/` — the single place to extend when a new gateway is added.

```ts
// src/core/Dependencies.ts
import type { ActionGateway } from './gateways/ActionGateway';
import type { ProjectGateway } from './gateways/ProjectGateway';

export interface Dependencies {
  actionGateway: ActionGateway;
  projectGateway: ProjectGateway;
}
```

## Thunks as use cases

Each use case is a `createAsyncThunk`. Dependencies arrive via the typed `extra` field — never imported directly.

```ts
// src/core/usecases/AddActionToInbox.ts
import type { Dependencies } from '../Dependencies';

export const addActionToInbox = createAsyncThunk<
  Action,            // return type
  { title: string }, // argument
  { extra: Dependencies }
>('inbox/addAction', async ({ title }, { extra }) => {
  return extra.actionGateway.save({ id: Date.now().toString(), title, tags: [] });
});
```

**Naming:** file and thunk share the use-case name (`AddActionToInbox.ts` → `addActionToInbox`).

## Core store factory

```ts
// src/core/store.ts
import type { Dependencies } from './Dependencies';

export function createCoreStore(dependencies: Dependencies) {
  return configureStore({
    reducer: { inbox: inboxReducer, projects: projectsReducer },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ thunk: { extraArgument: dependencies } }),
  });
}

export type CoreStore = ReturnType<typeof createCoreStore>;
export type CoreState = ReturnType<CoreStore['getState']>;
export type CoreDispatch = CoreStore['dispatch'];
```

## App wiring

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

```ts
// src/app/hooks.ts
export const useCoreSelector = useSelector.withTypes<CoreState>();
export const useCoreDispatch = useDispatch.withTypes<CoreDispatch>();
export const useAppSelector = useSelector.withTypes<AppState>();
export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
```

## ViewModel hooks

One hook per feature. The screen imports only the ViewModel — never selectors or dispatch directly.

```ts
// src/app/inbox/useInboxViewModel.ts
export function useInboxViewModel() {
  const dispatch = useCoreDispatch();
  const actions = useCoreSelector(selectAllActions);
  const doneIds = useCoreSelector(selectDoneIds);
  return {
    actions,
    doneIds,
    addAction: (title: string) => dispatch(addActionToInbox({ title })),
    toggleDone: (id: string) => dispatch(toggleDone({ id })),
  };
}
```

```tsx
// src/app/inbox/InboxScreen.tsx — render only
export function InboxScreen() {
  const { actions, doneIds, addAction, toggleDone } = useInboxViewModel();
  // ...
}
```

## Step-by-step: adding a new use case

1. **Gateway interface** — add the method to `src/core/gateways/XxxGateway.ts`
2. **Dependencies** — add the new gateway to `src/core/Dependencies.ts` if it's a new interface
3. **Infra implementation** — implement in `src/core/gateways/infra/`
4. **Use case thunk** — create `src/core/usecases/MyUseCase.ts` with `createAsyncThunk<Return, Arg, { extra: Dependencies }>`
5. **Slice** — handle `fulfilled`/`rejected` in the relevant `*Slice.ts` via `extraReducers`
6. **Selectors** — add/update in `src/core/{feature}/selectors.ts`
7. **ViewModel** — expose the new action in `useXxxViewModel.ts`
8. **Screen** — consume the ViewModel; no Redux imports in the screen file

## Checklist before submitting

- [ ] Thunk typed with `{ extra: Dependencies }` — no gateway imported directly in the thunk body
- [ ] New gateways added to `src/core/Dependencies.ts`
- [ ] Use case does not call another use case (see `/clean-arch`)
- [ ] Slice handles `fulfilled` and `rejected` for every thunk it depends on
- [ ] Selectors accept `CoreState`, not slice-level state
- [ ] Screen imports only its ViewModel hook — no `useSelector`, `useDispatch`, or action creators
- [ ] No `src/core/` import in `src/app/` that bypasses the ViewModel layer
