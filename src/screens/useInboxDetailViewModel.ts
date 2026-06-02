import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch } from '../store/createStore';
import { selectAllActions } from '../core/slices/actionsSlice';
import { selectAllProjects } from '../core/slices/projectsSlice';
import { updateAction } from '../core/usecases/updateAction';
import { planAction } from '../core/usecases/planAction';

export function useInboxDetailViewModel(actionId: string) {
  const dispatch = useDispatch<AppDispatch>();
  const actions = useSelector(selectAllActions);
  const projects = useSelector(selectAllProjects);
  const action = actions.find(a => a.id === actionId);

  const updateTitle = useCallback((title: string) => {
    dispatch(updateAction({ id: actionId, title }));
  }, [dispatch, actionId]);

  const updateDueDate = useCallback((dueDate: string | undefined) => {
    dispatch(planAction({ id: actionId, dueDate }));
  }, [dispatch, actionId]);

  return { action, projects, updateTitle, updateDueDate };
}
