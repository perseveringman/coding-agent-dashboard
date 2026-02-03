import { getAllSessions } from '@/lib/agents';
import { MainLayout } from '@/components/dashboard/main-layout';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const sessions = await getAllSessions();
  
  return (
    <MainLayout initialSessions={sessions} />
  );
}
