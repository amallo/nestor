import { createAsyncThunk } from '@reduxjs/toolkit';
import type { Project } from '../models/Project';
import type { RootState } from '../../store/createStore';
import { selectAllProjects } from '../slices/projectsSlice';

export const updateProject = createAsyncThunk<
  Project,
  { id: string; title: string },
  { state: RootState }
>(
  'projects/update',
  async ({ id, title }, { getState }) => {
    const trimmed = title.trim();
    if (!trimmed) throw new Error('Title cannot be blank');
    const existing = selectAllProjects(getState()).find(p => p.id === id);
    if (!existing) throw new Error('Project not found');
    const updated: Project = { ...existing, title: trimmed };
    return updated;
  },
);
