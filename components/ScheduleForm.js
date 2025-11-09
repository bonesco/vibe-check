'use client';

import { useState } from 'react';
import { calculateNextRun } from '@/lib/utils';

export default function ScheduleForm({ surveys, clients, onSubmit, onCancel }) {
  const [formData, setFormData] = useState({
    survey_id: '',
    client_ids: [],
    frequency: 'Weekly',
    day_of_week: 'Monday',
    time: '09:00',
    status: 'Active',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleClientSelect = (e) => {
    const options = Array.from(e.target.selectedOptions, (option) => option.value);
    setFormData((prev) => ({ ...prev, client_ids: options }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Calculate next_run
    const next_run = calculateNextRun(
      formData.frequency,
      formData.day_of_week,
      formData.time
    );

    onSubmit({ ...formData, next_run });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Survey Selection */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Survey *
        </label>
        <select
          name="survey_id"
          required
          value={formData.survey_id}
          onChange={handleChange}
          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
        >
          <option value="">Select a survey</option>
          {surveys
            .filter((s) => s.status === 'Active')
            .map((survey) => (
              <option key={survey.id} value={survey.id}>
                {survey.survey_name}
              </option>
            ))}
        </select>
      </div>

      {/* Client Selection */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Clients * (Hold Ctrl/Cmd to select multiple)
        </label>
        <select
          multiple
          required
          value={formData.client_ids}
          onChange={handleClientSelect}
          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          size={5}
        >
          {clients
            .filter((c) => c.status === 'Active')
            .map((client) => (
              <option key={client.id} value={client.id}>
                {client.name} - {client.project || 'No project'}
              </option>
            ))}
        </select>
      </div>

      {/* Frequency */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Frequency
        </label>
        <select
          name="frequency"
          value={formData.frequency}
          onChange={handleChange}
          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
        >
          <option value="Weekly">Weekly</option>
          <option value="Bi-weekly">Bi-weekly</option>
          <option value="Monthly">Monthly</option>
          <option value="One-time">One-time</option>
        </select>
      </div>

      {/* Day of Week */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Day of Week
        </label>
        <select
          name="day_of_week"
          value={formData.day_of_week}
          onChange={handleChange}
          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
        >
          <option value="Monday">Monday</option>
          <option value="Tuesday">Tuesday</option>
          <option value="Wednesday">Wednesday</option>
          <option value="Thursday">Thursday</option>
          <option value="Friday">Friday</option>
          <option value="Saturday">Saturday</option>
          <option value="Sunday">Sunday</option>
        </select>
      </div>

      {/* Time */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Time (24-hour format)
        </label>
        <input
          type="time"
          name="time"
          value={formData.time}
          onChange={handleChange}
          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
        />
      </div>

      {/* Buttons */}
      <div className="flex justify-end space-x-3">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-4 py-2 bg-indigo-600 border border-transparent rounded-md text-sm font-medium text-white hover:bg-indigo-700"
        >
          Create Schedule
        </button>
      </div>
    </form>
  );
}
