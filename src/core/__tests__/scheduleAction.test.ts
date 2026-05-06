import { createStore } from '../../store/createStore';
import { scheduleAction } from '../usecases/scheduleAction';
import { FakeActionGateway } from '../gateways/infra/test/FakeActionGateway';
import { FakeProjectGateway } from '../gateways/infra/test/FakeProjectGateway';
import { FakeIdGenerator } from '../gateways/infra/test/FakeIdGenerator';
import { FakeClockGateway } from '../gateways/infra/test/FakeClockGateway';
import { createState } from '../createState';
import { Action } from './mothers/Action';

const deps = () => ({
  actionGateway: new FakeActionGateway(),
  projectGateway: new FakeProjectGateway(),
  idGenerator: new FakeIdGenerator(),
  clock: new FakeClockGateway(),
});

describe('Schedule action', () => {
  it('sets the due date on an existing action', async () => {
    const store = createStore(createState().withAction(Action.callAccountant()).build(), deps());

    await store.dispatch(scheduleAction({ id: Action.callAccountant().id, dueDate: '2026-06-01T00:00:00.000Z' }));

    expect(store.getState()).toEqual(
      createState().withAction(Action.withDueDate('2026-06-01T00:00:00.000Z')).build(),
    );
  });

  it('clears the due date when dueDate is undefined', async () => {
    const store = createStore(
      createState().withAction(Action.withDueDate('2026-06-01T00:00:00.000Z')).build(),
      deps(),
    );

    await store.dispatch(scheduleAction({ id: Action.callAccountant().id, dueDate: undefined }));

    expect(store.getState()).toEqual(
      createState().withAction(Action.callAccountant()).build(),
    );
  });

  it('reports an error when the action is not found', async () => {
    const store = createStore(createState().build(), deps());

    await store.dispatch(scheduleAction({ id: 'unknown-id', dueDate: '2026-06-01T00:00:00.000Z' }));

    expect(store.getState()).toEqual(
      createState().withError('Action not found').build(),
    );
  });
});
