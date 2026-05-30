import { useActions } from '../data/ActionsContext';

export function useInboxDetailViewModel(actionId: string) {
  const { actions, updateAction } = useActions();
  const action = actions.find(a => a.id === actionId);
  return { action, updateAction };
}
