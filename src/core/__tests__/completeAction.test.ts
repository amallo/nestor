import { createStore } from '../../store/createStore';
import { completeAction } from '../usecases/completeAction';
import { FakeIdGenerator } from '../gateways/infra/test/FakeIdGenerator';
import { FakeClockGateway } from '../gateways/infra/test/FakeClockGateway';
import { createState } from '../createState';
import { Action } from './mothers/Action';

const deps = () => ({
  idGenerator: new FakeIdGenerator(),
  clock: new FakeClockGateway(),
});

describe('Complete action', () => {
  it('completes the action', async () => {
    const store = createStore(createState().withAction(Action.callAccountant()).build(), deps());

    await store.dispatch(completeAction({ id: Action.callAccountant().id }));

    expect(store.getState()).toEqual(
      createState().withAction(Action.callAccountant()).withCompletedAction(Action.callAccountant().id).build(),
    );
  });

  it('reports an error when the action is not found', async () => {
    const store = createStore(createState().build(), deps());

    await store.dispatch(completeAction({ id: 'unknown-id' }));

    expect(store.getState()).toEqual(createState().withError('Action not found').build());
  });
});
