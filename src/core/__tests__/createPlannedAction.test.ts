import { createStore } from '../../store/createStore';
import { createPlannedAction } from '../usecases/createPlannedAction';
import { FakeActionGateway } from '../gateways/infra/test/FakeActionGateway';
import { FakeProjectGateway } from '../gateways/infra/test/FakeProjectGateway';
import { FakeIdGenerator } from '../gateways/infra/test/FakeIdGenerator';
import { FakeClockGateway } from '../gateways/infra/test/FakeClockGateway';
import { createState } from '../createState';
import { Action } from './mothers/Action';
import { Project } from './mothers/Project';

describe('Create planned action', () => {
  it('creates an action with a project', async () => {
    const idGenerator = new FakeIdGenerator();
    idGenerator.willGenerate(Action.callAccountant().id);
    const store = createStore(createState().withProject(Project.launchWebsite()).build(), {
      actionGateway: new FakeActionGateway(),
      projectGateway: new FakeProjectGateway(),
      idGenerator,
      clock: new FakeClockGateway(),
    });

    await store.dispatch(createPlannedAction({ title: 'Appeler le comptable', projectId: Project.launchWebsite().id }));

    expect(store.getState()).toEqual(
      createState().withProject(Project.launchWebsite()).withAction(Action.withProject(Project.launchWebsite().id)).build(),
    );
  });

  it('creates an action with a due date', async () => {
    const idGenerator = new FakeIdGenerator();
    idGenerator.willGenerate(Action.callAccountant().id);
    const store = createStore(createState().build(), {
      actionGateway: new FakeActionGateway(),
      projectGateway: new FakeProjectGateway(),
      idGenerator,
      clock: new FakeClockGateway(),
    });

    await store.dispatch(createPlannedAction({ title: 'Appeler le comptable', dueDate: '2026-06-01' }));

    expect(store.getState()).toEqual(
      createState().withAction(Action.withDueDate('2026-06-01')).build(),
    );
  });

  it('creates an action with both a project and a due date', async () => {
    const idGenerator = new FakeIdGenerator();
    idGenerator.willGenerate(Action.callAccountant().id);
    const store = createStore(createState().withProject(Project.launchWebsite()).build(), {
      actionGateway: new FakeActionGateway(),
      projectGateway: new FakeProjectGateway(),
      idGenerator,
      clock: new FakeClockGateway(),
    });

    await store.dispatch(createPlannedAction({ title: 'Appeler le comptable', projectId: Project.launchWebsite().id, dueDate: '2026-06-01' }));

    expect(store.getState()).toEqual(
      createState()
        .withProject(Project.launchWebsite())
        .withAction({ ...Action.callAccountant(), projectId: Project.launchWebsite().id, dueDate: '2026-06-01' })
        .build(),
    );
  });

  it('reports an error when the title is blank', async () => {
    const store = createStore(createState().build(), {
      actionGateway: new FakeActionGateway(),
      projectGateway: new FakeProjectGateway(),
      idGenerator: new FakeIdGenerator(),
      clock: new FakeClockGateway(),
    });

    await store.dispatch(createPlannedAction({ title: '   ', dueDate: '2026-06-01' }));

    expect(store.getState()).toEqual(createState().withError('Title cannot be blank').build());
  });

  it('reports an error when the project does not exist', async () => {
    const store = createStore(createState().build(), {
      actionGateway: new FakeActionGateway(),
      projectGateway: new FakeProjectGateway(),
      idGenerator: new FakeIdGenerator(),
      clock: new FakeClockGateway(),
    });

    await store.dispatch(createPlannedAction({ title: 'Appeler le comptable', projectId: 'unknown-project' }));

    expect(store.getState()).toEqual(createState().withError('Project not found').build());
  });
});
