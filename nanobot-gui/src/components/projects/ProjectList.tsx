import { useProjectStore, useUIStore } from '../../stores'
import { Folder, FolderOpen } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ProjectListProps {
  collapsed: boolean
}

export function ProjectList({ collapsed }: ProjectListProps) {
  const { projects, activeProjectId, setActiveProject, deleteProject } = useProjectStore()

  if (projects.length === 0) {
    return collapsed ? null : (
      <p className="text-xs text-dark-textMuted px-2 py-4 text-center">
        No projects yet
      </p>
    )
  }

  return (
    <div className="space-y-1">
      {projects.map((project) => (
        <button
          key={project.id}
          onClick={() => setActiveProject(project.id)}
          className={cn(
            "w-full flex items-center gap-2 px-2 py-1.5 rounded transition-colors",
            activeProjectId === project.id
              ? "bg-primary-600 text-white"
              : "hover:bg-dark-border text-dark-text"
          )}
          title={project.name}
        >
          {activeProjectId === project.id ? (
            <FolderOpen size={16} />
          ) : (
            <Folder size={16} />
          )}
          {!collapsed && (
            <span className="truncate text-sm flex-1 text-left">
              {project.name}
            </span>
          )}
        </button>
      ))}
    </div>
  )
}