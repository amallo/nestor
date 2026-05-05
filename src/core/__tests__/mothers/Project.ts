import type { Project as ProjectModel } from '../../models/Project';

export const Project = {
  launchWebsite: (): ProjectModel => ({
    id: 'project-launch-website',
    title: 'Lancer le site web',
    createdAt: '2026-05-05T00:00:00.000Z',
    status: 'draft',
  }),
  confirmed: (): ProjectModel => ({
    ...Project.launchWebsite(),
    status: 'confirmed',
  }),
  withTitle: (title: string): ProjectModel => ({
    ...Project.launchWebsite(),
    title,
  }),
};
