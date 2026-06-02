import { createStore } from '../../store/createStore';
import { detachActionFromProject } from '../usecases/detachActionFromProject';
import { FakeIdGenerator } from '../gateways/infra/test/FakeIdGenerator';
import { FakeClockGateway } from '../gateways/infra/test/FakeClockGateway';
import { createState } from '../createState';
import { Action } from './mothers/Action';
import { Project } from './mothers/Project';

const deps = () => ({
  idGenerator: new FakeIdGenerator(),
  clock: new FakeClockGateway(),
});

describe('Remove action from project', () => {
  it('makes an action no longer part of a project', async () => {
    const store = createStore(
      createState()
        .withAction(Action.withProject(Project.launchWebsite().id))
        .withProject(Project.launchWebsite())
        .build(),
      deps(),
    );

    await store.dispatch(detachActionFromProject({ id: Action.callAccountant().id }));

    expect(store.getState()).toEqual(
      createState()
        .withAction(Action.callAccountant())
        .withProject(Project.launchWebsite())
        .build(),
    );
  });

  it('fails when the action does not exist', async () => {
    const store = createStore(createState().build(), deps());

    await store.dispatch(detachActionFromProject({ id: 'unknown-id' }));

    expect(store.getState()).toEqual(
      createState().withError('Action not found').build(),
    );
  });
});
