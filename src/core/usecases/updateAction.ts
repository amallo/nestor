import { createAsyncThunk } from '@reduxjs/toolkit';
import type { Action, ActionStatus } from '../models/Action';
import type { ActionGateway } from '../gateways/ActionGateway';
import type { RootState } from '../../store/createStore';
import { selectAllActions } from '../slices/actionsSlice';

type Deps = { actionGateway: ActionGateway };

export const updateAction = createAsyncThunk<
  Action,
  { id: string; title: string; dueDate?: string; status?: ActionStatus },
  { extra: Deps; state: RootState }
>(
  'actions/update',
  async ({ id, title, dueDate, status }, { extra, getState }) => {
    const trimmed = title.trim();
    if (!trimmed) throw new Error('Title cannot be blank');
    const existing = selectAllActions(getState()).find(a => a.id === id);
    if (!existing) throw new Error('Action not found');
    const updated: Action = { ...existing, title: trimmed, dueDate, status: status ?? existing.status };
    await extra.actionGateway.save(updated);
    return updated;
  },
);
