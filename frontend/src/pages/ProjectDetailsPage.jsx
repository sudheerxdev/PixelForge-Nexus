import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { isAdmin, isLead } from '../utils/roles';
import Modal from '../components/Modal';

const ProjectDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, authorizedRequest } = useAuth();

  const [project, setProject] = useState(null);
  const [developers, setDevelopers] = useState([]);
  const [selectedDeveloperId, setSelectedDeveloperId] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadFile, setUploadFile] = useState(null);

  const canManage = useMemo(() => isAdmin(user) || isLead(user), [user]);

  const loadProject = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const payload = await authorizedRequest(`/projects/${id}`);
      setProject(payload.project);

      if (canManage) {
        const developersPayload = await authorizedRequest('/team/developers');
        setDevelopers(developersPayload.developers || []);
      }
    } catch (requestError) {
      setError(requestError.message || 'Unable to load project');
    } finally {
      setLoading(false);
    }
  }, [authorizedRequest, id, canManage]);

  useEffect(() => {
    loadProject();
  }, [loadProject]);

  const handleAssignDeveloper = async (event) => {
    event.preventDefault();
    if (!selectedDeveloperId) {
      return;
    }

    setError('');
    try {
      await authorizedRequest(`/projects/${id}/assignments`, {
        method: 'POST',
        body: { developerId: Number(selectedDeveloperId) }
      });
      setSelectedDeveloperId('');
      await loadProject();
    } catch (requestError) {
      setError(requestError.message || 'Unable to assign developer');
    }
  };

  const handleRemoveAssignment = async (userId) => {
    setError('');
    try {
      await authorizedRequest(`/projects/${id}/assignments/${userId}`, {
        method: 'DELETE'
      });
      await loadProject();
    } catch (requestError) {
      setError(requestError.message || 'Unable to remove assignment');
    }
  };

  const handleUpload = async (event) => {
    event.preventDefault();
    if (!uploadFile) {
      return;
    }

    setUploading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('file', uploadFile);

      await authorizedRequest(`/projects/${id}/documents`, {
        method: 'POST',
        body: formData,
        isFormData: true
      });

      setUploadOpen(false);
      setUploadFile(null);
      await loadProject();
    } catch (requestError) {
      setError(requestError.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleDownload = async (documentId, originalName) => {
    setError('');

    try {
      const blob = await authorizedRequest(`/documents/${documentId}/download`, {
        method: 'GET',
        responseType: 'blob'
      });

      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = originalName;
      anchor.click();
      URL.revokeObjectURL(url);
    } catch (requestError) {
      setError(requestError.message || 'Unable to download file');
    }
  };

  if (loading) {
    return <p className="text-sm text-muted">Loading project details...</p>;
  }

  if (!project) {
    return (
      <div className="space-y-4">
        <p className="rounded-lg bg-rose-100 px-3 py-2 text-sm text-rose-700 dark:bg-rose-900/40 dark:text-rose-300">
          {error || 'Project not found or not authorized'}
        </p>
        <button
          type="button"
          onClick={() => navigate('/projects')}
          className="rounded-xl border border-border px-4 py-2 text-sm"
        >
          Back to Projects
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="rounded-2xl border border-border bg-panel p-6 shadow-card">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-heading text-3xl">{project.name}</h1>
            <p className="mt-2 max-w-3xl text-sm text-muted">{project.description}</p>
          </div>

          <div className="text-right text-sm text-muted">
            <div>Status: {project.status}</div>
            <div>Deadline: {new Date(project.deadline).toLocaleDateString()}</div>
          </div>
        </div>
      </header>

      {error && <p className="rounded-lg bg-rose-100 px-3 py-2 text-sm text-rose-700 dark:bg-rose-900/40 dark:text-rose-300">{error}</p>}

      <section className="grid gap-6 lg:grid-cols-2">
        <article className="rounded-2xl border border-border bg-panel p-6">
          <h2 className="mb-4 font-heading text-2xl">Team Members</h2>
          <div className="space-y-3">
            {project.teamMembers?.map((member) => (
              <div key={member.id} className="flex items-center justify-between rounded-xl border border-border bg-surface p-3">
                <div>
                  <p className="font-semibold">{member.name}</p>
                  <p className="text-xs text-muted">{member.email} • {member.role}</p>
                </div>
                {canManage && member.role === 'DEVELOPER' && (
                  <button
                    type="button"
                    onClick={() => handleRemoveAssignment(member.id)}
                    className="rounded-lg border border-rose-500 px-3 py-1 text-xs font-semibold text-rose-600"
                  >
                    Remove
                  </button>
                )}
              </div>
            ))}

            {(!project.teamMembers || project.teamMembers.length === 0) && (
              <p className="text-sm text-muted">No team members assigned.</p>
            )}
          </div>

          {canManage && (
            <form onSubmit={handleAssignDeveloper} className="mt-4 flex flex-wrap items-end gap-2">
              <label className="flex-1 text-sm font-semibold">
                Assign Developer
                <select
                  value={selectedDeveloperId}
                  onChange={(event) => setSelectedDeveloperId(event.target.value)}
                  className="mt-1 w-full rounded-xl border border-border bg-surface px-3 py-2"
                >
                  <option value="">Select developer</option>
                  {developers.map((developer) => (
                    <option key={developer.id} value={developer.id}>
                      {developer.name} ({developer.email})
                    </option>
                  ))}
                </select>
              </label>

              <button
                type="submit"
                className="rounded-xl bg-accent px-4 py-2 text-xs font-bold text-white hover:opacity-90"
              >
                Assign
              </button>
            </form>
          )}
        </article>

        <article className="rounded-2xl border border-border bg-panel p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-heading text-2xl">Documents</h2>
            {canManage && (
              <button
                type="button"
                onClick={() => setUploadOpen(true)}
                className="rounded-xl bg-accent px-4 py-2 text-xs font-bold text-white"
              >
                Upload Document
              </button>
            )}
          </div>

          <div className="space-y-3">
            {project.documents?.map((doc) => (
              <div key={doc.id} className="flex items-center justify-between rounded-xl border border-border bg-surface p-3">
                <div>
                  <p className="font-semibold">{doc.original_name}</p>
                  <p className="text-xs text-muted">{new Date(doc.upload_date).toLocaleString()}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDownload(doc.id, doc.original_name)}
                  className="rounded-lg border border-border px-3 py-1 text-xs hover:bg-panel"
                >
                  Download
                </button>
              </div>
            ))}

            {(!project.documents || project.documents.length === 0) && (
              <p className="text-sm text-muted">No documents uploaded yet.</p>
            )}
          </div>
        </article>
      </section>

      <Modal open={uploadOpen} title="Upload Project Document" onClose={() => setUploadOpen(false)}>
        <form onSubmit={handleUpload} className="space-y-4">
          <p className="text-sm text-muted">
            Allowed file types: PDF, DOC. Max size: 5MB.
          </p>
          <input
            type="file"
            accept=".pdf,.doc"
            onChange={(event) => setUploadFile(event.target.files?.[0] || null)}
            className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm"
            required
          />
          <button
            type="submit"
            disabled={uploading}
            className="rounded-xl bg-accent px-4 py-2 text-sm font-bold text-white disabled:opacity-50"
          >
            {uploading ? 'Uploading...' : 'Upload'}
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default ProjectDetailsPage;

