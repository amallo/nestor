import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch } from '../store/createStore';
import { selectActionsByProjectId } from '../core/slices/actionsSlice';
import { selectAllProjects } from '../core/slices/projectsSlice';
import { createPlannedAction } from '../core/usecases/createPlannedAction';
import { archiveAction } from '../core/usecases/archiveAction';

export function useProjectDetailViewModel(projectId: string) {
  const dispatch = useDispatch<AppDispatch>();
  const projects = useSelector(selectAllProjects);
  const project = projects.find(p => p.id === projectId) ?? null;
  const actions = useSelector(selectActionsByProjectId(projectId));

  const addAction = useCallback(
    (title: string) => {
      dispatch(createPlannedAction({ title, projectId }));
    },
    [dispatch, projectId],
  );

  const completeAction = useCallback(
    (id: string) => {
      dispatch(archiveAction({ id }));
    },
    [dispatch],
  );

  return { project, actions, addAction, completeAction };
}
