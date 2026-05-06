import { createAsyncThunk } from '@reduxjs/toolkit';
import type { Action } from '../models/Action';
import type { ActionGateway } from '../gateways/ActionGateway';
import type { RootState } from '../../store/createStore';
import { selectAllActions } from '../slices/actionsSlice';

type Deps = { actionGateway: ActionGateway };

export const scheduleAction = createAsyncThunk<
  Action,
  { id: string; dueDate?: string },
  { extra: Deps; state: RootState }
>(
  'actions/schedule',
  async ({ id, dueDate }, { extra, getState }) => {
    const existing = selectAllActions(getState()).find(a => a.id === id);
    if (!existing) throw new Error('Action not found');
    const updated: Action = { ...existing, dueDate };
    await extra.actionGateway.save(updated);
    return updated;
  },
);
