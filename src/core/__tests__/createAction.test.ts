import { createStore } from '../../store/createStore';
import { createAction } from '../usecases/createAction';
import { FakeActionGateway } from '../gateways/infra/test/FakeActionGateway';
import { FakeProjectGateway } from '../gateways/infra/test/FakeProjectGateway';
import { FakeIdGenerator } from '../gateways/infra/test/FakeIdGenerator';
import { FakeClockGateway } from '../gateways/infra/test/FakeClockGateway';
import { createState } from '../createState';
import { Action } from './mothers/Action';

describe('Create action', () => {
  it('adds the action to the inbox', async () => {
    const idGenerator = new FakeIdGenerator();
    idGenerator.willGenerate(Action.callAccountant().id);
    const store = createStore(createState().build(), {
      actionGateway: new FakeActionGateway(),
      projectGateway: new FakeProjectGateway(),
      idGenerator,
      clock: new FakeClockGateway(),
    });

    await store.dispatch(createAction({ title: 'Appeler le comptable' }));

    expect(store.getState()).toEqual(
      createState().withAction(Action.callAccountant()).build(),
    );
  });

  it('reports an error when the title is blank', async () => {
    const store = createStore(createState().build(), {
      actionGateway: new FakeActionGateway(),
      projectGateway: new FakeProjectGateway(),
      idGenerator: new FakeIdGenerator(),
      clock: new FakeClockGateway(),
    });

    await store.dispatch(createAction({ title: '   ' }));

    expect(store.getState()).toEqual(createState().withError('Title cannot be blank').build());
  });
});
