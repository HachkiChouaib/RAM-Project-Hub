<?php

namespace App\Services;

use App\Models\Comment;
use App\Models\Progress;
use App\Models\Project;
use App\Models\Role;
use App\Models\User;

class DashboardService
{
    /** Build the dashboard payload appropriate to the user's role. */
    public function for(User $user): array
    {
        return match (true) {
            $user->isAdmin() => $this->adminDashboard(),
            $user->isSupervisor() => $this->supervisorDashboard($user),
            default => $this->studentDashboard($user),
        };
    }

    private function adminDashboard(): array
    {
        return [
            'role' => Role::ADMIN,
            'stats' => [
                'total_projects' => Project::count(),
                'total_students' => User::whereHas('role', fn ($q) => $q->where('name', Role::STUDENT))->count(),
                'total_supervisors' => User::whereHas('role', fn ($q) => $q->where('name', Role::SUPERVISOR))->count(),
                'total_progress' => Progress::count(),
            ],
            'projects_by_status' => $this->projectsByStatus(),
            'recent_projects' => Project::with('supervisor:id,name')
                ->withCount(['students', 'progress'])
                ->latest()
                ->limit(5)
                ->get(),
        ];
    }

    private function supervisorDashboard(User $user): array
    {
        $projectIds = Project::where('supervisor_id', $user->id)->pluck('id');

        $assignedStudents = User::whereHas('assignedProjects', fn ($q) => $q->whereIn('projects.id', $projectIds))
            ->distinct()
            ->count();

        return [
            'role' => Role::SUPERVISOR,
            'stats' => [
                'supervised_projects' => $projectIds->count(),
                'assigned_students' => $assignedStudents,
                'total_progress' => Progress::whereIn('project_id', $projectIds)->count(),
            ],
            'projects_by_status' => $this->projectsByStatus($user->id),
            'recent_progress' => Progress::with(['student:id,name', 'project:id,title'])
                ->whereIn('project_id', $projectIds)
                ->latest()
                ->limit(5)
                ->get(),
        ];
    }

    private function studentDashboard(User $user): array
    {
        $progressIds = Progress::where('student_id', $user->id)->pluck('id');

        return [
            'role' => Role::STUDENT,
            'stats' => [
                'assigned_projects' => $user->assignedProjects()->count(),
                'submitted_progress' => $progressIds->count(),
                'received_comments' => Comment::whereIn('progress_id', $progressIds)->count(),
            ],
            'recent_comments' => Comment::with(['supervisor:id,name', 'progress:id,title'])
                ->whereIn('progress_id', $progressIds)
                ->latest()
                ->limit(5)
                ->get(),
        ];
    }

    /** Status breakdown, optionally scoped to a supervisor's own projects. */
    private function projectsByStatus(?int $supervisorId = null): array
    {
        $counts = Project::query()
            ->when($supervisorId, fn ($q) => $q->where('supervisor_id', $supervisorId))
            ->selectRaw('status, COUNT(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status');

        // Always return every status key (0 when absent) for stable charts.
        return collect(Project::statuses())
            ->mapWithKeys(fn ($status) => [$status => (int) ($counts[$status] ?? 0)])
            ->all();
    }
}
