export type Action = {
  id: string;
  title: string;
  tags: string[];
  createdAt: string;
  dueDate?: string;
  projectId?: string;
};
