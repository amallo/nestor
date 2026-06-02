import { createStore } from '../store/createStore';
import { IdGenerator } from '../core/gateways/infra/IdGenerator';
import { SystemClockGateway } from '../core/gateways/infra/SystemClockGateway';

export const appStore = createStore({}, {
  idGenerator: new IdGenerator(),
  clock: new SystemClockGateway(),
});
