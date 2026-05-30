export type InboxAction = {
  id: string;
  title: string;
  project?: string;
  dueDate?: string;
  tags: string[];
};
