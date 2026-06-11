<?php

namespace App\Repositories\Eloquent;

use App\Models\Comment;
use App\Repositories\Contracts\CommentRepositoryInterface;
use Illuminate\Database\Eloquent\Collection;

class CommentRepository extends BaseRepository implements CommentRepositoryInterface
{
    public function __construct(Comment $model)
    {
        parent::__construct($model);
    }

    public function listForProgress(int $progressId): Collection
    {
        return $this->model->newQuery()
            ->with('supervisor:id,name,email')
            ->where('progress_id', $progressId)
            ->latest()
            ->get();
    }
}
