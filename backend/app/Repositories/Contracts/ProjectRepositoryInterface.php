<?php

namespace App\Repositories\Contracts;

use App\Models\Project;
use Illuminate\Database\Eloquent\Collection;

interface ProjectRepositoryInterface extends BaseRepositoryInterface
{
    /** All projects (ADMIN view) with relations. */
    public function listAll(): Collection;

    /** Projects supervised by a given supervisor. */
    public function listForSupervisor(int $supervisorId): Collection;

    /** Projects a given student is assigned to. */
    public function listForStudent(int $studentId): Collection;

    /** Single project with supervisor + students + progress eager-loaded. */
    public function findWithRelations(int $id): ?Project;

    /** Assign / replace the set of students on a project. */
    public function syncStudents(Project $project, array $studentIds): void;
}
