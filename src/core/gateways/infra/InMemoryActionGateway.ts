import type { ActionGateway } from '../ActionGateway';
import type { Action } from '../../models/Action';

export class InMemoryActionGateway implements ActionGateway {
  private store: Action[] = [];

  async save(action: Action): Promise<void> {
    const index = this.store.findIndex(a => a.id === action.id);
    if (index >= 0) {
      this.store[index] = action;
    } else {
      this.store.push(action);
    }
  }

  async findAll(): Promise<Action[]> {
    return [...this.store];
  }

  async delete(id: string): Promise<void> {
    this.store = this.store.filter(a => a.id !== id);
  }

  async archive(_id: string): Promise<void> {}
}
