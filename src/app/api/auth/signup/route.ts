import { NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/db';
import { hashPassword, signToken } from '@/lib/auth';
import type { Role, User } from '@/lib/types';

const SignupSchema = z.object({
name: z.string().min(1),
email: z.string().email(),
password: z.string().min(6),
role: z.enum(['rep', 'manager', 'admin']).optional().default('rep'),
});

export async function POST(request: Request) {
try {
const body = await request.json();
const { name, email, password, role } = SignupSchema.parse(body);
const existing = await db.findUserByEmail(email);
if (existing) {
return NextResponse.json({ error: 'Email already registered' }, { status: 400 });
}
const user: User = {
id: db.generateId(),
name,
email,
password: await hashPassword(password),
role: (role as Role) || 'rep',
};
await db.upsertUser(user);
const token = signToken(user);
const res = NextResponse.json({ id: user.id, name: user.name, email: user.email, role: user.role });
res.cookies.set('token', token, { httpOnly: true, sameSite: 'lax', path: '/' });
return res;
} catch (error: any) {
return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
}
}
