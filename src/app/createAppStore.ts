import { createStore } from '../store/createStore';
import { IdGenerator } from '../core/gateways/infra/IdGenerator';
import { SystemClockGateway } from '../core/gateways/infra/SystemClockGateway';
import { InMemoryProjectGateway } from '../core/gateways/infra/InMemoryProjectGateway';
import { InMemoryActionGateway } from '../core/gateways/infra/InMemoryActionGateway';

export const appStore = createStore({}, {
  actionGateway: new InMemoryActionGateway(),
  projectGateway: new InMemoryProjectGateway(),
  idGenerator: new IdGenerator(),
  clock: new SystemClockGateway(),
});
