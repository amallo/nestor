import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch } from '../store/createStore';
import { selectAllProjects } from '../core/slices/projectsSlice';
import { selectAllActions, selectArchivedIds } from '../core/slices/actionsSlice';
import { createProject } from '../core/usecases/createProject';

export function useProjectsViewModel() {
  const dispatch = useDispatch<AppDispatch>();
  const projects = useSelector(selectAllProjects);
  const actions = useSelector(selectAllActions);
  const archivedIds = useSelector(selectArchivedIds);

  const addProject = (title: string) => {
    dispatch(createProject({ title }));
  };

  return { projects, actions, archivedIds, addProject };
}
