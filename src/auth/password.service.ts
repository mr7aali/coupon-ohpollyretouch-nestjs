import { Injectable } from '@nestjs/common';
import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scryptAsync = promisify(scrypt);

@Injectable()
export class PasswordService {
  private readonly saltLength = 16;
  private readonly keyLength = 64;

  async hashPassword(password: string): Promise<string> {
    const salt = randomBytes(this.saltLength).toString('hex');
    const derivedKey = (await scryptAsync(
      password,
      salt,
      this.keyLength,
    )) as Buffer;

    return `${salt}:${derivedKey.toString('hex')}`;
  }

  async verifyPassword(password: string, storedHash: string): Promise<boolean> {
    const [salt, hashedValue] = storedHash.split(':');

    if (!salt || !hashedValue) {
      return false;
    }

    const derivedKey = (await scryptAsync(
      password,
      salt,
      this.keyLength,
    )) as Buffer;
    const storedBuffer = Buffer.from(hashedValue, 'hex');

    if (storedBuffer.length !== derivedKey.length) {
      return false;
    }

    return timingSafeEqual(storedBuffer, derivedKey);
  }
}
