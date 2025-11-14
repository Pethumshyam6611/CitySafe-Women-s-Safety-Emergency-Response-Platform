import { useEffect, useState } from 'react';
import { AlertCircle, MapPin, Users, TrendingUp } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { incidentAPI, aiAPI, notificationAPI } from '../services/api';

const DashboardPage = () => {
  const [stats, setStats] = useState({
    activeIncidents: 0,
    trustedContacts: 0,
    nearbyAlerts: 0,
    safetyScore: 85
  });

  const { data: recentIncidents } = useQuery({
    queryKey: ['myIncidents'],
    queryFn: async () => {
      const response = await incidentAPI.getMyIncidents({ limit: 5 });
      return response.data.data;
    }
  });

  const { data: unreadCount } = useQuery({
    queryKey: ['unreadNotifications'],
    queryFn: async () => {
      const response = await notificationAPI.getUnreadCount();
      return response.data.data.count;
    }
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Safety Dashboard</h1>
        <p className="text-gray-600 mt-2">Monitor your safety status and recent activity</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Active Incidents</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.activeIncidents}</p>
            </div>
            <div className="p-3 bg-danger-100 rounded-lg">
              <AlertCircle className="h-8 w-8 text-danger-600" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Trusted Contacts</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.trustedContacts}</p>
            </div>
            <div className="p-3 bg-primary-100 rounded-lg">
              <Users className="h-8 w-8 text-primary-600" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Nearby Alerts</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{unreadCount || 0}</p>
            </div>
            <div className="p-3 bg-teal-100 rounded-lg">
              <MapPin className="h-8 w-8 text-teal-600" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Safety Score</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.safetyScore}%</p>
            </div>
            <div className="p-3 bg-green-100 rounded-lg">
              <TrendingUp className="h-8 w-8 text-green-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button className="btn btn-danger">
            <AlertCircle className="h-5 w-5 mr-2" />
            SOS Alert
          </button>
          <button className="btn btn-primary">
            <MapPin className="h-5 w-5 mr-2" />
            View Hotspots
          </button>
          <button className="btn btn-secondary">
            <Users className="h-5 w-5 mr-2" />
            Manage Contacts
          </button>
          <button className="btn btn-outline">
            <TrendingUp className="h-5 w-5 mr-2" />
            Safety Tips
          </button>
        </div>
      </div>

      {/* Recent Incidents */}
      <div className="card">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Activity</h2>
        {recentIncidents && recentIncidents.length > 0 ? (
          <div className="space-y-4">
            {recentIncidents.map((incident: any) => (
              <div key={incident._id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900 capitalize">{incident.type}</p>
                  <p className="text-sm text-gray-600">
                    {new Date(incident.timestamp).toLocaleDateString()}
                  </p>
                </div>
                <span className={`badge ${
                  incident.status === 'active' ? 'badge-danger' :
                  incident.status === 'resolved' ? 'badge-success' :
                  'badge-warning'
                }`}>
                  {incident.status}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-600">No recent incidents</p>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;
