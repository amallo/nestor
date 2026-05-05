import { createStore } from '../../store/createStore';
import { attachActionToProject } from '../usecases/attachActionToProject';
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

describe('Attach action to project', () => {
  it('attaches the project to the action', async () => {
    const store = createStore(
      createState().withAction(Action.callAccountant()).withProject(Project.launchWebsite()).build(),
      deps(),
    );

    await store.dispatch(attachActionToProject({ actionId: Action.callAccountant().id, projectId: Project.launchWebsite().id }));

    expect(store.getState()).toEqual(
      createState().withAction(Action.withProject(Project.launchWebsite().id)).withProject(Project.launchWebsite()).build(),
    );
  });

  it('reports an error when the action is not found', async () => {
    const store = createStore(
      createState().withProject(Project.launchWebsite()).build(),
      deps(),
    );

    await store.dispatch(attachActionToProject({ actionId: 'unknown-id', projectId: Project.launchWebsite().id }));

    expect(store.getState()).toEqual(
      createState().withProject(Project.launchWebsite()).withError('Action not found').build(),
    );
  });

  it('reports an error when the project is not found', async () => {
    const store = createStore(
      createState().withAction(Action.callAccountant()).build(),
      deps(),
    );

    await store.dispatch(attachActionToProject({ actionId: Action.callAccountant().id, projectId: 'unknown-id' }));

    expect(store.getState()).toEqual(
      createState().withAction(Action.callAccountant()).withError('Project not found').build(),
    );
  });
});
