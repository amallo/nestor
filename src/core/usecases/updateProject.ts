import { createAsyncThunk } from '@reduxjs/toolkit';
import type { Project, ProjectStatus } from '../models/Project';
import type { ProjectGateway } from '../gateways/ProjectGateway';
import type { RootState } from '../../store/createStore';
import { selectAllProjects } from '../slices/projectsSlice';

type Deps = { projectGateway: ProjectGateway };

export const updateProject = createAsyncThunk<
  Project,
  { id: string; title: string; status?: ProjectStatus },
  { extra: Deps; state: RootState }
>(
  'projects/update',
  async ({ id, title, status }, { extra, getState }) => {
    const trimmed = title.trim();
    if (!trimmed) throw new Error('Title cannot be blank');
    const existing = selectAllProjects(getState()).find(p => p.id === id);
    if (!existing) throw new Error('Project not found');
    const updated: Project = { ...existing, title: trimmed, status: status ?? existing.status };
    await extra.projectGateway.save(updated);
    return updated;
  },
);
