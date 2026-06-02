import { createAsyncThunk } from '@reduxjs/toolkit';
import type { Action } from '../models/Action';
import type { RootState } from '../../store/createStore';
import { selectAllActions } from '../slices/actionsSlice';

export const detachActionFromProject = createAsyncThunk<
  Action,
  { id: string },
  { state: RootState }
>(
  'actions/detachFromProject',
  async ({ id }, { getState }) => {
    const existing = selectAllActions(getState()).find(a => a.id === id);
    if (!existing) throw new Error('Action not found');
    const updated: Action = { ...existing, projectId: undefined };
    return updated;
  },
);
