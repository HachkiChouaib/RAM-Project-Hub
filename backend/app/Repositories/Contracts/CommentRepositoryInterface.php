<?php

namespace App\Repositories\Contracts;

use Illuminate\Database\Eloquent\Collection;

interface CommentRepositoryInterface extends BaseRepositoryInterface
{
    public function listForProgress(int $progressId): Collection;
}
