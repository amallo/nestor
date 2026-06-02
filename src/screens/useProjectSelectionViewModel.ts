import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { AppDispatch } from '../store/createStore';
import { selectAllActions } from '../core/slices/actionsSlice';
import { selectAllProjects } from '../core/slices/projectsSlice';
import { createProject } from '../core/usecases/createProject';
import { planAction } from '../core/usecases/planAction';
import { detachActionFromProject } from '../core/usecases/detachActionFromProject';
import type { InboxStackParamList } from '../navigation/RootTabs';

type Nav = NativeStackNavigationProp<InboxStackParamList, 'ProjectPicker'>;

export function useProjectSelectionViewModel(actionId: string) {
  const dispatch = useDispatch<AppDispatch>();
  const navigation = useNavigation<Nav>();
  const projects = useSelector(selectAllProjects);
  const actions = useSelector(selectAllActions);
  const currentProjectId = actions.find(a => a.id === actionId)?.projectId;

  const selectProject = useCallback(async (projectId: string) => {
    await dispatch(planAction({ id: actionId, projectId }));
    navigation.goBack();
  }, [dispatch, navigation, actionId]);

  const createAndSelect = useCallback(async (title: string) => {
    const result = await dispatch(createProject({ title }));
    if (createProject.fulfilled.match(result)) {
      await dispatch(planAction({ id: actionId, projectId: result.payload.id }));
    }
    navigation.goBack();
  }, [dispatch, navigation, actionId]);

  const detachProject = useCallback(async () => {
    await dispatch(detachActionFromProject({ id: actionId }));
    navigation.goBack();
  }, [dispatch, navigation, actionId]);

  return { projects, currentProjectId, selectProject, createAndSelect, detachProject };
}
