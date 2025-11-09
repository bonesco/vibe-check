'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import DashboardLayout from '@/components/DashboardLayout';
import StatsCard from '@/components/StatsCard';
import ResponseTable from '@/components/ResponseTable';
import { calculateStats } from '@/lib/utils';

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [clients, setClients] = useState([]);
  const [surveys, setSurveys] = useState([]);
  const [responses, setResponses] = useState([]);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, router]);

  useEffect(() => {
    if (status === 'authenticated') {
      fetchData();
    }
  }, [status]);

  const fetchData = async () => {
    try {
      const [clientsRes, surveysRes, responsesRes] = await Promise.all([
        fetch('/api/airtable/clients'),
        fetch('/api/airtable/surveys'),
        fetch('/api/airtable/responses'),
      ]);

      const clientsData = await clientsRes.json();
      const surveysData = await surveysRes.json();
      const responsesData = await responsesRes.json();

      setClients(clientsData);
      setSurveys(surveysData);
      setResponses(responsesData);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  if (!session) {
    return null;
  }

  // Calculate stats
  const activeClients = clients.filter((c) => c.status === 'Active').length;
  const totalSurveys = surveys.length;
  const stats = calculateStats(responses);
  const recentResponses = responses.slice(0, 10);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="mt-1 text-sm text-gray-500">
            Overview of your client feedback
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatsCard
            title="Active Clients"
            value={activeClients}
            subtitle={`${clients.length} total`}
            icon="👥"
            color="blue"
          />
          <StatsCard
            title="Total Responses"
            value={stats.total}
            subtitle="All time"
            icon="📊"
            color="green"
          />
          <StatsCard
            title="Response Rate"
            value={`${stats.responseRate}%`}
            subtitle="This week"
            icon="📈"
            color="purple"
          />
          <StatsCard
            title="Active Surveys"
            value={surveys.filter((s) => s.status === 'Active').length}
            subtitle={`${totalSurveys} total`}
            icon="📝"
            color="yellow"
          />
        </div>

        {/* Sentiment Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatsCard
            title="Positive Responses"
            value={stats.positive}
            subtitle={`${stats.total > 0 ? Math.round((stats.positive / stats.total) * 100) : 0}%`}
            icon="😊"
            color="green"
          />
          <StatsCard
            title="Neutral Responses"
            value={stats.neutral}
            subtitle={`${stats.total > 0 ? Math.round((stats.neutral / stats.total) * 100) : 0}%`}
            icon="😐"
            color="yellow"
          />
          <StatsCard
            title="Negative Responses"
            value={stats.negative}
            subtitle={`${stats.total > 0 ? Math.round((stats.negative / stats.total) * 100) : 0}%`}
            icon="😟"
            color="red"
          />
        </div>

        {/* Recent Responses */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-gray-900">
              Recent Responses
            </h2>
          </div>
          <ResponseTable
            responses={recentResponses}
            clients={clients}
            surveys={surveys}
          />
        </div>
      </div>
    </DashboardLayout>
  );
}
