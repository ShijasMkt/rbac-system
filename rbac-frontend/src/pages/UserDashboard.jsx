import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';

export default function UserDashboard() {
  const { user } = useAuth();
  const [permissions, setPermissions] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPermissions = async () => {
      try {
        const res = await API.get('/me/permissions/');
        setPermissions(res.data);
      } catch (err) {
        console.error('Failed to fetch permissions');
      } finally {
        setLoading(false);
      }
    };
    fetchPermissions();
  }, []);

  if (loading) return <div className="text-center py-8 text-gray-500">Loading...</div>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">My Dashboard</h1>

      {/* User Info Card */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h2 className="text-lg font-semibold text-gray-700 mb-4">Profile</h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <span className="text-sm text-gray-500">Username</span>
            <p className="text-gray-800 font-medium">{user?.username}</p>
          </div>
          <div>
            <span className="text-sm text-gray-500">Email</span>
            <p className="text-gray-800 font-medium">{user?.email || '—'}</p>
          </div>
          <div>
            <span className="text-sm text-gray-500">First Name</span>
            <p className="text-gray-800 font-medium">{user?.first_name || '—'}</p>
          </div>
          <div>
            <span className="text-sm text-gray-500">Last Name</span>
            <p className="text-gray-800 font-medium">{user?.last_name || '—'}</p>
          </div>
        </div>
      </div>

      {/* Permissions Card */}
      {permissions && (
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">My Permissions</h2>
          <div className="mb-3">
            <span className="text-sm text-gray-500">Groups</span>
            <div className="flex gap-2 mt-1">
              {permissions.groups.length > 0 ? (
                permissions.groups.map((g) => (
                  <span key={g} className="px-3 py-1 bg-indigo-100 text-indigo-700 text-sm rounded-full">
                    {g}
                  </span>
                ))
              ) : (
                <span className="text-gray-400 text-sm">No groups assigned</span>
              )}
            </div>
          </div>
          <div>
            <span className="text-sm text-gray-500">Permissions</span>
            <ul className="mt-1 space-y-1">
              {permissions.permissions.length > 0 ? (
                permissions.permissions.map((p) => (
                  <li key={p} className="text-sm text-gray-700 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>
                    {p}
                  </li>
                ))
              ) : (
                <li className="text-gray-400 text-sm">No extra permissions</li>
              )}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
