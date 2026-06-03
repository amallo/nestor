import { useCallback, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch } from '../store/createStore';
import { selectAllActions } from '../core/slices/actionsSlice';
import { selectAllProjects } from '../core/slices/projectsSlice';
import { updateAction } from '../core/usecases/updateAction';
import { planAction } from '../core/usecases/planAction';
import { completeAction } from '../core/usecases/completeAction';

type DueState = 'none' | 'far' | 'soon' | 'overdue';

function getDueState(dueDate?: string): DueState {
  if (!dueDate) return 'none';
  const parsedDate = new Date(dueDate);
  if (Number.isNaN(parsedDate.getTime())) return 'none';
  const diffMs = parsedDate.getTime() - Date.now();
  if (diffMs < 0) return 'overdue';
  if (diffMs <= 3 * 60 * 60 * 1000) return 'soon';
  return 'far';
}

function formatDueDate(dueDate?: string) {
  if (!dueDate) return 'Aucune date';
  const parsedDate = new Date(dueDate);
  if (Number.isNaN(parsedDate.getTime())) return dueDate;
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(parsedDate);
}

const DUE_STATE_COLORS: Record<DueState, string> = {
  none: '#b0bac9',
  far: '#1d9a55',
  soon: '#f18f01',
  overdue: '#d92d20',
};

export function useInboxDetailViewModel(actionId: string) {
  const dispatch = useDispatch<AppDispatch>();
  const actions = useSelector(selectAllActions);
  const projects = useSelector(selectAllProjects);
  const action = actions.find(a => a.id === actionId);

  const [title, setTitle] = useState(action?.title ?? '');
  const [localDueDate, setLocalDueDate] = useState<string | undefined>(action?.dueDate);

  const dueState = getDueState(localDueDate);
  const dueColor = DUE_STATE_COLORS[dueState];
  const formattedDueDate = formatDueDate(localDueDate);

  const pickerValue = useMemo(() => {
    if (!localDueDate) return new Date();
    const parsed = new Date(localDueDate);
    return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
  }, [localDueDate]);

  const currentProjectTitle = projects.find(p => p.id === action?.projectId)?.title;

  const saveTitle = useCallback(() => {
    if (!action) return;
    const trimmed = title.trim();
    if (trimmed && trimmed !== action.title) dispatch(updateAction({ id: actionId, title: trimmed }));
  }, [dispatch, actionId, action, title]);

  const saveDueDate = useCallback((date?: string) => {
    if (!action) return;
    dispatch(planAction({ id: actionId, dueDate: date }));
  }, [dispatch, actionId, action]);

  const selectDate = useCallback((selectedDate: Date) => {
    const next = new Date(selectedDate);
    next.setHours(23, 59, 0, 0);
    const iso = next.toISOString();
    setLocalDueDate(iso);
    dispatch(planAction({ id: actionId, dueDate: iso }));
  }, [dispatch, actionId]);

  const complete = useCallback(() => {
    dispatch(completeAction({ id: actionId }));
  }, [dispatch, actionId]);

  return {
    action, projects, currentProjectTitle,
    title, setTitle, saveTitle,
    localDueDate, dueState, dueColor, formattedDueDate, pickerValue, saveDueDate, selectDate,
    complete,
  };
}
