import { createAsyncThunk } from '@reduxjs/toolkit';
import { type RootState } from '../../store/createStore';
import { selectAllActions } from '../slices/actionsSlice';

export const completeAction = createAsyncThunk<string, { id: string }, { state: RootState }>(
  'actions/complete',
  async ({ id }, { getState }) => {
    const existing = selectAllActions(getState()).find(a => a.id === id);
    if (!existing) throw new Error('Action not found');
    return id;
  },
);
