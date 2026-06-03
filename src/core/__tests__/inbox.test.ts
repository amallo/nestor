import { createStore } from '../../store/createStore';
import { selectRunningActions } from '../slices/actionsSlice';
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

describe('Inbox', () => {
  it('shows actions that have no project and no due date', () => {
    const state = createState().withAction(Action.callAccountant()).build();
    expect(selectRunningActions(state)).toEqual([Action.callAccountant()]);
  });

  it('hides an action once it is assigned to a project', () => {
    const state = createState()
      .withAction(Action.withProject(Project.launchWebsite().id))
      .build();
    expect(selectRunningActions(state)).toEqual([]);
  });

  it('hides an action once it is completed', () => {
    const state = createState()
      .withAction(Action.callAccountant())
      .withCompletedAction(Action.callAccountant().id)
      .build();
    expect(selectRunningActions(state)).toEqual([]);
  });

  it('hides an action once it has a due date', () => {
    const state = createState()
      .withAction(Action.withDueDate('2026-06-01T00:00:00.000Z'))
      .build();
    expect(selectRunningActions(state)).toEqual([]);
  });

  it('shows an action back once it is removed from its project', async () => {
    const store = createStore(
      createState()
        .withAction(Action.withProject(Project.launchWebsite().id))
        .withProject(Project.launchWebsite())
        .build(),
      deps(),
    );

    await store.dispatch(detachActionFromProject({ id: Action.callAccountant().id }));

    expect(selectRunningActions(store.getState())).toEqual([Action.callAccountant()]);
  });
});
