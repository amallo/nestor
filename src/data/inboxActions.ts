export type InboxAction = {
  id: string;
  title: string;
  project?: string;
  dueDate?: string;
  tags: string[];
};

export const inboxActions: InboxAction[] = [
  {
    id: '1',
    title: 'Clarifier les objectifs du trimestre',
    project: 'Planification Q3',
    dueDate: '2026-05-03',
    tags: ['priorite-haute', 'strategique'],
  },
  {
    id: '2',
    title: 'Appeler le comptable pour les factures en attente',
    project: 'Administration',
    dueDate: '2026-04-30',
    tags: ['finance', 'appels'],
  },
  {
    id: '3',
    title: 'Lister les idées pour la refonte onboarding',
    project: 'Produit',
    tags: ['ux', 'brainstorming'],
  },
  {
    id: '4',
    title: 'Réserver un créneau pour la révision hebdo',
    dueDate: '2026-05-02',
    tags: ['organisation'],
  },
  {
    id: '5',
    title: 'Vider la boîte mail promo',
    tags: ['quick-win'],
  },
];
