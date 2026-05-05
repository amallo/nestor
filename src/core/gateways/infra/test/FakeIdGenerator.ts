import type { IdGenerator } from '../../../gateways/IdGenerator';

export class FakeIdGenerator implements IdGenerator {
  private nextId = 'fake-id';

  generate(): string {
    return this.nextId;
  }

  willGenerate(id: string): void {
    this.nextId = id;
  }
}
