import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

export function generateToken(userId: number) {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET!, {
    expiresIn: '1h',
  });
}

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 10);
}

export async function comparePasswords(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}