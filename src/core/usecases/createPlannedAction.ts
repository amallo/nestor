import { createAsyncThunk } from '@reduxjs/toolkit';
import type { Action } from '../models/Action';
import type { ActionGateway } from '../gateways/ActionGateway';
import type { IdGenerator } from '../gateways/IdGenerator';
import type { ClockGateway } from '../gateways/ClockGateway';
import type { RootState } from '../../store/createStore';
import { selectAllProjects } from '../slices/projectsSlice';

type Deps = { actionGateway: ActionGateway; idGenerator: IdGenerator; clock: ClockGateway };
type WithProject = { title: string; projectId: string; dueDate?: string };
type WithDueDate = { title: string; dueDate: string; projectId?: string };
type Input = WithProject | WithDueDate;

export const createPlannedAction = createAsyncThunk<Action, Input, { extra: Deps; state: RootState }>(
  'actions/createPlanned',
  async (input, { extra, getState }) => {
    const trimmed = input.title.trim();
    if (!trimmed) throw new Error('Title cannot be blank');
    if (input.projectId) {
      const project = selectAllProjects(getState()).find(p => p.id === input.projectId);
      if (!project) throw new Error('Project not found');
    }
    const action: Action = {
      id: extra.idGenerator.generate(),
      title: trimmed,
      tags: [],
      createdAt: extra.clock.now(),
      ...(input.projectId ? { projectId: input.projectId } : {}),
      ...(input.dueDate ? { dueDate: input.dueDate } : {}),
    };
    await extra.actionGateway.save(action);
    return action;
  },
);
