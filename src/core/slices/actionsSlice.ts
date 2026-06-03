import { createSlice } from '@reduxjs/toolkit';
import { type Action } from '../models/Action';
import { createInboxAction } from '../usecases/createInboxAction';
import { createPlannedAction } from '../usecases/createPlannedAction';
import { updateAction } from '../usecases/updateAction';
import { archiveAction } from '../usecases/archiveAction';
import { planAction } from '../usecases/planAction';
import { detachActionFromProject } from '../usecases/detachActionFromProject';
import { removeProject } from '../usecases/removeProject';
import { completeAction } from '../usecases/completeAction';

type ActionsState = { items: Action[]; archivedIds: Record<string, true>; plannedIds: Record<string, true>; completedIds: Record<string, true>; error: string | null };
const initialState: ActionsState = { items: [], archivedIds: {}, plannedIds: {}, completedIds: {}, error: null };

const actionsSlice = createSlice({
  name: 'actions',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(createInboxAction.fulfilled, (state, { payload }) => {
        state.error = null;
        state.items.unshift(payload);
      })
      .addCase(createInboxAction.rejected, (state, { error }) => {
        state.error = error.message ?? 'Unknown error';
      })
      .addCase(createPlannedAction.fulfilled, (state, { payload }) => {
        state.error = null;
        state.items.unshift(payload);
      })
      .addCase(createPlannedAction.rejected, (state, { error }) => {
        state.error = error.message ?? 'Unknown error';
      })
      .addCase(updateAction.fulfilled, (state, { payload }) => {
        state.error = null;
        const index = state.items.findIndex(a => a.id === payload.id);
        if (index !== -1) state.items[index] = payload;
      })
      .addCase(updateAction.rejected, (state, { error }) => {
        state.error = error.message ?? 'Unknown error';
      })
      .addCase(planAction.fulfilled, (state, { payload }) => {
        state.error = null;
        const index = state.items.findIndex(a => a.id === payload.id);
        if (index !== -1) state.items[index] = payload;
        state.plannedIds[payload.id] = true;
      })
      .addCase(planAction.rejected, (state, { error }) => {
        state.error = error.message ?? 'Unknown error';
      })
      .addCase(archiveAction.fulfilled, (state, { payload }) => {
        state.error = null;
        state.archivedIds[payload] = true;
      })
      .addCase(archiveAction.rejected, (state, { error }) => {
        state.error = error.message ?? 'Unknown error';
      })
      .addCase(completeAction.fulfilled, (state, { payload }) => {
        state.error = null;
        state.completedIds[payload] = true;
      })
      .addCase(completeAction.rejected, (state, { error }) => {
        state.error = error.message ?? 'Unknown error';
      })
      .addCase(detachActionFromProject.fulfilled, (state, { payload }) => {
        state.error = null;
        const index = state.items.findIndex(a => a.id === payload.id);
        if (index !== -1) state.items[index] = payload;
      })
      .addCase(detachActionFromProject.rejected, (state, { error }) => {
        state.error = error.message ?? 'Unknown error';
      })
      .addCase(removeProject.fulfilled, (state, { payload }) => {
        for (const orphan of payload.orphanedActions) {
          const index = state.items.findIndex(a => a.id === orphan.id);
          if (index !== -1) state.items[index] = orphan;
        }
      });
  },
});

export const actionsReducer = actionsSlice.reducer;
export const selectAllActions = (state: { actions: ActionsState }) => state.actions.items;
export const selectArchivedIds = (state: { actions: ActionsState }) => state.actions.archivedIds;
export const selectPlannedIds = (state: { actions: ActionsState }) => state.actions.plannedIds;
export const selectCompletedIds = (state: { actions: ActionsState }) => state.actions.completedIds;
export const selectRunningActions = (state: { actions: ActionsState }) =>
  state.actions.items.filter(a =>
    !state.actions.archivedIds[a.id] &&
    !state.actions.completedIds[a.id] &&
    !a.projectId &&
    !a.dueDate
  );

export const selectActionsByProjectId =
  (projectId: string) =>
  (state: { actions: ActionsState }): Action[] =>
    state.actions.items.filter(
      a => a.projectId === projectId && !state.actions.archivedIds[a.id],
    );
