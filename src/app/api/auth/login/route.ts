import { NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/db';
import { comparePassword, signToken } from '@/lib/auth';

const LoginSchema = z.object({
email: z.string().email(),
password: z.string().min(6),
});

export async function POST(request: Request) {
try {
const body = await request.json();
const { email, password } = LoginSchema.parse(body);
const user = await db.findUserByEmail(email);
if (!user) return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
const ok = await comparePassword(password, user.password);
if (!ok) return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
const token = signToken(user);
const res = NextResponse.json({ id: user.id, name: user.name, email: user.email, role: user.role });
res.cookies.set('token', token, { httpOnly: true, sameSite: 'lax', path: '/' });
return res;
} catch (error: any) {
return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
}
}
