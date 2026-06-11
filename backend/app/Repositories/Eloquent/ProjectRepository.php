<?php

namespace App\Repositories\Eloquent;

use App\Models\Project;
use App\Repositories\Contracts\ProjectRepositoryInterface;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Carbon;

class ProjectRepository extends BaseRepository implements ProjectRepositoryInterface
{
    public function __construct(Project $model)
    {
        parent::__construct($model);
    }

    private function baseQuery()
    {
        return $this->model->newQuery()
            ->with(['supervisor:id,name,email', 'students:id,name,email'])
            ->withCount(['students', 'progress'])
            ->latest();
    }

    public function listAll(): Collection
    {
        return $this->baseQuery()->get();
    }

    public function listForSupervisor(int $supervisorId): Collection
    {
        return $this->baseQuery()->where('supervisor_id', $supervisorId)->get();
    }

    public function listForStudent(int $studentId): Collection
    {
        return $this->baseQuery()
            ->whereHas('students', fn ($q) => $q->where('users.id', $studentId))
            ->get();
    }

    public function findWithRelations(int $id): ?Project
    {
        return $this->model->newQuery()
            ->with([
                'supervisor:id,name,email',
                'students:id,name,email',
                'progress' => fn ($q) => $q
                    ->with([
                        'student:id,name',
                        'comments' => fn ($c) => $c->with('supervisor:id,name,email')->latest(),
                    ])
                    ->withCount('comments')
                    ->latest(),
            ])
            ->withCount(['students', 'progress'])
            ->find($id);
    }

    public function syncStudents(Project $project, array $studentIds): void
    {
        $now = Carbon::now();
        $payload = collect($studentIds)
            ->mapWithKeys(fn ($id) => [(int) $id => ['assigned_at' => $now]])
            ->all();

        $project->students()->sync($payload);
    }
}
