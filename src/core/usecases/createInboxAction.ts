import { createAsyncThunk } from '@reduxjs/toolkit';
import { type Action } from '../models/Action';
import { type IdGenerator } from '../gateways/IdGenerator';
import { type ClockGateway } from '../gateways/ClockGateway';

type Deps = { idGenerator: IdGenerator; clock: ClockGateway };

export const createInboxAction = createAsyncThunk<Action, { title: string }, { extra: Deps }>(
  'actions/createInbox',
  async ({ title }, { extra }) => {
    const trimmed = title.trim();
    if (!trimmed) throw new Error('Title cannot be blank');
    const action: Action = { id: extra.idGenerator.generate(), title: trimmed, tags: [], createdAt: extra.clock.now() };
    return action;
  },
);
