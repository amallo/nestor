import { useMemo } from 'react';
import { useActions } from '../data/ActionsContext';

export function useInboxViewModel() {
  const { actions, doneIds, toggleDone, addAction } = useActions();

  const doneCount = useMemo(
    () => actions.filter(a => doneIds.has(a.id)).length,
    [actions, doneIds],
  );

  return {
    actions,
    doneIds,
    toggleDone,
    addAction,
    doneCount,
    pendingCount: actions.length - doneCount,
  };
}
