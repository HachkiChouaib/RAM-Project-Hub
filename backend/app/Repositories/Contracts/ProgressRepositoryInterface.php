<?php

namespace App\Repositories\Contracts;

use App\Models\Progress;
use Illuminate\Database\Eloquent\Collection;

interface ProgressRepositoryInterface extends BaseRepositoryInterface
{
    public function listForProject(int $projectId): Collection;

    public function listForStudent(int $studentId): Collection;

    public function findWithRelations(int $id): ?Progress;
}
