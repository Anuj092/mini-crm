"use client";
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<'rep' | 'manager' | 'admin'>('rep');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, role }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Signup failed');
      router.push('/leads');
    } catch (err: any) {
      setError(err.message || 'Signup failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white rounded-xl shadow-lg p-8 text-gray-900">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-semibold tracking-tight text-gray-900">Create an account</h1>
          <p className="text-gray-600 text-sm mt-1">Sign up to get started</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm mb-1 text-gray-900">Name</label>
            <input className="w-full border border-gray-200 focus:border-gray-400 outline-none px-3 py-2 rounded-lg text-gray-900 placeholder-gray-500" value={name} onChange={e => setName(e.target.value)} required />
          </div>
          <div>
            <label className="block text-sm mb-1 text-gray-900">Email</label>
            <input className="w-full border border-gray-200 focus:border-gray-400 outline-none px-3 py-2 rounded-lg text-gray-900 placeholder-gray-500" type="email" value={email} onChange={e => setEmail(e.target.value)} required />
          </div>
          <div>
            <label className="block text-sm mb-1 text-gray-900">Password</label>
            <input className="w-full border border-gray-200 focus:border-gray-400 outline-none px-3 py-2 rounded-lg text-gray-900 placeholder-gray-500" type="password" value={password} onChange={e => setPassword(e.target.value)} required />
          </div>
          <div>
            <label className="block text-sm mb-1 text-gray-900">Role</label>
            <select className="w-full border border-gray-200 focus:border-gray-400 outline-none px-3 py-2 rounded-lg text-gray-900" value={role} onChange={e => setRole(e.target.value as any)}>
              <option value="rep">Rep</option>
              <option value="manager">Manager</option>
            </select>
          </div>
          {error && <p className="text-red-600 text-sm">{error}</p>}
          <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 rounded-lg disabled:opacity-50" disabled={loading}>{loading ? 'Creating...' : 'Create account'}</button>
        </form>
        <div className="text-center mt-4">
          <a href="/login" className="text-sm text-gray-600 underline">Already have an account? Log in</a>
        </div>
      </div>
    </div>
  );
}


