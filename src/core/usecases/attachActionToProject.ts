import { createAsyncThunk } from '@reduxjs/toolkit';
import type { Action } from '../models/Action';
import type { ActionGateway } from '../gateways/ActionGateway';
import type { RootState } from '../../store/createStore';
import { selectAllActions } from '../slices/actionsSlice';
import { selectAllProjects } from '../slices/projectsSlice';

type Deps = { actionGateway: ActionGateway };

export const attachActionToProject = createAsyncThunk<
  Action,
  { actionId: string; projectId: string },
  { extra: Deps; state: RootState }
>(
  'actions/attachToProject',
  async ({ actionId, projectId }, { extra, getState }) => {
    const action = selectAllActions(getState()).find(a => a.id === actionId);
    if (!action) throw new Error('Action not found');
    const project = selectAllProjects(getState()).find(p => p.id === projectId);
    if (!project) throw new Error('Project not found');
    const updated: Action = { ...action, projectId };
    await extra.actionGateway.save(updated);
    return updated;
  },
);
