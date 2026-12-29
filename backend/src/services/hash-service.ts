import { Injectable } from '@nestjs/common';
import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const derive = promisify(scrypt) as (
  password: string,
  salt: string,
  size: number,
) => Promise<Buffer>;

@Injectable()
export class HashService {
  async hash(password: string) {
    const salt = randomBytes(16).toString('hex');
    return `${salt}:${(await derive(password, salt, 64)).toString('hex')}`;
  }

  async verify(password: string, hash: string) {
    const [salt = '', expected = ''] = hash.split(':');
    const actual = await derive(password, salt, 64);
    const reference = Buffer.from(expected, 'hex');
    return (
      reference.length === actual.length && timingSafeEqual(actual, reference)
    );
  }
}
