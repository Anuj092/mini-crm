"use client";
import { useEffect, useState } from 'react';
import Link from 'next/link';

type Lead = {
  id: string;
  name: string;
  email: string;
  phone: string;
  status: 'New' | 'Contacted' | 'Qualified';
  ownerId: string;
};

export default function LeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  const [form, setForm] = useState({ id: '', name: '', email: '', phone: '', status: 'New' as Lead['status'] });
  const [saving, setSaving] = useState(false);

  async function fetchLeads() {
    setLoading(true);
    try {
      const res = await fetch('/api/leads');
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Failed to load leads');
      setLeads(data);
    } catch (e: any) {
      setError(e.message || 'Failed to load leads');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchLeads(); }, []);

  function startEdit(l: Lead) {
    setForm({ id: l.id, name: l.name, email: l.email, phone: l.phone, status: l.status });
  }

  function resetForm() {
    setForm({ id: '', name: '', email: '', phone: '', status: 'New' });
  }

  async function submitForm(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const method = form.id ? 'PUT' : 'POST';
      const url = form.id ? `/api/leads/${form.id}` : '/api/leads';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: form.name, email: form.email, phone: form.phone, status: form.status }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Save failed');
      await fetchLeads();
      resetForm();
    } catch (e: any) {
      setError(e.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  }

  async function removeLead(id: string) {
    if (!confirm('Delete this lead?')) return;
    const res = await fetch(`/api/leads/${id}`, { method: 'DELETE' });
    if (res.ok) fetchLeads();
  }

  async function convertLead(id: string) {
    const res = await fetch(`/api/leads/${id}/convert`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
    if (!res.ok) {
      const d = await res.json();
      alert(d?.error || 'Convert failed');
      return;
    }
    await fetchLeads();
  }

  const filtered = leads.filter(l => {
    const q = query.toLowerCase();
    return (
      l.name.toLowerCase().includes(q) ||
      l.email.toLowerCase().includes(q) ||
      l.phone.toLowerCase().includes(q) ||
      l.status.toLowerCase().includes(q)
    );
  });

  const counts = {
    New: leads.filter(l => l.status === 'New').length,
    Contacted: leads.filter(l => l.status === 'Contacted').length,
    Qualified: leads.filter(l => l.status === 'Qualified').length,
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <h1 className="text-xl font-semibold tracking-tight text-gray-900">Leads</h1>
          <nav className="flex items-center gap-4 text-sm text-gray-900">
            <Link href="/leads" className="text-gray-900">Leads</Link>
            <Link href="/opportunities" className="text-gray-900 hover:text-gray-900">Opportunities</Link>
            <button onClick={async () => { await fetch('/api/auth/logout', { method: 'POST' }); location.href = '/login'; }} className="text-gray-900 hover:text-gray-900">Logout</button>
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-xl shadow p-4 flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">New</p>
              <p className="text-2xl font-semibold text-gray-900">{counts.New}</p>
            </div>
            <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">New</span>
          </div>
          <div className="bg-white rounded-xl shadow p-4 flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Contacted</p>
              <p className="text-2xl font-semibold text-gray-900">{counts.Contacted}</p>
            </div>
            <span className="px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-700">Contacted</span>
          </div>
          <div className="bg-white rounded-xl shadow p-4 flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Qualified</p>
              <p className="text-2xl font-semibold text-gray-900">{counts.Qualified}</p>
            </div>
            <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">Qualified</span>
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="relative w-full md:w-80">
            <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search leads..." className="w-full border border-gray-200 focus:border-gray-400 outline-none rounded-lg pl-3 pr-3 py-2 bg-white text-gray-900 placeholder-gray-500" />
          </div>
          <div className="bg-white rounded-xl shadow p-4 w-full md:w-auto">
            <form onSubmit={submitForm} className="grid grid-cols-1 md:grid-cols-5 gap-3 items-end">
              <div>
                <label className="block text-sm mb-1 text-gray-700">Name</label>
                <input className="w-full border border-gray-200 focus:border-gray-400 outline-none px-3 py-2 rounded-lg text-gray-900 placeholder-gray-500" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div>
                <label className="block text-sm mb-1 text-gray-700">Email</label>
                <input className="w-full border border-gray-200 focus:border-gray-400 outline-none px-3 py-2 rounded-lg text-gray-900 placeholder-gray-500" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
              </div>
              <div>
                <label className="block text-sm mb-1 text-gray-700">Phone</label>
                <input className="w-full border border-gray-200 focus:border-gray-400 outline-none px-3 py-2 rounded-lg text-gray-900 placeholder-gray-500" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} required />
              </div>
              <div>
                <label className="block text-sm mb-1 text-gray-700">Status</label>
                <select className="w-full border border-gray-200 focus:border-gray-400 outline-none px-3 py-2 rounded-lg text-gray-900" value={form.status} onChange={e => setForm({ ...form, status: e.target.value as Lead['status'] })}>
                  <option>New</option>
                  <option>Contacted</option>
                  <option>Qualified</option>
                </select>
              </div>
              <div className="flex gap-2">
                <button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg disabled:opacity-50" disabled={saving}>{form.id ? 'Update' : 'Add'}</button>
                {form.id && <button type="button" onClick={resetForm} className="border px-4 py-2 rounded-lg bg-slate-100">Cancel</button>}
              </div>
            </form>
          </div>
        </div>

        {error && <p className="text-red-600 text-sm">{error}</p>}

        {loading ? (
          <p>Loading...</p>
        ) : (
          <div className="bg-white rounded-xl shadow overflow-hidden">
            <table className="w-full text-sm text-gray-900">
              <thead className="bg-gray-50 text-gray-800">
                <tr>
                  <th className="text-left p-3">Name</th>
                  <th className="text-left p-3">Email</th>
                  <th className="text-left p-3">Phone</th>
                  <th className="text-left p-3">Status</th>
                  <th className="text-left p-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(l => (
                  <tr key={l.id} className="border-t">
                    <td className="p-3 text-gray-900">{l.name}</td>
                    <td className="p-3 text-gray-900">{l.email}</td>
                    <td className="p-3 text-gray-900">{l.phone}</td>
                    <td className="p-3 text-gray-900">
                      {l.status === 'New' && (
                        <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">New</span>
                      )}
                      {l.status === 'Contacted' && (
                        <span className="px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-700">Contacted</span>
                      )}
                      {l.status === 'Qualified' && (
                        <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">Qualified</span>
                      )}
                    </td>
                    <td className="p-3 flex gap-3 text-blue-600">
                      <button onClick={() => startEdit(l)} className="hover:underline">Edit</button>
                      <button onClick={() => removeLead(l.id)} className="hover:underline">Delete</button>
                      <button onClick={() => convertLead(l.id)} className="hover:underline">Convert</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}


