import { useState, useEffect } from 'react';
import API from '../api/axios';

export default function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCreateUser, setShowCreateUser] = useState(false);
  const [showAssignRole, setShowAssignRole] = useState(false);
  const [newUser, setNewUser] = useState({
    username: '', email: '', password: '',
    first_name: '', last_name: ''
  });
  const [roleAssignment, setRoleAssignment] = useState({
    user_id: '', group_name: 'User'
  });
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    fetchUsers();
    fetchRoles();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await API.get('/users/');
      setUsers(res.data.results || res.data);
    } catch (err) {
      setError('Failed to fetch users');
    }
  };

  const fetchRoles = async () => {
    try {
      const res = await API.get('/roles/');
      setRoles(res.data);
    } catch (err) {
      setError('Failed to fetch roles');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      await API.post('/users/', newUser);
      setSuccessMsg('User created successfully');
      setShowCreateUser(false);
      setNewUser({ username: '', email: '', password: '', first_name: '', last_name: '' });
      fetchUsers();
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      setError(err.response?.data?.detail || JSON.stringify(err.response?.data) || 'Failed to create user');
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleAssignRole = async (e) => {
    e.preventDefault();
    try {
      await API.post('/roles/assign/', {
        user_id: parseInt(roleAssignment.user_id),
        group_name: roleAssignment.group_name
      });
      setSuccessMsg('Role assigned successfully');
      setShowAssignRole(false);
      setRoleAssignment({ user_id: '', group_name: 'User' });
      fetchUsers();
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      setError(err.response?.data?.detail || JSON.stringify(err.response?.data) || 'Failed to assign role');
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleDeleteUser = async (userId, username) => {
    if (!window.confirm(`Delete user "${username}"?`)) return;
    try {
      await API.delete(`/users/${userId}/`);
      setSuccessMsg(`User "${username}" deleted`);
      fetchUsers();
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      setError('Failed to delete user');
      setTimeout(() => setError(''), 3000);
    }
  };

  if (loading) return <div className="text-center py-8 text-gray-500">Loading...</div>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Admin Dashboard</h1>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-600 text-sm rounded-md">
          {error}
        </div>
      )}
      {successMsg && (
        <div className="p-3 bg-green-50 border border-green-200 text-green-600 text-sm rounded-md">
          {successMsg}
        </div>
      )}

      {/* Role Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {roles.map((role) => (
          <div key={role.id} className="bg-white p-4 rounded-lg shadow-sm border">
            <h3 className="font-semibold text-gray-700">{role.name}</h3>
            <p className="text-sm text-gray-500">{role.user_count} member(s)</p>
          </div>
        ))}
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <button
          onClick={() => setShowCreateUser(!showCreateUser)}
          className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition text-sm"
        >
          + Create User
        </button>
        <button
          onClick={() => setShowAssignRole(!showAssignRole)}
          className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition text-sm"
        >
          Assign Role
        </button>
      </div>

      {/* Create User Form */}
      {showCreateUser && (
        <form onSubmit={handleCreateUser} className="bg-white p-4 rounded-lg shadow-sm border space-y-3">
          <h3 className="font-semibold text-gray-700">Create New User</h3>
          <div className="grid grid-cols-2 gap-3">
            <input type="text" placeholder="Username" required value={newUser.username}
              onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
              className="px-3 py-2 border rounded-md text-sm" />
            <input type="email" placeholder="Email" required value={newUser.email}
              onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
              className="px-3 py-2 border rounded-md text-sm" />
            <input type="password" placeholder="Password" required value={newUser.password}
              onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
              className="px-3 py-2 border rounded-md text-sm" />
            <input type="text" placeholder="First Name" value={newUser.first_name}
              onChange={(e) => setNewUser({ ...newUser, first_name: e.target.value })}
              className="px-3 py-2 border rounded-md text-sm" />
            <input type="text" placeholder="Last Name" value={newUser.last_name}
              onChange={(e) => setNewUser({ ...newUser, last_name: e.target.value })}
              className="px-3 py-2 border rounded-md text-sm" />
          </div>
          <div className="flex gap-2">
            <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded-md text-sm hover:bg-green-700">
              Create
            </button>
            <button type="button" onClick={() => setShowCreateUser(false)}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md text-sm hover:bg-gray-300">
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Assign Role Form */}
      {showAssignRole && (
        <form onSubmit={handleAssignRole} className="bg-white p-4 rounded-lg shadow-sm border space-y-3">
          <h3 className="font-semibold text-gray-700">Assign Role</h3>
          <div className="flex gap-3">
            <select value={roleAssignment.user_id}
              onChange={(e) => setRoleAssignment({ ...roleAssignment, user_id: e.target.value })}
              required className="px-3 py-2 border rounded-md text-sm flex-1">
              <option value="">Select User</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>{u.username}</option>
              ))}
            </select>
            <select value={roleAssignment.group_name}
              onChange={(e) => setRoleAssignment({ ...roleAssignment, group_name: e.target.value })}
              required className="px-3 py-2 border rounded-md text-sm">
              <option value="Admin">Admin</option>
              <option value="User">User</option>
            </select>
          </div>
          <div className="flex gap-2">
            <button type="submit" className="px-4 py-2 bg-purple-600 text-white rounded-md text-sm hover:bg-purple-700">
              Assign
            </button>
            <button type="button" onClick={() => setShowAssignRole(false)}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md text-sm hover:bg-gray-300">
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Users Table */}
      <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">ID</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Username</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Email</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Name</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Status</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {users.map((u) => (
              <tr key={u.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-sm text-gray-700">{u.id}</td>
                <td className="px-4 py-3 text-sm font-medium text-gray-800">{u.username}</td>
                <td className="px-4 py-3 text-sm text-gray-600">{u.email}</td>
                <td className="px-4 py-3 text-sm text-gray-600">{u.first_name} {u.last_name}</td>
                <td className="px-4 py-3 text-sm">
                  <span className={`px-2 py-0.5 rounded-full text-xs ${u.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {u.is_active ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-4 py-3 text-sm">
                  <button onClick={() => handleDeleteUser(u.id, u.username)}
                    className="text-red-600 hover:text-red-800 transition">
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {users.length === 0 && (
              <tr><td colSpan="6" className="px-4 py-8 text-center text-gray-400 text-sm">No users found</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
