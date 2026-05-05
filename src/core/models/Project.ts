export type ProjectStatus = 'draft' | 'confirmed';

export type Project = {
  id: string;
  title: string;
  createdAt: string;
  status: ProjectStatus;
};
