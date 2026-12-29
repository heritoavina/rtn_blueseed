import { Injectable } from '@nestjs/common';
import { createHash, randomBytes } from 'node:crypto';

@Injectable()
export class TokenService {
  create() {
    return randomBytes(32).toString('base64url');
  }

  /** Seule l'empreinte du jeton est enregistrée. */
  fingerprint(token: string) {
    return createHash('sha256').update(token).digest('hex');
  }

  temporaryPassword() {
    return randomBytes(9).toString('base64url');
  }
}
