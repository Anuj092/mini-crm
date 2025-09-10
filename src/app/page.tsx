import { redirect } from 'next/navigation';
import { getTokenFromRequest, verifyToken } from '@/lib/auth';

export default async function Home() {
  const token = getTokenFromRequest();
  const payload = token ? verifyToken(token) : null;
  redirect(payload ? '/leads' : '/login');
}
