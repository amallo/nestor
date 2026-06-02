import { selectActionsByProjectId } from '../slices/actionsSlice';
import { createState } from '../createState';
import { Action } from './mothers/Action';
import { Project } from './mothers/Project';

const projectId = Project.launchWebsite().id;

describe('ProjectDetail', () => {
  it('shows actions that belong to the given project', () => {
    const state = createState()
      .withAction(Action.withProject(projectId))
      .build();
    expect(selectActionsByProjectId(projectId)(state)).toEqual([Action.withProject(projectId)]);
  });

  it('excludes archived actions for the project', () => {
    const action = Action.withProject(projectId);
    const state = createState()
      .withAction(action)
      .withArchivedAction(action.id)
      .build();
    expect(selectActionsByProjectId(projectId)(state)).toEqual([]);
  });

  it('excludes actions from other projects', () => {
    const otherProjectId = 'project-other';
    const state = createState()
      .withAction(Action.withProject(projectId))
      .withAction({ ...Action.withProject(otherProjectId), id: 'action-other' })
      .build();
    expect(selectActionsByProjectId(projectId)(state)).toEqual([Action.withProject(projectId)]);
  });

  it('returns empty array when project has no actions', () => {
    const state = createState()
      .withProject(Project.launchWebsite())
      .build();
    expect(selectActionsByProjectId(projectId)(state)).toEqual([]);
  });
});
