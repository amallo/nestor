import type { Project } from '../../../models/Project';
import type { ProjectGateway } from '../../ProjectGateway';

export class FakeProjectGateway implements ProjectGateway {
  private store: Project[];

  constructor(initialProjects: Project[] = []) {
    this.store = [...initialProjects];
  }

  async save(project: Project): Promise<void> {
    this.store = [project, ...this.store];
  }

  async findAll(): Promise<Project[]> {
    return [...this.store];
  }

  async delete(id: string): Promise<void> {
    this.store = this.store.filter(p => p.id !== id);
  }
}
