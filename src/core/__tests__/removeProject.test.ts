import { createStore } from '../../store/createStore';
import { removeProject } from '../usecases/removeProject';
import { FakeActionGateway } from '../gateways/infra/test/FakeActionGateway';
import { FakeProjectGateway } from '../gateways/infra/test/FakeProjectGateway';
import { FakeIdGenerator } from '../gateways/infra/test/FakeIdGenerator';
import { FakeClockGateway } from '../gateways/infra/test/FakeClockGateway';
import { createState } from '../createState';
import { Action } from './mothers/Action';
import { Project } from './mothers/Project';

const deps = () => ({
  actionGateway: new FakeActionGateway(),
  projectGateway: new FakeProjectGateway(),
  idGenerator: new FakeIdGenerator(),
  clock: new FakeClockGateway(),
});

describe('Remove project', () => {
  it('removes the project', async () => {
    const store = createStore(createState().withProject(Project.launchWebsite()).build(), deps());

    await store.dispatch(removeProject({ id: Project.launchWebsite().id }));

    expect(store.getState()).toEqual(createState().build());
  });

  it('returns child actions to inbox', async () => {
    const store = createStore(
      createState()
        .withProject(Project.launchWebsite())
        .withAction(Action.withProject(Project.launchWebsite().id))
        .build(),
      deps(),
    );

    await store.dispatch(removeProject({ id: Project.launchWebsite().id }));

    expect(store.getState()).toEqual(createState().withAction(Action.callAccountant()).build());
  });

  it('reports an error when the project is not found', async () => {
    const store = createStore(createState().build(), deps());

    await store.dispatch(removeProject({ id: 'unknown-id' }));

    expect(store.getState()).toEqual(createState().withProjectError('Project not found').build());
  });
});
