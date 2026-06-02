import { createAsyncThunk } from '@reduxjs/toolkit';
import type { Action } from '../models/Action';
import type { ActionGateway } from '../gateways/ActionGateway';
import type { RootState } from '../../store/createStore';
import { selectAllActions } from '../slices/actionsSlice';
import { selectAllProjects } from '../slices/projectsSlice';

type Deps = { actionGateway: ActionGateway };

export const planAction = createAsyncThunk<
  Action,
  { id: string; dueDate?: string; projectId?: string },
  { extra: Deps; state: RootState }
>(
  'actions/plan',
  async ({ id, dueDate, projectId }, { extra, getState }) => {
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
    await extra.actionGateway.save(updated);
    return updated;
  },
);
