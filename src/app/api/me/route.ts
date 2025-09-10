import { NextResponse } from 'next/server';
import { getTokenFromRequest, verifyToken } from '@/lib/auth';

export async function GET() {
const token = await getTokenFromRequest();
if (!token) return NextResponse.json({ user: null });
const payload = verifyToken(token);
if (!payload) return NextResponse.json({ user: null });
return NextResponse.json({ user: payload });
}
