import { createSlice } from '@reduxjs/toolkit';
import type { Project } from '../models/Project';
import { createProject } from '../usecases/createProject';
import { updateProject } from '../usecases/updateProject';
import { removeProject } from '../usecases/removeProject';

type ProjectsState = { items: Project[]; error: string | null };

const projectsSlice = createSlice({
  name: 'projects',
  initialState: { items: [], error: null } as ProjectsState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(createProject.fulfilled, (state, { payload }) => {
        state.error = null;
        state.items.unshift(payload);
      })
      .addCase(createProject.rejected, (state, { error }) => {
        state.error = error.message ?? 'Unknown error';
      })
      .addCase(updateProject.fulfilled, (state, { payload }) => {
        state.error = null;
        const index = state.items.findIndex(p => p.id === payload.id);
        if (index !== -1) state.items[index] = payload;
      })
      .addCase(updateProject.rejected, (state, { error }) => {
        state.error = error.message ?? 'Unknown error';
      })
      .addCase(removeProject.fulfilled, (state, { payload }) => {
        state.error = null;
        state.items = state.items.filter(p => p.id !== payload.projectId);
      })
      .addCase(removeProject.rejected, (state, { error }) => {
        state.error = error.message ?? 'Unknown error';
      });
  },
});

export const projectsReducer = projectsSlice.reducer;
export const selectAllProjects = (state: { projects: ProjectsState }) => state.projects.items;
