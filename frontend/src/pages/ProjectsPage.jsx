import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { isAdmin } from '../utils/roles';
import ProjectCard from '../components/ProjectCard';

const initialCreateForm = {
  name: '',
  description: '',
  deadline: '',
  leadId: ''
};

const ProjectsPage = () => {
  const { user, authorizedRequest } = useAuth();
  const [projects, setProjects] = useState([]);
  const [leads, setLeads] = useState([]);
  const [createForm, setCreateForm] = useState(initialCreateForm);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadProjects = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const payload = await authorizedRequest('/projects');
      setProjects(payload.projects || []);

      if (isAdmin(user)) {
        const usersPayload = await authorizedRequest('/users');
        setLeads((usersPayload.users || []).filter((entry) => entry.role === 'PROJECT_LEAD'));
      }
    } catch (requestError) {
      setError(requestError.message || 'Failed to load projects');
    } finally {
      setLoading(false);
    }
  }, [authorizedRequest, user]);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const activeCount = useMemo(() => projects.filter((project) => project.status === 'ACTIVE').length, [projects]);

  const handleCreateProject = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      await authorizedRequest('/projects', {
        method: 'POST',
        body: {
          name: createForm.name,
          description: createForm.description,
          deadline: createForm.deadline,
          leadId: createForm.leadId ? Number(createForm.leadId) : null
        }
      });
      setCreateForm(initialCreateForm);
      await loadProjects();
    } catch (requestError) {
      setError(requestError.message || 'Unable to create project');
    } finally {
      setSubmitting(false);
    }
  };

  const handleMarkCompleted = async (projectId) => {
    setError('');
    try {
      await authorizedRequest(`/projects/${projectId}/complete`, { method: 'PATCH' });
      await loadProjects();
    } catch (requestError) {
      setError(requestError.message || 'Unable to update project');
    }
  };

  const handleDeleteProject = async (projectId) => {
    const confirmed = window.confirm('Delete this project permanently?');
    if (!confirmed) {
      return;
    }

    setError('');
    try {
      await authorizedRequest(`/projects/${projectId}`, { method: 'DELETE' });
      await loadProjects();
    } catch (requestError) {
      setError(requestError.message || 'Unable to delete project');
    }
  };

  return (
    <div className="space-y-6">
      <header className="rounded-2xl border border-border bg-panel p-6 shadow-card">
        <h1 className="font-heading text-3xl">Projects Board</h1>
        <p className="mt-2 text-sm text-muted">Track active deliveries, team assignments, and deadline health.</p>
        <p className="mt-3 text-xs text-muted">Active projects: {activeCount}</p>
      </header>

      {isAdmin(user) && (
        <section className="rounded-2xl border border-border bg-panel p-6 shadow-card">
          <h2 className="mb-4 font-heading text-2xl">Create Project</h2>
          <form onSubmit={handleCreateProject} className="grid gap-4 md:grid-cols-2">
            <label className="text-sm font-semibold">
              Name
              <input
                value={createForm.name}
                onChange={(event) => setCreateForm((prev) => ({ ...prev, name: event.target.value }))}
                className="mt-1 w-full rounded-xl border border-border bg-surface px-3 py-2"
                required
              />
            </label>

            <label className="text-sm font-semibold">
              Deadline
              <input
                type="date"
                value={createForm.deadline}
                onChange={(event) => setCreateForm((prev) => ({ ...prev, deadline: event.target.value }))}
                className="mt-1 w-full rounded-xl border border-border bg-surface px-3 py-2"
                required
              />
            </label>

            <label className="md:col-span-2 text-sm font-semibold">
              Description
              <textarea
                value={createForm.description}
                onChange={(event) => setCreateForm((prev) => ({ ...prev, description: event.target.value }))}
                rows={4}
                className="mt-1 w-full rounded-xl border border-border bg-surface px-3 py-2"
                required
              />
            </label>

            <label className="text-sm font-semibold">
              Project Lead
              <select
                value={createForm.leadId}
                onChange={(event) => setCreateForm((prev) => ({ ...prev, leadId: event.target.value }))}
                className="mt-1 w-full rounded-xl border border-border bg-surface px-3 py-2"
              >
                <option value="">Unassigned</option>
                {leads.map((lead) => (
                  <option key={lead.id} value={lead.id}>
                    {lead.name} ({lead.email})
                  </option>
                ))}
              </select>
            </label>

            <div className="self-end">
              <button
                type="submit"
                disabled={submitting}
                className="rounded-xl bg-accent px-4 py-3 text-sm font-bold text-white disabled:opacity-50"
              >
                {submitting ? 'Creating...' : 'Create Project'}
              </button>
            </div>
          </form>
        </section>
      )}

      {error && <p className="rounded-lg bg-rose-100 px-3 py-2 text-sm text-rose-700 dark:bg-rose-900/40 dark:text-rose-300">{error}</p>}

      <section className="grid gap-4 lg:grid-cols-2">
        {loading && <p className="text-sm text-muted">Loading projects...</p>}

        {!loading && projects.length === 0 && (
          <div className="rounded-xl border border-border bg-panel p-4 text-sm text-muted">No projects found.</div>
        )}

        {projects.map((project) => (
          <ProjectCard
            key={project.id}
            project={project}
            actions={isAdmin(user) && (
              <>
                {project.status !== 'COMPLETED' && (
                  <button
                    type="button"
                    onClick={() => handleMarkCompleted(project.id)}
                    className="rounded-lg border border-emerald-500 px-3 py-2 text-xs font-semibold text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20"
                  >
                    Mark Completed
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleDeleteProject(project.id)}
                  className="rounded-lg border border-rose-500 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20"
                >
                  Delete
                </button>
              </>
            )}
          />
        ))}
      </section>
    </div>
  );
};

export default ProjectsPage;
