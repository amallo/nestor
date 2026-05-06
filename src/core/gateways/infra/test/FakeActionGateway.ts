import { type Action } from '../../../models/Action';
import { type ActionGateway } from '../../ActionGateway';

export class FakeActionGateway implements ActionGateway {
  private store: Action[];

  constructor(initialActions: Action[] = []) {
    this.store = [...initialActions];
  }

  async save(action: Action): Promise<void> {
    this.store = [action, ...this.store];
  }

  async findAll(): Promise<Action[]> {
    return [...this.store];
  }

  async delete(id: string): Promise<void> {
    this.store = this.store.filter(a => a.id !== id);
  }

  async archive(_id: string): Promise<void> {}
}
