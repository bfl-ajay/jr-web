import React, { useState } from 'react';
import Navigation from '../components/Navigation';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { schedulesAPI, reportsAPI } from '../services/api';

export default function Schedules() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ 
    reportId: '', 
    cronExpression: '0 9 * * *',
    exportFormat: 'pdf',
    recipientEmails: ''
  });
  const [editingId, setEditingId] = useState(null);

  const { data: schedules = [], isLoading: schedulesLoading } = useQuery('schedules', () =>
    schedulesAPI.getAll().then(res => res.data)
  );

  const { data: reports = [] } = useQuery('reports', () =>
    reportsAPI.getAll().then(res => res.data)
  );

  const createMutation = useMutation(
    (data) => editingId ? schedulesAPI.update(editingId, data) : schedulesAPI.create(data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('schedules');
        setFormData({ reportId: '', cronExpression: '0 9 * * *', exportFormat: 'pdf', recipientEmails: '' });
        setShowForm(false);
        setEditingId(null);
      },
    }
  );

  const deleteMutation = useMutation((id) => schedulesAPI.delete(id), {
    onSuccess: () => queryClient.invalidateQueries('schedules'),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    createMutation.mutate({
      ...formData,
      reportId: parseInt(formData.reportId)
    });
  };

  const handleEdit = (schedule) => {
    setFormData(schedule);
    setEditingId(schedule.id);
    setShowForm(true);
  };

  const handleCancel = () => {
    setFormData({ reportId: '', cronExpression: '0 9 * * *', exportFormat: 'pdf', recipientEmails: '' });
    setEditingId(null);
    setShowForm(false);
  };

  const getReportName = (reportId) => {
    const report = reports.find(r => r.id === reportId);
    return report ? report.name : `Report #${reportId}`;
  };

  const cronExamples = [
    { label: 'Every day at 9 AM', value: '0 9 * * *' },
    { label: 'Every Monday at 9 AM', value: '0 9 * * 1' },
    { label: 'Every 1st of month at 9 AM', value: '0 9 1 * *' },
    { label: 'Every hour', value: '0 * * * *' },
  ];

  return (
    <div>
      <Navigation />
      <div className="max-w-7xl mx-auto py-12 px-4">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold">Report Schedules</h1>
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            {showForm ? 'Cancel' : 'Create Schedule'}
          </button>
        </div>

        {showForm && (
          <div className="bg-white rounded-lg shadow p-6 mb-8">
            <h2 className="text-2xl font-bold mb-4">{editingId ? 'Edit Schedule' : 'Create New Schedule'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Report</label>
                <select
                  value={formData.reportId}
                  onChange={(e) => setFormData({ ...formData, reportId: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">Select a report</option>
                  {reports.map(report => (
                    <option key={report.id} value={report.id}>{report.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Cron Expression</label>
                <input
                  type="text"
                  value={formData.cronExpression}
                  onChange={(e) => setFormData({ ...formData, cronExpression: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 font-mono"
                  placeholder="0 9 * * *"
                  required
                />
                <p className="text-xs text-gray-500 mt-2">Format: minute hour day month weekday (e.g., 0 9 * * * = 9 AM daily)</p>
                <div className="mt-2 space-y-1">
                  {cronExamples.map((example) => (
                    <button
                      key={example.value}
                      type="button"
                      onClick={() => setFormData({ ...formData, cronExpression: example.value })}
                      className="text-xs text-blue-600 hover:underline"
                    >
                      {example.label} ({example.value})
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Export Format</label>
                <select
                  value={formData.exportFormat}
                  onChange={(e) => setFormData({ ...formData, exportFormat: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="pdf">PDF</option>
                  <option value="excel">Excel</option>
                  <option value="html">HTML</option>
                  <option value="csv">CSV</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Recipient Emails (comma-separated)</label>
                <input
                  type="text"
                  value={formData.recipientEmails}
                  onChange={(e) => setFormData({ ...formData, recipientEmails: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="user@example.com, admin@example.com"
                />
              </div>
              <div className="flex gap-4">
                <button
                  type="submit"
                  disabled={createMutation.isLoading}
                  className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
                >
                  {createMutation.isLoading ? 'Saving...' : editingId ? 'Update' : 'Create'}
                </button>
                <button
                  type="button"
                  onClick={handleCancel}
                  className="bg-gray-300 text-gray-700 px-4 py-2 rounded hover:bg-gray-400"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {schedulesLoading && <p className="text-center text-gray-600">Loading schedules...</p>}

        <div className="overflow-x-auto">
          <table className="w-full bg-white rounded-lg shadow">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Report</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Cron Expression</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Format</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Recipients</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Enabled</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {schedules.map((schedule) => (
                <tr key={schedule.id} className="hover:bg-gray-50">
                  <td className="px-6 py-3">{getReportName(schedule.reportId)}</td>
                  <td className="px-6 py-3 font-mono text-sm">{schedule.cronExpression}</td>
                  <td className="px-6 py-3">{schedule.exportFormat}</td>
                  <td className="px-6 py-3 text-sm">{schedule.recipientEmails || '-'}</td>
                  <td className="px-6 py-3">
                    <span className={`px-2 py-1 rounded text-sm ${schedule.enabled ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                      {schedule.enabled ? '✓ Enabled' : '✗ Disabled'}
                    </span>
                  </td>
                  <td className="px-6 py-3 flex gap-2">
                    <button
                      onClick={() => handleEdit(schedule)}
                      className="bg-blue-500 text-white px-3 py-1 rounded text-sm hover:bg-blue-600"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => deleteMutation.mutate(schedule.id)}
                      disabled={deleteMutation.isLoading}
                      className="bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600 disabled:opacity-50"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {schedules.length === 0 && !schedulesLoading && (
          <div className="text-center text-gray-600 py-12">
            <p>No schedules configured. Create one to automate report generation!</p>
          </div>
        )}
      </div>
    </div>
  );
}
