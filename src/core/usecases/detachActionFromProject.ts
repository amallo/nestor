import { createAsyncThunk } from '@reduxjs/toolkit';
import type { Action } from '../models/Action';
import type { ActionGateway } from '../gateways/ActionGateway';
import type { RootState } from '../../store/createStore';
import { selectAllActions } from '../slices/actionsSlice';

type Deps = { actionGateway: ActionGateway };

export const detachActionFromProject = createAsyncThunk<
  Action,
  { id: string },
  { extra: Deps; state: RootState }
>(
  'actions/detachFromProject',
  async ({ id }, { extra, getState }) => {
    const existing = selectAllActions(getState()).find(a => a.id === id);
    if (!existing) throw new Error('Action not found');
    const updated: Action = { ...existing, projectId: undefined };
    await extra.actionGateway.save(updated);
    return updated;
  },
);
