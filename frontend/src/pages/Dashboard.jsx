import React from 'react';
import Navigation from '../components/Navigation';

export default function Dashboard() {
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  return (
    <div>
      <Navigation />
      <div className="max-w-7xl mx-auto py-12 px-4">
        <h1 className="text-4xl font-bold mb-8">Welcome, {user.username}!</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-2xl font-bold text-blue-600 mb-2">📄</h2>
            <h3 className="text-lg font-semibold">Create Reports</h3>
            <p className="text-gray-600 text-sm mt-2">Design and manage your JasperReports</p>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-2xl font-bold text-green-600 mb-2">🗄️</h2>
            <h3 className="text-lg font-semibold">Data Sources</h3>
            <p className="text-gray-600 text-sm mt-2">Configure database connections</p>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-2xl font-bold text-purple-600 mb-2">📅</h2>
            <h3 className="text-lg font-semibold">Schedule Reports</h3>
            <p className="text-gray-600 text-sm mt-2">Automate report generation</p>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-2xl font-bold text-orange-600 mb-2">📊</h2>
            <h3 className="text-lg font-semibold">Export & Share</h3>
            <p className="text-gray-600 text-sm mt-2">PDF, Excel, HTML formats</p>
          </div>
        </div>

        <div className="mt-12 bg-blue-50 rounded-lg p-8">
          <h2 className="text-2xl font-bold mb-4">Getting Started</h2>
          <ul className="space-y-2 text-gray-700">
            <li>✓ Navigate to the <strong>Reports</strong> section to create your first report</li>
            <li>✓ Set up <strong>Data Sources</strong> to connect to your databases</li>
            <li>✓ Design reports using the visual editor</li>
            <li>✓ Schedule recurring reports with <strong>Schedules</strong></li>
            <li>✓ Export reports in various formats (PDF, Excel, HTML, CSV)</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
