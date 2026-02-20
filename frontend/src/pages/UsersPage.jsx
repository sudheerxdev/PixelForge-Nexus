import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';

const createInitialForm = {
  name: '',
  email: '',
  password: '',
  role: 'DEVELOPER'
};

const UsersPage = () => {
  const { user, authorizedRequest } = useAuth();
  const [users, setUsers] = useState([]);
  const [createForm, setCreateForm] = useState(createInitialForm);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const payload = await authorizedRequest('/users');
      setUsers(payload.users || []);
    } catch (requestError) {
      setError(requestError.message || 'Unable to load users');
    } finally {
      setLoading(false);
    }
  }, [authorizedRequest]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleCreateUser = async (event) => {
    event.preventDefault();
    setError('');

    try {
      await authorizedRequest('/users', {
        method: 'POST',
        body: createForm
      });
      setCreateForm(createInitialForm);
      await loadUsers();
    } catch (requestError) {
      setError(requestError.message || 'Unable to create user');
    }
  };

  const handleUpdateRole = async (id, role) => {
    setError('');
    try {
      await authorizedRequest(`/users/${id}`, {
        method: 'PATCH',
        body: { role }
      });
      await loadUsers();
    } catch (requestError) {
      setError(requestError.message || 'Unable to update user');
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm('Delete this user?');
    if (!confirmed) {
      return;
    }

    setError('');
    try {
      await authorizedRequest(`/users/${id}`, {
        method: 'DELETE'
      });
      await loadUsers();
    } catch (requestError) {
      setError(requestError.message || 'Unable to delete user');
    }
  };

  const roleCounts = useMemo(() => {
    return users.reduce((acc, item) => {
      acc[item.role] = (acc[item.role] || 0) + 1;
      return acc;
    }, {});
  }, [users]);

  if (user?.role !== 'ADMIN') {
    return <p className="text-sm text-muted">Only administrators can access user management.</p>;
  }

  return (
    <div className="space-y-6">
      <header className="rounded-2xl border border-border bg-panel p-6 shadow-card">
        <h1 className="font-heading text-3xl">User Administration</h1>
        <p className="mt-2 text-sm text-muted">Create, edit roles, and remove accounts with strict RBAC.</p>
        <p className="mt-3 text-xs text-muted">
          Admins: {roleCounts.ADMIN || 0} • Leads: {roleCounts.PROJECT_LEAD || 0} • Developers: {roleCounts.DEVELOPER || 0}
        </p>
      </header>

      <section className="rounded-2xl border border-border bg-panel p-6 shadow-card">
        <h2 className="mb-4 font-heading text-2xl">Register User (Admin Only)</h2>
        <form onSubmit={handleCreateUser} className="grid gap-4 md:grid-cols-2">
          <label className="text-sm font-semibold">
            Full Name
            <input
              value={createForm.name}
              onChange={(event) => setCreateForm((prev) => ({ ...prev, name: event.target.value }))}
              className="mt-1 w-full rounded-xl border border-border bg-surface px-3 py-2"
              required
            />
          </label>

          <label className="text-sm font-semibold">
            Email
            <input
              type="email"
              value={createForm.email}
              onChange={(event) => setCreateForm((prev) => ({ ...prev, email: event.target.value }))}
              className="mt-1 w-full rounded-xl border border-border bg-surface px-3 py-2"
              required
            />
          </label>

          <label className="text-sm font-semibold">
            Password
            <input
              type="password"
              value={createForm.password}
              onChange={(event) => setCreateForm((prev) => ({ ...prev, password: event.target.value }))}
              className="mt-1 w-full rounded-xl border border-border bg-surface px-3 py-2"
              required
              minLength={12}
            />
          </label>

          <label className="text-sm font-semibold">
            Role
            <select
              value={createForm.role}
              onChange={(event) => setCreateForm((prev) => ({ ...prev, role: event.target.value }))}
              className="mt-1 w-full rounded-xl border border-border bg-surface px-3 py-2"
            >
              <option value="ADMIN">ADMIN</option>
              <option value="PROJECT_LEAD">PROJECT_LEAD</option>
              <option value="DEVELOPER">DEVELOPER</option>
            </select>
          </label>

          <button type="submit" className="rounded-xl bg-accent px-4 py-3 text-sm font-bold text-white">
            Create User
          </button>
        </form>
      </section>

      {error && <p className="rounded-lg bg-rose-100 px-3 py-2 text-sm text-rose-700 dark:bg-rose-900/40 dark:text-rose-300">{error}</p>}

      <section className="rounded-2xl border border-border bg-panel p-6 shadow-card">
        <h2 className="mb-4 font-heading text-2xl">Existing Users</h2>

        {loading && <p className="text-sm text-muted">Loading users...</p>}

        <div className="space-y-3">
          {users.map((entry) => (
            <div key={entry.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface p-3">
              <div>
                <p className="font-semibold">{entry.name}</p>
                <p className="text-xs text-muted">{entry.email}</p>
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={entry.role}
                  onChange={(event) => handleUpdateRole(entry.id, event.target.value)}
                  className="rounded-lg border border-border bg-panel px-2 py-1 text-xs"
                  disabled={entry.id === user.id}
                >
                  <option value="ADMIN">ADMIN</option>
                  <option value="PROJECT_LEAD">PROJECT_LEAD</option>
                  <option value="DEVELOPER">DEVELOPER</option>
                </select>
                <button
                  type="button"
                  disabled={entry.id === user.id}
                  onClick={() => handleDelete(entry.id)}
                  className="rounded-lg border border-rose-500 px-3 py-1 text-xs text-rose-600 disabled:opacity-40"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}

          {!loading && users.length === 0 && <p className="text-sm text-muted">No users found.</p>}
        </div>
      </section>
    </div>
  );
};

export default UsersPage;
