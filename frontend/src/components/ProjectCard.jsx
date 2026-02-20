import { Link } from 'react-router-dom';

const statusClasses = {
  ACTIVE: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  COMPLETED: 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200'
};

const ProjectCard = ({ project, actions }) => {
  return (
    <article className="rounded-2xl border border-border bg-panel p-5 shadow-card transition hover:-translate-y-[2px]">
      <div className="mb-3 flex items-start justify-between gap-4">
        <h3 className="font-heading text-xl">{project.name}</h3>
        <span className={`rounded-full px-3 py-1 text-xs font-bold ${statusClasses[project.status] || statusClasses.ACTIVE}`}>
          {project.status}
        </span>
      </div>

      <p className="mb-4 line-clamp-3 text-sm text-muted">{project.description}</p>

      <div className="mb-4 text-xs text-muted">
        <div>Deadline: {new Date(project.deadline).toLocaleDateString()}</div>
        <div>Lead: {project.lead_name || 'Unassigned'}</div>
      </div>

      <div className="flex flex-wrap gap-2">
        <Link
          to={`/projects/${project.id}`}
          className="rounded-lg border border-border px-3 py-2 text-xs font-semibold hover:bg-surface"
        >
          View Details
        </Link>
        {actions}
      </div>
    </article>
  );
};

export default ProjectCard;
