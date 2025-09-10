import { NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/db';
import { requireAuth } from '@/lib/rbac';
import type { Lead } from '@/lib/types';

const CreateLeadSchema = z.object({
name: z.string().min(1),
email: z.string().email(),
phone: z.string().min(3),
status: z.enum(['New', 'Contacted', 'Qualified']).optional().default('New'),
});

export async function GET() {
const auth = await requireAuth();
if (auth instanceof NextResponse) return auth;
const { user } = auth;
const data = await db.read();
const leads = user.role === 'manager' || user.role === 'admin'
? data.leads
: data.leads.filter(l => l.ownerId === user.id);
return NextResponse.json(leads);
}

export async function POST(request: Request) {
const auth = await requireAuth();
if (auth instanceof NextResponse) return auth;
const { user } = auth;
try {
const body = await request.json();
const { name, email, phone, status } = CreateLeadSchema.parse(body);
const lead: Lead = {
id: db.generateId(),
name,
email,
phone,
status,
ownerId: user.id,
};
await db.addLead(lead);
return NextResponse.json(lead, { status: 201 });
} catch (e) {
return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
}
}
