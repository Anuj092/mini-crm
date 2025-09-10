import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/db';
import { requireAuth } from '@/lib/rbac';
import type { Lead, LeadStatus } from '@/lib/types';

const UpdateLeadSchema = z.object({
  name: z.string().min(1).optional(),
  email: z.string().email().optional(),
  phone: z.string().min(3).optional(),
  status: z.enum(['New', 'Contacted', 'Qualified']).optional(),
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
  const existing = data.leads.find(l => l.id === id);
  if (!existing) return NextResponse.json({ error: 'Lead not found' }, { status: 404 });
  const isOwner = existing.ownerId === user.id;
  const isManager = user.role === 'manager' || user.role === 'admin';
  if (!isOwner && !isManager) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  try {
    const body = await request.json();
    const update = UpdateLeadSchema.parse(body);
    const updated: Lead = {
      ...existing,
      ...update,
    };
    await db.updateLead(updated);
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
  const existing = data.leads.find(l => l.id === id);
  if (!existing) return NextResponse.json({ error: 'Lead not found' }, { status: 404 });
  const isOwner = existing.ownerId === user.id;
  const isManager = user.role === 'manager' || user.role === 'admin';
  if (!isOwner && !isManager) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  await db.deleteLead(id);
  return NextResponse.json({ success: true });
}


