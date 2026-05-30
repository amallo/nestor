import type { ProjectGateway } from '../ProjectGateway';
import type { Project } from '../../models/Project';

export class InMemoryProjectGateway implements ProjectGateway {
  private store: Project[] = [];

  async save(project: Project): Promise<void> {
    const index = this.store.findIndex(p => p.id === project.id);
    if (index >= 0) {
      this.store[index] = project;
    } else {
      this.store.push(project);
    }
  }

  async findAll(): Promise<Project[]> {
    return [...this.store];
  }

  async delete(id: string): Promise<void> {
    this.store = this.store.filter(p => p.id !== id);
  }
}
