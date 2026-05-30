import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { actionsReducer } from '../core/slices/actionsSlice';
import { projectsReducer } from '../core/slices/projectsSlice';
import { type ActionGateway } from '../core/gateways/ActionGateway';
import { type ProjectGateway } from '../core/gateways/ProjectGateway';
import { type IdGenerator } from '../core/gateways/IdGenerator';
import { type ClockGateway } from '../core/gateways/ClockGateway';

export type Deps = { actionGateway: ActionGateway; projectGateway: ProjectGateway; idGenerator: IdGenerator; clock: ClockGateway };

const rootReducer = combineReducers({ actions: actionsReducer, projects: projectsReducer });
export type RootState = ReturnType<typeof rootReducer>;

export function createStore(preloadedState: Partial<RootState> = {}, deps: Deps) {
  return configureStore({
    reducer: rootReducer,
    preloadedState,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ thunk: { extraArgument: deps } }),
  });
}

export type AppStore = ReturnType<typeof createStore>;
export type AppDispatch = AppStore['dispatch'];
