import { createStore } from '../../store/createStore';
import { updateAction } from '../usecases/updateAction';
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

describe('Update action', () => {
  it('updates the action title', async () => {
    const store = createStore(createState().withAction(Action.callAccountant()).build(), deps());

    await store.dispatch(updateAction({ id: Action.callAccountant().id, title: 'Appeler le notaire' }));

    expect(store.getState()).toEqual(
      createState().withAction(Action.withTitle('Appeler le notaire')).build(),
    );
  });

  it('updates the due date', async () => {
    const store = createStore(createState().withAction(Action.callAccountant()).build(), deps());

    await store.dispatch(updateAction({ id: Action.callAccountant().id, title: 'Appeler le comptable', dueDate: '2026-06-01T00:00:00.000Z' }));

    expect(store.getState()).toEqual(
      createState().withAction(Action.withDueDate('2026-06-01T00:00:00.000Z')).build(),
    );
  });

  it('reports an error when the title is blank', async () => {
    const store = createStore(createState().withAction(Action.callAccountant()).build(), deps());

    await store.dispatch(updateAction({ id: Action.callAccountant().id, title: '   ' }));

    expect(store.getState()).toEqual(
      createState().withAction(Action.callAccountant()).withError('Title cannot be blank').build(),
    );
  });

  it('confirms the action', async () => {
    const store = createStore(createState().withAction(Action.callAccountant()).build(), deps());

    await store.dispatch(updateAction({ id: Action.callAccountant().id, title: Action.callAccountant().title, status: 'confirmed' }));

    expect(store.getState()).toEqual(
      createState().withAction(Action.confirmed()).build(),
    );
  });

  it('reports an error when the action is not found', async () => {
    const store = createStore(createState().build(), deps());

    await store.dispatch(updateAction({ id: 'unknown-id', title: 'Nouveau titre' }));

    expect(store.getState()).toEqual(
      createState().withError('Action not found').build(),
    );
  });
});
