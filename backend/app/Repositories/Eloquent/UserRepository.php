<?php

namespace App\Repositories\Eloquent;

use App\Models\User;
use App\Repositories\Contracts\UserRepositoryInterface;
use Illuminate\Database\Eloquent\Collection;

class UserRepository extends BaseRepository implements UserRepositoryInterface
{
    public function __construct(User $model)
    {
        parent::__construct($model);
    }

    public function findByEmail(string $email): ?User
    {
        return $this->model->newQuery()
            ->with('role')
            ->where('email', $email)
            ->first();
    }

    public function list(?string $roleName = null): Collection
    {
        return $this->model->newQuery()
            ->with('role')
            ->when($roleName, fn ($q) => $q->whereHas('role', fn ($r) => $r->where('name', $roleName)))
            ->latest()
            ->get();
    }

    public function activeByRole(string $roleName): Collection
    {
        return $this->model->newQuery()
            ->with('role')
            ->where('is_active', true)
            ->whereHas('role', fn ($r) => $r->where('name', $roleName))
            ->orderBy('name')
            ->get();
    }
}
