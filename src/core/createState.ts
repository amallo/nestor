import type { RootState } from '../store/createStore';
import type { Action } from './models/Action';
import type { Project } from './models/Project';

class StateBuilder {
  private state: RootState = {
    actions: { items: [], archivedIds: {}, plannedIds: {}, completedIds: {}, error: null },
    projects: { items: [], error: null },
  };

  withAction(action: Action): this {
    this.state.actions.items.push(action);
    return this;
  }

  withArchivedAction(id: string): this {
    (this.state.actions.archivedIds as Record<string, true>)[id] = true;
    return this;
  }

  withPlannedAction(id: string): this {
    (this.state.actions.plannedIds as Record<string, true>)[id] = true;
    return this;
  }

  withCompletedAction(id: string): this {
    (this.state.actions.completedIds as Record<string, true>)[id] = true;
    return this;
  }

  withError(message: string): this {
    this.state.actions.error = message;
    return this;
  }

  withProject(project: Project): this {
    this.state.projects.items.push(project);
    return this;
  }

  withProjectError(message: string): this {
    this.state.projects.error = message;
    return this;
  }

  build(): RootState {
    return {
      actions: { items: [...this.state.actions.items], archivedIds: { ...this.state.actions.archivedIds }, plannedIds: { ...this.state.actions.plannedIds }, completedIds: { ...this.state.actions.completedIds }, error: this.state.actions.error },
      projects: { items: [...this.state.projects.items], error: this.state.projects.error },
    };
  }
}

export function createState(): StateBuilder {
  return new StateBuilder();
}
