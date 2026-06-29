import React, { useState } from 'react';
import Navigation from '../components/Navigation';
import ReportDesignerPro from '../components/ReportDesignerPro';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { reportsAPI } from '../services/api';

export default function Reports() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const { data: reports = [], isLoading, isError, error } = useQuery('reports', () =>
    reportsAPI.getAll().then(res => res.data)
  );

  const createMutation = useMutation(
    (data) => editingId ? reportsAPI.update(editingId, data) : reportsAPI.create(data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('reports');
        setShowForm(false);
        setEditingId(null);
      },
    }
  );

  const deleteMutation = useMutation((id) => reportsAPI.delete(id), {
    onSuccess: () => queryClient.invalidateQueries('reports'),
  });

  const handleEdit = (report) => {
    setEditingId(report.id);
    setShowForm(true);
  };

  const handleCancel = () => {
    setEditingId(null);
    setShowForm(false);
  };

  const handleSaveReport = (data) => {
    createMutation.mutate(data);
  };

  return (
    <div>
      <Navigation />
      <div className="max-w-7xl mx-auto py-12 px-4">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold">Reports</h1>
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            {showForm ? 'Cancel' : 'Create Report'}
          </button>
        </div>

        {showForm && (
          <div className="bg-white rounded-lg shadow mb-8 overflow-hidden" style={{ height: '90vh' }}>
            <ReportDesignerPro
              initialData={editingId ? reports.find(r => r.id === editingId) : null}
              onSave={(data) => {
                handleSaveReport(data);
              }}
              onCancel={handleCancel}
              isLoading={createMutation.isLoading}
            />
          </div>
        )}

        {isLoading && <p className="text-center text-gray-600">Loading reports...</p>}
        {isError && <p className="text-center text-red-600">Error: {error?.message}</p>}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {reports.map((report) => (
            <div key={report.id} className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold mb-2">{report.name}</h3>
              <p className="text-gray-600 text-sm mb-4">{report.description || 'No description'}</p>
              <div className="flex gap-2">
                <button
                  onClick={() => handleEdit(report)}
                  className="flex-1 bg-blue-500 text-white px-3 py-2 rounded text-sm hover:bg-blue-600"
                >
                  Edit
                </button>
                <button
                  onClick={() => deleteMutation.mutate(report.id)}
                  disabled={deleteMutation.isLoading}
                  className="flex-1 bg-red-500 text-white px-3 py-2 rounded text-sm hover:bg-red-600 disabled:opacity-50"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>

        {reports.length === 0 && !isLoading && (
          <div className="text-center text-gray-600 py-12">
            <p>No reports yet. Create your first report to get started!</p>
          </div>
        )}
      </div>
    </div>
  );
}
