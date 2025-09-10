"use client";
import { useEffect, useState } from 'react';
import Link from 'next/link';

type Opportunity = {
  id: string;
  title: string;
  value: number;
  stage: 'Discovery' | 'Proposal' | 'Won' | 'Lost';
  ownerId: string;
  leadId: string;
};

export default function OpportunitiesPage() {
  const [opps, setOpps] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  const [form, setForm] = useState({ id: '', title: '', value: 0, stage: 'Discovery' as Opportunity['stage'] });
  const [saving, setSaving] = useState(false);

  async function fetchOpps() {
    setLoading(true);
    try {
      const res = await fetch('/api/opportunities');
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Failed to load opportunities');
      setOpps(data);
    } catch (e: any) {
      setError(e.message || 'Failed to load opportunities');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchOpps(); }, []);

  function startEdit(o: Opportunity) {
    setForm({ id: o.id, title: o.title, value: o.value, stage: o.stage });
  }

  function resetForm() {
    setForm({ id: '', title: '', value: 0, stage: 'Discovery' });
  }

  async function submitForm(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const method = form.id ? 'PUT' : 'POST';
      const url = form.id ? `/api/opportunities/${form.id}` : '/api/opportunities';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: form.title, value: Number(form.value), stage: form.stage }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Save failed');
      await fetchOpps();
      resetForm();
    } catch (e: any) {
      setError(e.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  }

  async function removeOpp(id: string) {
    if (!confirm('Delete this opportunity?')) return;
    const res = await fetch(`/api/opportunities/${id}`, { method: 'DELETE' });
    if (res.ok) fetchOpps();
  }

  const filtered = opps.filter(o => {
    const q = query.toLowerCase();
    return (
      o.title.toLowerCase().includes(q) ||
      String(o.value).includes(q) ||
      o.stage.toLowerCase().includes(q)
    );
  });

  const counts = {
    Discovery: opps.filter(o => o.stage === 'Discovery').length,
    Proposal: opps.filter(o => o.stage === 'Proposal').length,
    Won: opps.filter(o => o.stage === 'Won').length,
    Lost: opps.filter(o => o.stage === 'Lost').length,
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <h1 className="text-xl font-semibold tracking-tight text-gray-900">Opportunities</h1>
          <nav className="flex items-center gap-4 text-sm text-gray-900">
            <Link href="/leads" className="text-gray-900 hover:text-gray-900">Leads</Link>
            <Link href="/opportunities" className="text-gray-900">Opportunities</Link>
            <button onClick={async () => { await fetch('/api/auth/logout', { method: 'POST' }); location.href = '/login'; }} className="text-gray-900 hover:text-gray-900">Logout</button>
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl shadow p-4 flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Discovery</p>
              <p className="text-2xl font-semibold text-gray-900">{counts.Discovery}</p>
            </div>
            <span className="px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-700">Discovery</span>
          </div>
          <div className="bg-white rounded-xl shadow p-4 flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Proposal</p>
              <p className="text-2xl font-semibold text-gray-900">{counts.Proposal}</p>
            </div>
            <span className="px-2 py-1 rounded-full text-xs font-medium bg-indigo-100 text-indigo-700">Proposal</span>
          </div>
          <div className="bg-white rounded-xl shadow p-4 flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Won</p>
              <p className="text-2xl font-semibold text-gray-900">{counts.Won}</p>
            </div>
            <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">Won</span>
          </div>
          <div className="bg-white rounded-xl shadow p-4 flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Lost</p>
              <p className="text-2xl font-semibold text-gray-900">{counts.Lost}</p>
            </div>
            <span className="px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700">Lost</span>
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="relative w-full md:w-80">
            <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search opportunities..." className="w-full border border-gray-200 focus:border-gray-400 outline-none rounded-lg pl-3 pr-3 py-2 bg-white text-gray-900 placeholder-gray-500" />
          </div>
          <div className="bg-white rounded-xl shadow p-4 w-full md:w-auto">
            <form onSubmit={submitForm} className="grid grid-cols-1 md:grid-cols-5 gap-3 items-end">
              <div className="md:col-span-2">
                <label className="block text-sm mb-1 text-gray-700">Title</label>
                <input className="w-full border border-gray-200 focus:border-gray-400 outline-none px-3 py-2 rounded-lg text-gray-900 placeholder-gray-500" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required />
              </div>
              <div>
                <label className="block text-sm mb-1 text-gray-700">Value</label>
                <input className="w-full border border-gray-200 focus:border-gray-400 outline-none px-3 py-2 rounded-lg text-gray-900 placeholder-gray-500" type="number" min={0} value={form.value} onChange={e => setForm({ ...form, value: Number(e.target.value) })} required />
              </div>
              <div>
                <label className="block text-sm mb-1 text-gray-700">Stage</label>
                <select className="w-full border border-gray-200 focus:border-gray-400 outline-none px-3 py-2 rounded-lg text-gray-900" value={form.stage} onChange={e => setForm({ ...form, stage: e.target.value as Opportunity['stage'] })}>
                  <option>Discovery</option>
                  <option>Proposal</option>
                  <option>Won</option>
                  <option>Lost</option>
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
                  <th className="text-left p-3">Title</th>
                  <th className="text-left p-3">Value</th>
                  <th className="text-left p-3">Stage</th>
                  <th className="text-left p-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(o => (
                  <tr key={o.id} className="border-t">
                    <td className="p-3 text-gray-900">{o.title}</td>
                    <td className="p-3 text-gray-900">{o.value}</td>
                    <td className="p-3 text-gray-900">
                      {o.stage === 'Discovery' && (
                        <span className="px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-700">Discovery</span>
                      )}
                      {o.stage === 'Proposal' && (
                        <span className="px-2 py-1 rounded-full text-xs font-medium bg-indigo-100 text-indigo-700">Proposal</span>
                      )}
                      {o.stage === 'Won' && (
                        <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">Won</span>
                      )}
                      {o.stage === 'Lost' && (
                        <span className="px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700">Lost</span>
                      )}
                    </td>
                    <td className="p-3 flex gap-3 text-blue-600">
                      <button onClick={() => startEdit(o)} className="hover:underline">Edit</button>
                      <button onClick={() => removeOpp(o.id)} className="hover:underline">Delete</button>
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


