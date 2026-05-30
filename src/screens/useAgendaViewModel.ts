import { useMemo } from 'react';
import { useActions } from '../data/ActionsContext';

export function useAgendaViewModel() {
  const { actions, doneIds, toggleDone } = useActions();

  const plannedActions = useMemo(
    () => actions.filter(a => a.dueDate),
    [actions],
  );

  return { plannedActions, doneIds, toggleDone };
}
