import { v4 as uuidv4 } from 'uuid';
import type { IdGenerator as IdGeneratorInterface } from '../IdGenerator';

export class IdGenerator implements IdGeneratorInterface {
  generate(): string {
    return uuidv4();
  }
}
