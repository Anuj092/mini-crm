import { promises as fs } from 'fs';
import path from 'path';
import { nanoid } from 'nanoid';
import type { DatabaseSchema, User, Lead, Opportunity } from './types';

const dbFilePath = path.join(process.cwd(), 'db', 'db.json');

async function readDB(): Promise<DatabaseSchema> {
try {
const data = await fs.readFile(dbFilePath, 'utf-8');
return JSON.parse(data) as DatabaseSchema;
} catch (error: any) {
if (error.code === 'ENOENT') {
const empty: DatabaseSchema = { users: [], leads: [], opportunities: [] };
await writeDB(empty);
return empty;
}
throw error;
}
}

async function writeDB(db: DatabaseSchema): Promise<void> {
const json = JSON.stringify(db, null, 2);
await fs.writeFile(dbFilePath, json, 'utf-8');
}

export const db = {
read: readDB,
write: writeDB,
generateId: () => nanoid(8),
async upsertUser(user: User): Promise<User> {
const data = await readDB();
const index = data.users.findIndex(u => u.id === user.id);
if (index >= 0) data.users[index] = user; else data.users.push(user);
await writeDB(data);
return user;
},
async findUserByEmail(email: string): Promise<User | undefined> {
const data = await readDB();
return data.users.find(u => u.email.toLowerCase() === email.toLowerCase());
},
async getUserById(id: string): Promise<User | undefined> {
const data = await readDB();
return data.users.find(u => u.id === id);
},
async addLead(lead: Lead): Promise<Lead> {
const data = await readDB();
data.leads.push(lead);
await writeDB(data);
return lead;
},
async updateLead(lead: Lead): Promise<Lead> {
const data = await readDB();
const index = data.leads.findIndex(l => l.id === lead.id);
if (index < 0) throw new Error('Lead not found');
data.leads[index] = lead;
await writeDB(data);
return lead;
},
async deleteLead(id: string): Promise<void> {
const data = await readDB();
data.leads = data.leads.filter(l => l.id !== id);
await writeDB(data);
},
async addOpportunity(opp: Opportunity): Promise<Opportunity> {
const data = await readDB();
data.opportunities.push(opp);
await writeDB(data);
return opp;
},
async updateOpportunity(opp: Opportunity): Promise<Opportunity> {
const data = await readDB();
const index = data.opportunities.findIndex(o => o.id === opp.id);
if (index < 0) throw new Error('Opportunity not found');
data.opportunities[index] = opp;
await writeDB(data);
return opp;
},
async deleteOpportunity(id: string): Promise<void> {
const data = await readDB();
data.opportunities = data.opportunities.filter(o => o.id !== id);
await writeDB(data);
}
};
