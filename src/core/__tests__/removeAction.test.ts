import { createStore } from '../../store/createStore';
import { removeAction } from '../usecases/removeAction';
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

describe('Remove action', () => {
  it('removes the action', async () => {
    const store = createStore(createState().withAction(Action.callAccountant()).build(), deps());

    await store.dispatch(removeAction({ id: Action.callAccountant().id }));

    expect(store.getState()).toEqual(createState().build());
  });

  it('reports an error when the action is not found', async () => {
    const store = createStore(createState().build(), deps());

    await store.dispatch(removeAction({ id: 'unknown-id' }));

    expect(store.getState()).toEqual(createState().withError('Action not found').build());
  });
});
