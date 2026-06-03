import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch } from '../store/createStore';
import { selectAllActions } from '../core/slices/actionsSlice';
import { selectAllProjects } from '../core/slices/projectsSlice';
import { createProject } from '../core/usecases/createProject';
import { planAction } from '../core/usecases/planAction';
import { detachActionFromProject } from '../core/usecases/detachActionFromProject';

export function useProjectSelectionViewModel(actionId: string) {
  const dispatch = useDispatch<AppDispatch>();
  const projects = useSelector(selectAllProjects);
  const actions = useSelector(selectAllActions);
  const currentProjectId = actions.find(a => a.id === actionId)?.projectId;

  const selectProject = useCallback(async (projectId: string) => {
    await dispatch(planAction({ id: actionId, projectId }));
  }, [dispatch, actionId]);

  const createAndSelect = useCallback(async (title: string) => {
    const result = await dispatch(createProject({ title }));
    if (createProject.fulfilled.match(result)) {
      await dispatch(planAction({ id: actionId, projectId: result.payload.id }));
    }
  }, [dispatch, actionId]);

  const detachProject = useCallback(async () => {
    await dispatch(detachActionFromProject({ id: actionId }));
  }, [dispatch, actionId]);

  return { projects, currentProjectId, selectProject, createAndSelect, detachProject };
}
