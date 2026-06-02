import { createAsyncThunk } from '@reduxjs/toolkit';
import type { Project } from '../models/Project';
import type { IdGenerator } from '../gateways/IdGenerator';
import type { ClockGateway } from '../gateways/ClockGateway';

type Deps = { idGenerator: IdGenerator; clock: ClockGateway };

export const createProject = createAsyncThunk<Project, { title: string }, { extra: Deps }>(
  'projects/create',
  async ({ title }, { extra }) => {
    const trimmed = title.trim();
    if (!trimmed) throw new Error('Title cannot be blank');
    const project: Project = { id: extra.idGenerator.generate(), title: trimmed, createdAt: extra.clock.now() };
    return project;
  },
);
