import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { cookies, headers } from 'next/headers';
import type { Role, User } from './types';

const DEFAULT_SECRET = 'dev-secret-change-me';
const JWT_SECRET = process.env.JWT_SECRET || DEFAULT_SECRET;

export interface AuthTokenPayload {
id: string;
email: string;
role: Role;
name: string;
}

export function signToken(user: User): string {
const payload: AuthTokenPayload = { id: user.id, email: user.email, role: user.role, name: user.name };
return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

export function verifyToken(token: string): AuthTokenPayload | null {
try {
return jwt.verify(token, JWT_SECRET) as AuthTokenPayload;
} catch {
return null;
}
}

export async function hashPassword(plain: string): Promise<string> {
const salt = await bcrypt.genSalt(10);
return bcrypt.hash(plain, salt);
}

export async function comparePassword(plain: string, hashed: string): Promise<boolean> {
return bcrypt.compare(plain, hashed);
}

export async function getTokenFromRequest(): Promise<string | null> {
const cookieStore = await cookies();
const cookieToken = cookieStore.get('token')?.value;
if (cookieToken) return cookieToken;
const hdrs = await headers();
const authHeader = hdrs.get('authorization');
if (authHeader && authHeader.startsWith('Bearer ')) return authHeader.substring(7);
return null;
}
