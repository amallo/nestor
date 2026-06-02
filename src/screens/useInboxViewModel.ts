import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch } from '../store/createStore';
import { selectRunningActions } from '../core/slices/actionsSlice';
import { createInboxAction } from '../core/usecases/createInboxAction';
import { archiveAction } from '../core/usecases/archiveAction';

export function useInboxViewModel() {
  const dispatch = useDispatch<AppDispatch>();
  const actions = useSelector(selectRunningActions);

  const addAction = useCallback((title: string) => {
    dispatch(createInboxAction({ title }));
  }, [dispatch]);

  const completeAction = useCallback((id: string) => {
    dispatch(archiveAction({ id }));
  }, [dispatch]);

  return { actions, addAction, completeAction };
}
