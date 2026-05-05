import { createAsyncThunk } from '@reduxjs/toolkit';
import { type Action } from '../models/Action';
import { type ActionGateway } from '../gateways/ActionGateway';
import { type IdGenerator } from '../gateways/IdGenerator';
import { type ClockGateway } from '../gateways/ClockGateway';

type Deps = { actionGateway: ActionGateway; idGenerator: IdGenerator; clock: ClockGateway };

export const createAction = createAsyncThunk<Action, { title: string }, { extra: Deps }>(
  'actions/create',
  async ({ title }, { extra }) => {
    const trimmed = title.trim();
    if (!trimmed) throw new Error('Title cannot be blank');
    const action: Action = { id: extra.idGenerator.generate(), title: trimmed, tags: [], createdAt: extra.clock.now(), status: 'draft' };
    await extra.actionGateway.save(action);
    return action;
  },
);
