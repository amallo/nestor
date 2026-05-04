import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { inboxActions as initialActions, type InboxAction } from './inboxActions';

type ActionsContextValue = {
  actions: InboxAction[];
  doneIds: Set<string>;
  addAction: (title: string) => void;
  toggleDone: (id: string) => void;
  updateAction: (id: string, patch: Partial<InboxAction>) => void;
};

const ActionsContext = createContext<ActionsContextValue | null>(null);

export function ActionsProvider({ children }: { children: React.ReactNode }) {
  const [actions, setActions] = useState<InboxAction[]>(initialActions);
  const [doneActionIds, setDoneActionIds] = useState<string[]>([]);

  const doneIds = useMemo(() => new Set(doneActionIds), [doneActionIds]);

  const addAction = useCallback((title: string) => {
    const trimmed = title.trim();
    if (!trimmed) return;
    const newAction: InboxAction = {
      id: Date.now().toString(),
      title: trimmed,
      tags: [],
    };
    setActions(prev => [newAction, ...prev]);
  }, []);

  const toggleDone = useCallback((id: string) => {
    setDoneActionIds(prev =>
      prev.includes(id) ? prev.filter(d => d !== id) : [...prev, id],
    );
  }, []);

  const updateAction = useCallback((id: string, patch: Partial<InboxAction>) => {
    setActions(prev => prev.map(a => (a.id === id ? { ...a, ...patch } : a)));
  }, []);

  const value = useMemo(
    () => ({ actions, doneIds, addAction, toggleDone, updateAction }),
    [actions, doneIds, addAction, toggleDone, updateAction],
  );

  return <ActionsContext.Provider value={value}>{children}</ActionsContext.Provider>;
}

export function useActions() {
  const ctx = useContext(ActionsContext);
  if (!ctx) throw new Error('useActions must be used within ActionsProvider');
  return ctx;
}
