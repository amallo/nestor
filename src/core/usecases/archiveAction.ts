import { createAsyncThunk } from '@reduxjs/toolkit';
import { type Deps } from '../../store/createStore';
import { type RootState } from '../../store/createStore';
import { selectAllActions } from '../slices/actionsSlice';

export const archiveAction = createAsyncThunk<string, { id: string }, { extra: Deps; state: RootState }>(
  'actions/archive',
  async ({ id }, { extra, getState }) => {
    const existing = selectAllActions(getState()).find(a => a.id === id);
    if (!existing) throw new Error('Action not found');
    await extra.actionGateway.archive(id);
    return id;
  },
);
