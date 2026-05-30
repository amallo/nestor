import type { ClockGateway } from '../ClockGateway';

export class SystemClockGateway implements ClockGateway {
  now(): string {
    return new Date().toISOString();
  }
}
