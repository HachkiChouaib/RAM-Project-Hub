<?php

namespace App\Repositories\Eloquent;

use App\Models\Progress;
use App\Repositories\Contracts\ProgressRepositoryInterface;
use Illuminate\Database\Eloquent\Collection;

class ProgressRepository extends BaseRepository implements ProgressRepositoryInterface
{
    public function __construct(Progress $model)
    {
        parent::__construct($model);
    }

    private function baseQuery()
    {
        return $this->model->newQuery()
            ->with([
                'student:id,name,email',
                'project:id,title',
                'comments' => fn ($q) => $q->with('supervisor:id,name')->latest(),
            ])
            ->withCount('comments')
            ->latest();
    }

    public function listForProject(int $projectId): Collection
    {
        return $this->baseQuery()->where('project_id', $projectId)->get();
    }

    public function listForStudent(int $studentId): Collection
    {
        return $this->baseQuery()->where('student_id', $studentId)->get();
    }

    public function findWithRelations(int $id): ?Progress
    {
        return $this->baseQuery()->find($id);
    }
}
