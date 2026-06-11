<?php

namespace App\Services;

use App\Models\Comment;
use App\Models\User;
use App\Repositories\Contracts\CommentRepositoryInterface;
use App\Repositories\Contracts\ProgressRepositoryInterface;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Database\Eloquent\Collection;

class CommentService
{
    public function __construct(
        private readonly CommentRepositoryInterface $comments,
        private readonly ProgressRepositoryInterface $progress,
        private readonly ProjectService $projects,
    ) {
    }

    public function listForProgress(User $user, int $progressId): Collection
    {
        $progress = $this->progress->findWithRelations($progressId);
        abort_if($progress === null, 404, 'Progression introuvable.');

        // Anyone who can view the underlying project can read the comments.
        $this->projects->show($user, $progress->project_id);

        return $this->comments->listForProgress($progressId);
    }

    /**
     * @param  array{progress_id:int,content:string}  $data
     */
    public function create(User $supervisor, array $data): Comment
    {
        $progress = $this->progress->findWithRelations((int) $data['progress_id']);
        abort_if($progress === null, 404, 'Progression introuvable.');

        $project = $this->projects->show($supervisor, $progress->project_id);

        // Only the supervising owner (or an admin) may comment.
        if (! $supervisor->isAdmin() && $project->supervisor_id !== $supervisor->id) {
            throw new AuthorizationException("Vous n'êtes pas autorisé à commenter cette progression.");
        }

        $comment = $this->comments->create([
            'progress_id' => $data['progress_id'],
            'supervisor_id' => $supervisor->id,
            'content' => $data['content'],
        ]);

        return $comment->load('supervisor:id,name,email');
    }

    public function delete(User $user, Comment $comment): bool
    {
        if (! $user->isAdmin() && $comment->supervisor_id !== $user->id) {
            throw new AuthorizationException("Vous n'êtes pas autorisé à supprimer ce commentaire.");
        }

        return $this->comments->delete($comment);
    }
}
