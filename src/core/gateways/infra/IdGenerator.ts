import uuid from 'react-native-uuid';
import type { IdGenerator as IdGeneratorInterface } from '../IdGenerator';

export class IdGenerator implements IdGeneratorInterface {
  generate(): string {
    return uuid.v4() as string;
  }
}
