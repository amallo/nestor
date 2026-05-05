import { createAsyncThunk } from '@reduxjs/toolkit';
import type { Action } from '../models/Action';
import type { Deps, RootState } from '../../store/createStore';
import { selectAllActions } from '../slices/actionsSlice';
import { selectAllProjects } from '../slices/projectsSlice';

type RemoveProjectResult = { projectId: string; orphanedActions: Action[] };

export const removeProject = createAsyncThunk<RemoveProjectResult, { id: string }, { extra: Deps; state: RootState }>(
  'projects/remove',
  async ({ id }, { extra, getState }) => {
    const existing = selectAllProjects(getState()).find(p => p.id === id);
    if (!existing) throw new Error('Project not found');
    const children = selectAllActions(getState()).filter(a => a.projectId === id);
    const orphanedActions = children.map(a => ({ ...a, projectId: undefined }));
    for (const action of orphanedActions) {
      await extra.actionGateway.save(action);
    }
    await extra.projectGateway.delete(id);
    return { projectId: id, orphanedActions };
  },
);
