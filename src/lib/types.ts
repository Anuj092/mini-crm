export type Role = 'rep' | 'manager' | 'admin';

export interface User {
id: string;
name: string;
email: string;
password: string;
role: Role;
}

export type LeadStatus = 'New' | 'Contacted' | 'Qualified';

export interface Lead {
id: string;
name: string;
email: string;
phone: string;
status: LeadStatus;
ownerId: string;
}

export type OpportunityStage = 'Discovery' | 'Proposal' | 'Won' | 'Lost';

export interface Opportunity {
id: string;
title: string;
value: number;
stage: OpportunityStage;
ownerId: string;
leadId: string;
}

export interface DatabaseSchema {
users: User[];
leads: Lead[];
opportunities: Opportunity[];
}
