<?php

namespace App\Services;

use App\Models\Project;
use App\Models\User;
use App\Repositories\Contracts\ProjectRepositoryInterface;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Carbon;

class ProjectService
{
    public function __construct(private readonly ProjectRepositoryInterface $projects)
    {
    }

    /** Role-aware listing. */
    public function listFor(User $user): Collection
    {
        return match (true) {
            $user->isAdmin() => $this->projects->listAll(),
            $user->isSupervisor() => $this->projects->listForSupervisor($user->id),
            default => $this->projects->listForStudent($user->id),
        };
    }

    public function show(User $user, int $id): Project
    {
        $project = $this->projects->findWithRelations($id);

        abort_if($project === null, 404, 'Projet introuvable.');
        $this->assertCanView($user, $project);

        return $project;
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(User $supervisor, array $data): Project
    {
        $project = $this->projects->create([
            'title' => $data['title'],
            'description' => $data['description'] ?? null,
            'status' => $data['status'] ?? Project::STATUS_PENDING,
            'start_date' => $data['start_date'] ?? null,
            'end_date' => $data['end_date'] ?? null,
            'supervisor_id' => $supervisor->id,
        ]);

        if (! empty($data['student_ids'])) {
            $this->projects->syncStudents($project, $data['student_ids']);
        }

        return $this->projects->findWithRelations($project->id);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(User $user, Project $project, array $data): Project
    {
        $this->assertCanManage($user, $project);

        $this->projects->update($project, array_filter([
            'title' => $data['title'] ?? null,
            'description' => $data['description'] ?? null,
            'status' => $data['status'] ?? null,
            'start_date' => $data['start_date'] ?? null,
            'end_date' => $data['end_date'] ?? null,
        ], fn ($value) => ! is_null($value)));

        if (array_key_exists('student_ids', $data) && is_array($data['student_ids'])) {
            $this->projects->syncStudents($project, $data['student_ids']);
        }

        return $this->projects->findWithRelations($project->id);
    }

    public function delete(User $user, Project $project): bool
    {
        $this->assertCanManage($user, $project);

        return $this->projects->delete($project);
    }

    /**
     * @param  array<int>  $studentIds
     */
    public function assignStudents(User $user, Project $project, array $studentIds): Project
    {
        $this->assertCanManage($user, $project);
        $this->projects->syncStudents($project, $studentIds);

        return $this->projects->findWithRelations($project->id);
    }

    /* ------------------------------------------------------------------
     | Authorization helpers
     | ----------------------------------------------------------------*/

    public function assertCanView(User $user, Project $project): void
    {
        if ($user->isAdmin()) {
            return;
        }

        if ($user->isSupervisor() && $project->supervisor_id === $user->id) {
            return;
        }

        if ($user->isStudent() && $project->students->contains('id', $user->id)) {
            return;
        }

        throw new AuthorizationException("Vous n'avez pas accès à ce projet.");
    }

    private function assertCanManage(User $user, Project $project): void
    {
        if ($user->isAdmin()) {
            return;
        }

        if ($user->isSupervisor() && $project->supervisor_id === $user->id) {
            return;
        }

        throw new AuthorizationException("Vous n'êtes pas autorisé à modifier ce projet.");
    }
}
