import { createStore } from '../../store/createStore';
import { createProject } from '../usecases/createProject';
import { FakeIdGenerator } from '../gateways/infra/test/FakeIdGenerator';
import { FakeClockGateway } from '../gateways/infra/test/FakeClockGateway';
import { createState } from '../createState';
import { Project } from './mothers/Project';

describe('Create project', () => {
  it('adds the project to the list', async () => {
    const idGenerator = new FakeIdGenerator();
    idGenerator.willGenerate(Project.launchWebsite().id);
    const store = createStore(createState().build(), {
      idGenerator,
      clock: new FakeClockGateway(),
    });

    await store.dispatch(createProject({ title: 'Lancer le site web' }));

    expect(store.getState()).toEqual(
      createState().withProject(Project.launchWebsite()).build(),
    );
  });

  it('reports an error when the title is blank', async () => {
    const store = createStore(createState().build(), {
      idGenerator: new FakeIdGenerator(),
      clock: new FakeClockGateway(),
    });

    await store.dispatch(createProject({ title: '   ' }));

    expect(store.getState()).toEqual(createState().withProjectError('Title cannot be blank').build());
  });
});
