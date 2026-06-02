import { useCallback, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch } from '../store/createStore';
import { selectAllActions, selectArchivedIds } from '../core/slices/actionsSlice';
import { archiveAction } from '../core/usecases/archiveAction';

export function useAgendaViewModel() {
  const dispatch = useDispatch<AppDispatch>();
  const allActions = useSelector(selectAllActions);
  const archivedIds = useSelector(selectArchivedIds);

  const plannedActions = useMemo(
    () => allActions.filter(a => a.dueDate && !archivedIds[a.id]),
    [allActions, archivedIds],
  );

  const completeAction = useCallback((id: string) => {
    dispatch(archiveAction({ id }));
  }, [dispatch]);

  return { plannedActions, completeAction };
}
