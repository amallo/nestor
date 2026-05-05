import type { ClockGateway } from '../../../gateways/ClockGateway';

export class FakeClockGateway implements ClockGateway {
  private time = '2026-05-05T00:00:00.000Z';

  willReturn(iso: string): void {
    this.time = iso;
  }

  now(): string {
    return this.time;
  }
}
