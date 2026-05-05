import type { Project } from '../models/Project';

export interface ProjectGateway {
  save(project: Project): Promise<void>;
  findAll(): Promise<Project[]>;
}
