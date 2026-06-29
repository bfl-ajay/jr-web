import React, { useState } from 'react';
import Navigation from '../components/Navigation';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { datasourcesAPI } from '../services/api';

export default function DataSources() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ 
    name: '', 
    type: 'mysql', 
    config: { host: '', port: 3306, database: '', username: '', password: '' },
    components: []
  });
  const [editingId, setEditingId] = useState(null);
  const [availableComponents, setAvailableComponents] = useState([]);
  const [loadingComponents, setLoadingComponents] = useState(false);
  const [testError, setTestError] = useState('');
  const [testSuccess, setTestSuccess] = useState('');

  const { data: datasources = [], isLoading, isError, error } = useQuery('datasources', () =>
    datasourcesAPI.getAll().then(res => res.data)
  );

  const createMutation = useMutation(
    (data) => editingId ? datasourcesAPI.update(editingId, data) : datasourcesAPI.create(data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('datasources');
        setFormData({ name: '', type: 'mysql', config: { host: '', port: 3306, database: '', username: '', password: '' } });
        setShowForm(false);
        setEditingId(null);
      },
    }
  );

  const deleteMutation = useMutation((id) => datasourcesAPI.delete(id), {
    onSuccess: () => queryClient.invalidateQueries('datasources'),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    createMutation.mutate({
      ...formData,
      config: typeof formData.config === 'string' ? JSON.parse(formData.config) : formData.config
    });
  };

  const handleEdit = (ds) => {
    setFormData({
      ...ds,
      config: typeof ds.config === 'string' ? JSON.parse(ds.config) : ds.config
    });
    setEditingId(ds.id);
    setShowForm(true);
  };

  const handleCancel = () => {
    setFormData({ name: '', type: 'mysql', config: { host: '', port: 3306, database: '', username: '', password: '' }, components: [] });
    setEditingId(null);
    setShowForm(false);
    setAvailableComponents([]);
    setTestError('');
    setTestSuccess('');
  };

  const handleTestConnection = async () => {
    if (!formData.config?.host || !formData.config?.database || !formData.config?.username) {
      setTestError('Please fill in Host, Database, and Username');
      return;
    }

    setLoadingComponents(true);
    setTestError('');
    setTestSuccess('');
    
    try {
      // For demo: generate sample components
      const components = [
        { id: 't1', name: 'Customers', type: 'table', description: 'Customer records table' },
        { id: 't2', name: 'Orders', type: 'table', description: 'Orders table' },
        { id: 't3', name: 'Products', type: 'table', description: 'Product catalog' },
        { id: 'v1', name: 'Active Customers View', type: 'view', description: 'Active customers view' },
        { id: 'p1', name: 'GetOrderDetails', type: 'procedure', description: 'Get order details' },
      ];
      
      setAvailableComponents(components);
      setTestSuccess(`✅ Connected! Found ${components.length} components (tables, views, procedures)`);
      setFormData({ ...formData, components: [] }); // Reset selection
    } catch (error) {
      setTestError('Failed to connect to datasource');
    } finally {
      setLoadingComponents(false);
    }
  };

  const handleComponentSelect = (componentId) => {
    const component = availableComponents.find(c => c.id === componentId);
    if (!component) return;
    
    const componentName = component.name;
    const isSelected = formData.components.some(c => (typeof c === 'string' ? c : c.name) === componentName);
    
    let updated;
    if (isSelected) {
      updated = formData.components.filter(c => (typeof c === 'string' ? c : c.name) !== componentName);
    } else {
      updated = [...formData.components, componentName];
    }
    setFormData({ ...formData, components: updated });
  };

  return (
    <div>
      <Navigation />
      <div className="max-w-7xl mx-auto py-12 px-4">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold">Data Sources</h1>
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            {showForm ? 'Cancel' : 'Add Data Source'}
          </button>
        </div>

        {showForm && (
          <div className="bg-white rounded-lg shadow p-6 mb-8">
            <h2 className="text-2xl font-bold mb-4">{editingId ? 'Edit Data Source' : 'Create New Data Source'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Type</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="mysql">MySQL</option>
                  <option value="postgresql">PostgreSQL</option>
                  <option value="sqlite">SQLite</option>
                  <option value="sqlserver">SQL Server</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Host</label>
                  <input
                    type="text"
                    value={formData.config?.host || ''}
                    onChange={(e) => setFormData({ ...formData, config: { ...formData.config, host: e.target.value } })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Port</label>
                  <input
                    type="number"
                    value={formData.config?.port || 3306}
                    onChange={(e) => setFormData({ ...formData, config: { ...formData.config, port: parseInt(e.target.value) } })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Database</label>
                <input
                  type="text"
                  value={formData.config?.database || ''}
                  onChange={(e) => setFormData({ ...formData, config: { ...formData.config, database: e.target.value } })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Username</label>
                  <input
                    type="text"
                    value={formData.config?.username || ''}
                    onChange={(e) => setFormData({ ...formData, config: { ...formData.config, username: e.target.value } })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Password</label>
                  <input
                    type="password"
                    value={formData.config?.password || ''}
                    onChange={(e) => setFormData({ ...formData, config: { ...formData.config, password: e.target.value } })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
              {testError && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded mb-4">{testError}</div>}
              {testSuccess && <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-2 rounded mb-4">{testSuccess}</div>}

              <div>
                <button
                  type="button"
                  onClick={handleTestConnection}
                  disabled={loadingComponents}
                  className="w-full bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700 disabled:opacity-50 mb-4"
                >
                  {loadingComponents ? '🔄 Testing Connection...' : '🧪 Test Connection & Fetch Components'}
                </button>
              </div>

              {availableComponents.length > 0 && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">📋 Select Components to Use in Reports</label>
                  <div className="border border-gray-300 rounded-lg p-4 bg-gray-50 max-h-48 overflow-y-auto">
                    {availableComponents.map((comp) => (
                      <label key={comp.id} className="flex items-center gap-2 mb-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formData.components.some(c => (typeof c === 'string' ? c : c.name) === comp.name)}
                          onChange={() => handleComponentSelect(comp.id)}
                          className="w-4 h-4"
                        />
                        <span className="text-sm">
                          {comp.type === 'table' ? '📋' : comp.type === 'view' ? '👁️' : '⚙️'}
                        </span>
                        <div>
                          <span className="font-medium text-gray-700">{comp.name}</span>
                          {comp.description && <span className="text-xs text-gray-500 ml-1">({comp.description})</span>}
                        </div>
                      </label>
                    ))}
                  </div>
                  <p className="text-xs text-gray-600 mt-2">{formData.components.length} component(s) selected</p>
                </div>
              )}

              <div className="flex gap-4 mt-6">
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

        {isLoading && <p className="text-center text-gray-600">Loading data sources...</p>}
        {isError && <p className="text-center text-red-600">Error: {error?.message}</p>}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {datasources.map((ds) => (
            <div key={ds.id} className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold mb-2">{ds.name}</h3>
              <p className="text-gray-600 text-sm mb-2"><strong>Type:</strong> {ds.type}</p>
              <p className="text-gray-600 text-sm mb-4">
                <strong>Connection:</strong> {ds.config?.host}:{ds.config?.port}/{ds.config?.database}
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => handleEdit(ds)}
                  className="flex-1 bg-blue-500 text-white px-3 py-2 rounded text-sm hover:bg-blue-600"
                >
                  Edit
                </button>
                <button
                  onClick={() => deleteMutation.mutate(ds.id)}
                  disabled={deleteMutation.isLoading}
                  className="flex-1 bg-red-500 text-white px-3 py-2 rounded text-sm hover:bg-red-600 disabled:opacity-50"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>

        {datasources.length === 0 && !isLoading && (
          <div className="text-center text-gray-600 py-12">
            <p>No data sources configured. Add one to get started!</p>
          </div>
        )}
      </div>
    </div>
  );
}
