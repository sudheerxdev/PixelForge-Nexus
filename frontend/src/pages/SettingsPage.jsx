import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

const SettingsPage = () => {
  const { user, authorizedRequest } = useAuth();
  const [profile, setProfile] = useState(null);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadProfile = useCallback(async () => {
    setError('');
    try {
      const payload = await authorizedRequest('/settings/me');
      setProfile(payload.user);
    } catch (requestError) {
      setError(requestError.message || 'Unable to load account');
    }
  }, [authorizedRequest]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handlePasswordChange = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');

    try {
      await authorizedRequest('/settings/password', {
        method: 'PATCH',
        body: { currentPassword, newPassword }
      });
      setCurrentPassword('');
      setNewPassword('');
      setSuccess('Password updated successfully.');
    } catch (requestError) {
      setError(requestError.message || 'Unable to change password');
    }
  };

  return (
    <div className="space-y-6">
      <header className="rounded-2xl border border-border bg-panel p-6 shadow-card">
        <h1 className="font-heading text-3xl">Account Settings</h1>
        <p className="mt-2 text-sm text-muted">Manage credentials and verify your current role assignment.</p>
      </header>

      <section className="rounded-2xl border border-border bg-panel p-6 shadow-card">
        <h2 className="mb-3 font-heading text-2xl">Profile</h2>
        <p className="text-sm"><span className="font-semibold">Name:</span> {profile?.name || user?.name}</p>
        <p className="text-sm"><span className="font-semibold">Email:</span> {profile?.email || user?.email}</p>
        <p className="text-sm"><span className="font-semibold">Role:</span> {profile?.role || user?.role}</p>
      </section>

      <section className="rounded-2xl border border-border bg-panel p-6 shadow-card">
        <h2 className="mb-3 font-heading text-2xl">Change Password</h2>
        <form onSubmit={handlePasswordChange} className="grid gap-4 md:grid-cols-2">
          <label className="text-sm font-semibold">
            Current Password
            <input
              type="password"
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
              className="mt-1 w-full rounded-xl border border-border bg-surface px-3 py-2"
              required
            />
          </label>

          <label className="text-sm font-semibold">
            New Password
            <input
              type="password"
              minLength={12}
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              className="mt-1 w-full rounded-xl border border-border bg-surface px-3 py-2"
              required
            />
          </label>

          <button type="submit" className="rounded-xl bg-accent px-4 py-3 text-sm font-bold text-white md:col-span-2 md:w-fit">
            Update Password
          </button>
        </form>

        {error && <p className="mt-3 rounded-lg bg-rose-100 px-3 py-2 text-sm text-rose-700 dark:bg-rose-900/40 dark:text-rose-300">{error}</p>}
        {success && <p className="mt-3 rounded-lg bg-emerald-100 px-3 py-2 text-sm text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">{success}</p>}
      </section>
    </div>
  );
};

export default SettingsPage;
