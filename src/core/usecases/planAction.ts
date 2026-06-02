import { createAsyncThunk } from '@reduxjs/toolkit';
import type { Action } from '../models/Action';
import type { RootState } from '../../store/createStore';
import { selectAllActions } from '../slices/actionsSlice';
import { selectAllProjects } from '../slices/projectsSlice';

export const planAction = createAsyncThunk<
  Action,
  { id: string; dueDate?: string; projectId?: string },
  { state: RootState }
>(
  'actions/plan',
  async ({ id, dueDate, projectId }, { getState }) => {
    const state = getState();
    const existing = selectAllActions(state).find(a => a.id === id);
    if (!existing) throw new Error('Action not found');
    if (projectId) {
      const project = selectAllProjects(state).find(p => p.id === projectId);
      if (!project) throw new Error('Project not found');
    }
    const updated: Action = {
      ...existing,
      ...(dueDate !== undefined && { dueDate }),
      ...(projectId !== undefined && { projectId }),
    };
    return updated;
  },
);
