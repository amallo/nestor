import { createStore } from '../../store/createStore';
import { updateProject } from '../usecases/updateProject';
import { FakeActionGateway } from '../gateways/infra/test/FakeActionGateway';
import { FakeProjectGateway } from '../gateways/infra/test/FakeProjectGateway';
import { FakeIdGenerator } from '../gateways/infra/test/FakeIdGenerator';
import { FakeClockGateway } from '../gateways/infra/test/FakeClockGateway';
import { createState } from '../createState';
import { Project } from './mothers/Project';

const deps = () => ({
  actionGateway: new FakeActionGateway(),
  projectGateway: new FakeProjectGateway(),
  idGenerator: new FakeIdGenerator(),
  clock: new FakeClockGateway(),
});

describe('Update project', () => {
  it('updates the project title', async () => {
    const store = createStore(createState().withProject(Project.launchWebsite()).build(), deps());

    await store.dispatch(updateProject({ id: Project.launchWebsite().id, title: 'Lancer la newsletter' }));

    expect(store.getState()).toEqual(
      createState().withProject(Project.withTitle('Lancer la newsletter')).build(),
    );
  });

  it('confirms the project', async () => {
    const store = createStore(createState().withProject(Project.launchWebsite()).build(), deps());

    await store.dispatch(updateProject({ id: Project.launchWebsite().id, title: Project.launchWebsite().title, status: 'confirmed' }));

    expect(store.getState()).toEqual(
      createState().withProject(Project.confirmed()).build(),
    );
  });

  it('reports an error when the title is blank', async () => {
    const store = createStore(createState().withProject(Project.launchWebsite()).build(), deps());

    await store.dispatch(updateProject({ id: Project.launchWebsite().id, title: '   ' }));

    expect(store.getState()).toEqual(
      createState().withProject(Project.launchWebsite()).withProjectError('Title cannot be blank').build(),
    );
  });

  it('reports an error when the project is not found', async () => {
    const store = createStore(createState().build(), deps());

    await store.dispatch(updateProject({ id: 'unknown-id', title: 'Nouveau titre' }));

    expect(store.getState()).toEqual(
      createState().withProjectError('Project not found').build(),
    );
  });
});
