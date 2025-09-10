import { NextResponse } from 'next/server';
import { getTokenFromRequest, verifyToken } from './auth';
import type { AuthTokenPayload, Role } from './auth';

export interface AuthContext {
user: AuthTokenPayload;
}

export function requireAuth(): AuthContext | NextResponse {
const token = getTokenFromRequest();
if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
const payload = verifyToken(token);
if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
return { user: payload };
}

export function hasRole(userRole: Role, allowed: Role[]): boolean {
return allowed.includes(userRole);
}
