import { createStore } from '../../store/createStore';
import { planAction } from '../usecases/planAction';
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

describe('Plan action', () => {
  it('sets the due date on an existing action', async () => {
    const store = createStore(createState().withAction(Action.callAccountant()).build(), deps());

    await store.dispatch(planAction({ id: Action.callAccountant().id, dueDate: '2026-06-01T00:00:00.000Z' }));

    expect(store.getState()).toEqual(
      createState().withAction(Action.withDueDate('2026-06-01T00:00:00.000Z')).withPlannedAction(Action.callAccountant().id).build(),
    );
  });

  it('keeps the project assignment when scheduling a date', async () => {
    const store = createStore(
      createState()
        .withAction({ ...Action.callAccountant(), projectId: Project.launchWebsite().id })
        .withProject(Project.launchWebsite())
        .build(),
      deps(),
    );

    await store.dispatch(planAction({ id: Action.callAccountant().id, dueDate: '2026-06-01T00:00:00.000Z' }));

    expect(store.getState()).toEqual(
      createState()
        .withAction({ ...Action.withDueDate('2026-06-01T00:00:00.000Z'), projectId: Project.launchWebsite().id })
        .withProject(Project.launchWebsite())
        .withPlannedAction(Action.callAccountant().id)
        .build(),
    );
  });

  it('keeps the scheduled date when assigning a project', async () => {
    const store = createStore(
      createState()
        .withAction(Action.withDueDate('2026-06-01T00:00:00.000Z'))
        .withProject(Project.launchWebsite())
        .build(),
      deps(),
    );

    await store.dispatch(planAction({ id: Action.callAccountant().id, projectId: Project.launchWebsite().id }));

    expect(store.getState()).toEqual(
      createState()
        .withAction({ ...Action.withDueDate('2026-06-01T00:00:00.000Z'), projectId: Project.launchWebsite().id })
        .withProject(Project.launchWebsite())
        .withPlannedAction(Action.callAccountant().id)
        .build(),
    );
  });

  it('reports an error when the action is not found', async () => {
    const store = createStore(createState().build(), deps());

    await store.dispatch(planAction({ id: 'unknown-id', dueDate: '2026-06-01T00:00:00.000Z' }));

    expect(store.getState()).toEqual(
      createState().withError('Action not found').build(),
    );
  });

  it('sets the projectId on an existing action', async () => {
    const store = createStore(
      createState().withAction(Action.callAccountant()).withProject(Project.launchWebsite()).build(),
      deps(),
    );

    await store.dispatch(planAction({ id: Action.callAccountant().id, projectId: Project.launchWebsite().id }));

    expect(store.getState()).toEqual(
      createState()
        .withAction(Action.withProject(Project.launchWebsite().id))
        .withProject(Project.launchWebsite())
        .withPlannedAction(Action.callAccountant().id)
        .build(),
    );
  });

  it('reports an error when the project is not found', async () => {
    const store = createStore(createState().withAction(Action.callAccountant()).build(), deps());

    await store.dispatch(planAction({ id: Action.callAccountant().id, projectId: 'unknown-project' }));

    expect(store.getState()).toEqual(
      createState().withAction(Action.callAccountant()).withError('Project not found').build(),
    );
  });
});
