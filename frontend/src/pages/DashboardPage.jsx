import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { isAdmin, isLead } from '../utils/roles';

const DashboardPage = () => {
  const { user, authorizedRequest } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadProjects = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const payload = await authorizedRequest('/projects');
      setProjects(payload.projects || []);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, [authorizedRequest]);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const stats = useMemo(() => {
    const active = projects.filter((project) => project.status === 'ACTIVE').length;
    const completed = projects.filter((project) => project.status === 'COMPLETED').length;
    return { total: projects.length, active, completed };
  }, [projects]);

  const roleHeading = isAdmin(user)
    ? 'Admin Control Center'
    : isLead(user)
      ? 'Lead Operations'
      : 'Developer Workspace';

  const roleDescription = isAdmin(user)
    ? 'Manage users, create projects, and maintain organization-wide access control.'
    : isLead(user)
      ? 'Assign developers, upload documents, and coordinate your owned projects.'
      : 'Track your assigned projects and securely access project documentation.';

  return (
    <div className="space-y-6">
      <header className="rounded-2xl border border-border bg-panel p-6 shadow-card">
        <h1 className="font-heading text-3xl">{roleHeading}</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted">{roleDescription}</p>
      </header>

      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-border bg-panel p-5">
          <p className="text-xs uppercase tracking-wider text-muted">Total Projects</p>
          <p className="mt-2 font-heading text-3xl">{stats.total}</p>
        </div>
        <div className="rounded-2xl border border-border bg-panel p-5">
          <p className="text-xs uppercase tracking-wider text-muted">Active</p>
          <p className="mt-2 font-heading text-3xl text-emerald-500">{stats.active}</p>
        </div>
        <div className="rounded-2xl border border-border bg-panel p-5">
          <p className="text-xs uppercase tracking-wider text-muted">Completed</p>
          <p className="mt-2 font-heading text-3xl text-slate-500">{stats.completed}</p>
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-panel p-6 shadow-card">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-heading text-2xl">Recent Projects</h2>
          <Link to="/projects" className="rounded-xl bg-accent px-4 py-2 text-xs font-bold text-white hover:opacity-90">
            Open Projects Board
          </Link>
        </div>

        {loading && <p className="text-sm text-muted">Loading projects...</p>}
        {error && <p className="rounded-lg bg-rose-100 px-3 py-2 text-sm text-rose-700 dark:bg-rose-900/40 dark:text-rose-300">{error}</p>}

        {!loading && !error && (
          <div className="space-y-3">
            {projects.slice(0, 5).map((project) => (
              <div key={project.id} className="rounded-xl border border-border bg-surface p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="font-semibold">{project.name}</h3>
                    <p className="text-xs text-muted">Deadline: {new Date(project.deadline).toLocaleDateString()}</p>
                  </div>
                  <Link to={`/projects/${project.id}`} className="rounded-lg border border-border px-3 py-1 text-xs hover:bg-panel">
                    View
                  </Link>
                </div>
              </div>
            ))}

            {projects.length === 0 && <p className="text-sm text-muted">No projects available for your role.</p>}
          </div>
        )}
      </section>
    </div>
  );
};

export default DashboardPage;
