'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter, useParams } from 'next/navigation';
import DashboardLayout from '@/components/DashboardLayout';
import ResponseTable from '@/components/ResponseTable';

export default function SurveyDetailPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const params = useParams();
  const [loading, setLoading] = useState(true);
  const [survey, setSurvey] = useState(null);
  const [responses, setResponses] = useState([]);
  const [clients, setClients] = useState([]);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, router]);

  useEffect(() => {
    if (status === 'authenticated' && params.id) {
      fetchData();
    }
  }, [status, params.id]);

  const fetchData = async () => {
    try {
      const [surveyRes, responsesRes, clientsRes] = await Promise.all([
        fetch(`/api/airtable/surveys?id=${params.id}`),
        fetch(`/api/airtable/responses?survey_id=${params.id}`),
        fetch('/api/airtable/clients'),
      ]);

      const surveyData = await surveyRes.json();
      const responsesData = await responsesRes.json();
      const clientsData = await clientsRes.json();

      setSurvey(surveyData);
      setResponses(responsesData);
      setClients(clientsData);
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

  if (!session || !survey) {
    return null;
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <button
            onClick={() => router.push('/surveys')}
            className="text-indigo-600 hover:text-indigo-900 mb-4"
          >
            ← Back to Surveys
          </button>
          <h1 className="text-3xl font-bold text-gray-900">
            {survey.survey_name}
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {responses.length} responses received
          </p>
        </div>

        {/* Survey Details */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Questions</h2>
          <div className="space-y-4">
            {survey.question_1 && (
              <div>
                <p className="font-medium text-gray-700">
                  Question 1 ({survey.question_1_type}):
                </p>
                <p className="text-gray-600">{survey.question_1}</p>
              </div>
            )}
            {survey.question_2 && (
              <div>
                <p className="font-medium text-gray-700">
                  Question 2 ({survey.question_2_type}):
                </p>
                <p className="text-gray-600">{survey.question_2}</p>
              </div>
            )}
            {survey.question_3 && (
              <div>
                <p className="font-medium text-gray-700">
                  Question 3 ({survey.question_3_type}):
                </p>
                <p className="text-gray-600">{survey.question_3}</p>
              </div>
            )}
          </div>
        </div>

        {/* Responses */}
        <div>
          <h2 className="text-xl font-semibold mb-4">Responses</h2>
          <ResponseTable
            responses={responses}
            clients={clients}
            surveys={[survey]}
          />
        </div>
      </div>
    </DashboardLayout>
  );
}
