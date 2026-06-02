import { createAsyncThunk } from '@reduxjs/toolkit';
import type { Action } from '../models/Action';
import type { RootState } from '../../store/createStore';
import { selectAllActions } from '../slices/actionsSlice';
import { selectAllProjects } from '../slices/projectsSlice';

type RemoveProjectResult = { projectId: string; orphanedActions: Action[] };

export const removeProject = createAsyncThunk<RemoveProjectResult, { id: string }, { state: RootState }>(
  'projects/remove',
  async ({ id }, { getState }) => {
    const existing = selectAllProjects(getState()).find(p => p.id === id);
    if (!existing) throw new Error('Project not found');
    const children = selectAllActions(getState()).filter(a => a.projectId === id);
    const orphanedActions = children.map(a => ({ ...a, projectId: undefined }));
    return { projectId: id, orphanedActions };
  },
);
