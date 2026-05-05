import { type Action } from '../models/Action';

export interface ActionGateway {
  save(action: Action): Promise<void>;
  findAll(): Promise<Action[]>;
}
