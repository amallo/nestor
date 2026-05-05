import type { Action as ActionModel } from '../../models/Action';

export const Action = {
  callAccountant: (): ActionModel => ({
    id: 'action-call-accountant',
    title: 'Appeler le comptable',
    tags: [],
    createdAt: '2026-05-05T00:00:00.000Z',
    status: 'draft',
  }),
  confirmed: (): ActionModel => ({
    ...Action.callAccountant(),
    status: 'confirmed',
  }),
  withTitle: (title: string): ActionModel => ({
    ...Action.callAccountant(),
    title,
  }),
  withDueDate: (dueDate: string): ActionModel => ({
    ...Action.callAccountant(),
    dueDate,
  }),
  withProject: (projectId: string): ActionModel => ({
    ...Action.callAccountant(),
    projectId,
  }),
};
