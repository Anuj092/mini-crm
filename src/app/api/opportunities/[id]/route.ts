import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/db';
import { requireAuth } from '@/lib/rbac';
import type { Opportunity } from '@/lib/types';

const UpdateOppSchema = z.object({
  title: z.string().min(1).optional(),
  value: z.number().nonnegative().optional(),
  stage: z.enum(['Discovery', 'Proposal', 'Won', 'Lost']).optional(),
});

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if (auth instanceof NextResponse) return auth;
  const { user } = auth;
  const { id } = await context.params;
  const data = await db.read();
  const existing = data.opportunities.find(o => o.id === id);
  if (!existing) return NextResponse.json({ error: 'Opportunity not found' }, { status: 404 });
  const isOwner = existing.ownerId === user.id;
  const isManager = user.role === 'manager' || user.role === 'admin';
  if (!isOwner && !isManager) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  try {
    const body = await request.json();
    const update = UpdateOppSchema.parse(body);
    const updated: Opportunity = {
      ...existing,
      ...update,
    };
    await db.updateOpportunity(updated);
    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if (auth instanceof NextResponse) return auth;
  const { user } = auth;
  const { id } = await context.params;
  const data = await db.read();
  const existing = data.opportunities.find(o => o.id === id);
  if (!existing) return NextResponse.json({ error: 'Opportunity not found' }, { status: 404 });
  const isOwner = existing.ownerId === user.id;
  const isManager = user.role === 'manager' || user.role === 'admin';
  if (!isOwner && !isManager) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  await db.deleteOpportunity(id);
  return NextResponse.json({ success: true });
}


