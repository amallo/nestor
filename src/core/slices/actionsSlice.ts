import { createSlice } from '@reduxjs/toolkit';
import { type Action } from '../models/Action';
import { createAction } from '../usecases/createAction';
import { updateAction } from '../usecases/updateAction';
import { attachActionToProject } from '../usecases/attachActionToProject';

type ActionsState = { items: Action[]; error: string | null };
const initialState: ActionsState = { items: [], error: null };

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
;
  },
});

export const actionsReducer = actionsSlice.reducer;
export const selectAllActions = (state: { actions: ActionsState }) => state.actions.items;
