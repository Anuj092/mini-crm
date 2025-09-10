import { NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/db';
import { requireAuth } from '@/lib/rbac';
import type { Opportunity } from '@/lib/types';

const CreateOppSchema = z.object({
title: z.string().min(1),
value: z.number().nonnegative(),
stage: z.enum(['Discovery', 'Proposal', 'Won', 'Lost']).optional().default('Discovery'),
ownerId: z.string().optional(),
leadId: z.string().optional().default(''),
});

export async function GET() {
const auth = await requireAuth();
if (auth instanceof NextResponse) return auth;
const { user } = auth;
const data = await db.read();
const opps = user.role === 'manager' || user.role === 'admin'
? data.opportunities
: data.opportunities.filter(o => o.ownerId === user.id);
return NextResponse.json(opps);
}

export async function POST(request: Request) {
const auth = await requireAuth();
if (auth instanceof NextResponse) return auth;
const { user } = auth;
try {
const body = await request.json();
const parsed = CreateOppSchema.parse(body);
const opp: Opportunity = {
id: db.generateId(),
title: parsed.title,
value: parsed.value,
stage: parsed.stage,
ownerId: parsed.ownerId && (user.role === 'manager' || user.role === 'admin') ? parsed.ownerId : user.id,
leadId: parsed.leadId || '',
};
await db.addOpportunity(opp);
return NextResponse.json(opp, { status: 201 });
} catch (e) {
return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
}
}
