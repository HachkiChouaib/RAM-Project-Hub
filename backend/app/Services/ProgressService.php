<?php

namespace App\Services;

use App\Models\Progress;
use App\Models\User;
use App\Repositories\Contracts\ProgressRepositoryInterface;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

class ProgressService
{
    public function __construct(
        private readonly ProgressRepositoryInterface $progress,
        private readonly ProjectService $projects,
    ) {
    }

    /** Progress of a project — caller must be able to view that project. */
    public function listForProject(User $user, int $projectId): Collection
    {
        $this->projects->show($user, $projectId); // throws if no access

        return $this->progress->listForProject($projectId);
    }

    /** Progress submitted by the authenticated student. */
    public function listForStudent(User $student): Collection
    {
        return $this->progress->listForStudent($student->id);
    }

    public function show(User $user, int $id): Progress
    {
        $progress = $this->progress->findWithRelations($id);

        abort_if($progress === null, 404, 'Progression introuvable.');
        // Re-use project visibility rules.
        $this->projects->show($user, $progress->project_id);

        return $progress;
    }

    /**
     * Create a progress entry for a project the student is assigned to.
     *
     * @param  array{project_id:int,title:string,description?:string,figma_link?:string}  $data
     */
    public function create(User $student, array $data, ?UploadedFile $file = null): Progress
    {
        // Ensures the student is actually assigned to the project (throws otherwise).
        $this->projects->show($student, (int) $data['project_id']);

        $filePath = $file
            ? $file->store("progress/{$data['project_id']}", 'public')
            : null;

        $progress = $this->progress->create([
            'student_id' => $student->id,
            'project_id' => $data['project_id'],
            'title' => $data['title'],
            'description' => $data['description'] ?? null,
            'file_path' => $filePath,
            'figma_link' => $data['figma_link'] ?? null,
        ]);

        return $this->progress->findWithRelations($progress->id);
    }

    public function delete(User $user, Progress $progress): bool
    {
        $isOwner = $user->isStudent() && $progress->student_id === $user->id;

        if (! $user->isAdmin() && ! $isOwner) {
            throw new AuthorizationException("Vous n'êtes pas autorisé à supprimer cette progression.");
        }

        if ($progress->file_path) {
            Storage::disk('public')->delete($progress->file_path);
        }

        return $this->progress->delete($progress);
    }
}
