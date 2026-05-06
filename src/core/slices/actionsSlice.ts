import { createSlice } from '@reduxjs/toolkit';
import { type Action } from '../models/Action';
import { createAction } from '../usecases/createAction';
import { updateAction } from '../usecases/updateAction';
import { attachActionToProject } from '../usecases/attachActionToProject';
import { archiveAction } from '../usecases/archiveAction';
import { scheduleAction } from '../usecases/scheduleAction';
import { removeProject } from '../usecases/removeProject';

type ActionsState = { items: Action[]; archivedIds: Record<string, true>; error: string | null };
const initialState: ActionsState = { items: [], archivedIds: {}, error: null };

const actionsSlice = createSlice({
  name: 'actions',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(createAction.fulfilled, (state, { payload }) => {
        state.error = null;
        state.items.unshift(payload);
      })
      .addCase(createAction.rejected, (state, { error }) => {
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
      .addCase(attachActionToProject.fulfilled, (state, { payload }) => {
        state.error = null;
        const index = state.items.findIndex(a => a.id === payload.id);
        if (index !== -1) state.items[index] = payload;
      })
      .addCase(attachActionToProject.rejected, (state, { error }) => {
        state.error = error.message ?? 'Unknown error';
      })
      .addCase(scheduleAction.fulfilled, (state, { payload }) => {
        state.error = null;
        const index = state.items.findIndex(a => a.id === payload.id);
        if (index !== -1) state.items[index] = payload;
      })
      .addCase(scheduleAction.rejected, (state, { error }) => {
        state.error = error.message ?? 'Unknown error';
      })
      .addCase(archiveAction.fulfilled, (state, { payload }) => {
        state.error = null;
        state.archivedIds[payload] = true;
      })
      .addCase(archiveAction.rejected, (state, { error }) => {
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
export const selectRunningActions = (state: { actions: ActionsState }) =>
  state.actions.items.filter(a => !state.actions.archivedIds[a.id]);
