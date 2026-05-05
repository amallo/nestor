export type ActionStatus = 'draft' | 'confirmed';

export type Action = {
  id: string;
  title: string;
  tags: string[];
  createdAt: string;
  status: ActionStatus;
  dueDate?: string;
  projectId?: string;
};
