import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/db';
import { requireAuth } from '@/lib/rbac';
import type { Opportunity } from '@/lib/types';

const ConvertSchema = z.object({
  title: z.string().min(1).optional(),
  value: z.number().nonnegative().default(0),
});

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if (auth instanceof NextResponse) return auth;
  const { user } = auth;
  const { id } = await context.params;
  const data = await db.read();
  const lead = data.leads.find(l => l.id === id);
  if (!lead) return NextResponse.json({ error: 'Lead not found' }, { status: 404 });
  const isOwner = lead.ownerId === user.id;
  const isManager = user.role === 'manager' || user.role === 'admin';
  if (!isOwner && !isManager) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  try {
    // Accept empty body gracefully
    let parsedBody: any = {};
    try {
      const raw = await request.text();
      parsedBody = raw ? JSON.parse(raw) : {};
    } catch {
      parsedBody = {};
    }
    const parsed = ConvertSchema.parse(parsedBody);
    const opp: Opportunity = {
      id: db.generateId(),
      title: parsed.title || `${lead.name} – Opportunity`,
      value: parsed.value,
      stage: 'Discovery',
      ownerId: lead.ownerId,
      leadId: lead.id,
    };
    await db.addOpportunity(opp);
    // update lead status to Qualified
    await db.updateLead({ ...lead, status: 'Qualified' });
    return NextResponse.json(opp, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
  }
}


