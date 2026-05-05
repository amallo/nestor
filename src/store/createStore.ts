import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { actionsReducer } from '../core/slices/actionsSlice';
import { type ActionGateway } from '../core/gateways/ActionGateway';
import { type IdGenerator } from '../core/gateways/IdGenerator';
import { type ClockGateway } from '../core/gateways/ClockGateway';

export type Deps = { actionGateway: ActionGateway; idGenerator: IdGenerator; clock: ClockGateway };

const rootReducer = combineReducers({ actions: actionsReducer });
export type RootState = ReturnType<typeof rootReducer>;

export function createStore(preloadedState: Partial<RootState> = {}, deps: Deps) {
  return configureStore({
    reducer: rootReducer,
    preloadedState,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ thunk: { extraArgument: deps } }),
  });
}
