import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function Navigation() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <nav className="bg-blue-600 text-white shadow">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/dashboard" className="text-xl font-bold">
              📊 Jasper Studio Web
            </Link>
          </div>
          <div className="flex items-center space-x-4">
            <Link to="/dashboard" className="hover:bg-blue-700 px-3 py-2 rounded">
              Dashboard
            </Link>
            <Link to="/reports" className="hover:bg-blue-700 px-3 py-2 rounded">
              Reports
            </Link>
            <Link to="/datasources" className="hover:bg-blue-700 px-3 py-2 rounded">
              Data Sources
            </Link>
            <Link to="/schedules" className="hover:bg-blue-700 px-3 py-2 rounded">
              Schedules
            </Link>
            <div className="border-l border-blue-400 pl-4">
              <span className="text-sm">{user.username}</span>
              <button
                onClick={handleLogout}
                className="ml-4 bg-red-500 hover:bg-red-600 px-3 py-2 rounded"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
