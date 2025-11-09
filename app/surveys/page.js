'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import DashboardLayout from '@/components/DashboardLayout';
import SurveyForm from '@/components/SurveyForm';

export default function SurveysPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [surveys, setSurveys] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingSurvey, setEditingSurvey] = useState(null);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, router]);

  useEffect(() => {
    if (status === 'authenticated') {
      fetchSurveys();
    }
  }, [status]);

  const fetchSurveys = async () => {
    try {
      const res = await fetch('/api/airtable/surveys');
      const data = await res.json();
      setSurveys(data);
    } catch (error) {
      console.error('Error fetching surveys:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (survey) => {
    setEditingSurvey(survey);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this survey?')) return;

    try {
      await fetch(`/api/airtable/surveys?id=${id}`, { method: 'DELETE' });
      fetchSurveys();
    } catch (error) {
      console.error('Error deleting survey:', error);
    }
  };

  const handleSubmit = async (formData) => {
    try {
      if (editingSurvey) {
        // Update
        await fetch('/api/airtable/surveys', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: editingSurvey.id, ...formData }),
        });
      } else {
        // Create
        await fetch('/api/airtable/surveys', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        });
      }

      setShowModal(false);
      setEditingSurvey(null);
      fetchSurveys();
    } catch (error) {
      console.error('Error saving survey:', error);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Active':
        return 'bg-green-100 text-green-800';
      case 'Draft':
        return 'bg-yellow-100 text-yellow-800';
      case 'Archived':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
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

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Surveys</h1>
            <p className="mt-1 text-sm text-gray-500">
              Create and manage survey templates
            </p>
          </div>
          <button
            onClick={() => {
              setEditingSurvey(null);
              setShowModal(true);
            }}
            className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
          >
            Create Survey
          </button>
        </div>

        {/* Surveys List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {surveys.length === 0 ? (
            <div className="col-span-3 text-center py-12 text-gray-500">
              No surveys yet. Create one to get started!
            </div>
          ) : (
            surveys.map((survey) => (
              <div
                key={survey.id}
                className="bg-white rounded-lg shadow p-6 hover:shadow-md transition-shadow"
              >
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">
                    {survey.survey_name}
                  </h3>
                  <span
                    className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(
                      survey.status
                    )}`}
                  >
                    {survey.status}
                  </span>
                </div>

                <div className="space-y-2 mb-4">
                  {survey.question_1 && (
                    <div className="text-sm">
                      <span className="font-medium text-gray-700">Q1:</span>
                      <span className="text-gray-600 ml-1">
                        {survey.question_1.substring(0, 50)}
                        {survey.question_1.length > 50 ? '...' : ''}
                      </span>
                    </div>
                  )}
                  {survey.question_2 && (
                    <div className="text-sm">
                      <span className="font-medium text-gray-700">Q2:</span>
                      <span className="text-gray-600 ml-1">
                        {survey.question_2.substring(0, 50)}
                        {survey.question_2.length > 50 ? '...' : ''}
                      </span>
                    </div>
                  )}
                  {survey.question_3 && (
                    <div className="text-sm">
                      <span className="font-medium text-gray-700">Q3:</span>
                      <span className="text-gray-600 ml-1">
                        {survey.question_3.substring(0, 50)}
                        {survey.question_3.length > 50 ? '...' : ''}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex justify-end space-x-2">
                  <button
                    onClick={() => handleEdit(survey)}
                    className="px-3 py-1 text-sm text-indigo-600 hover:text-indigo-900"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(survey.id)}
                    className="px-3 py-1 text-sm text-red-600 hover:text-red-900"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto">
            <div className="bg-white rounded-lg p-6 w-full max-w-2xl m-4">
              <h2 className="text-xl font-bold mb-4">
                {editingSurvey ? 'Edit Survey' : 'Create Survey'}
              </h2>
              <SurveyForm
                survey={editingSurvey}
                onSubmit={handleSubmit}
                onCancel={() => {
                  setShowModal(false);
                  setEditingSurvey(null);
                }}
              />
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
