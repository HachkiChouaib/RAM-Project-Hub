<?php

namespace App\Repositories\Contracts;

use App\Models\User;
use Illuminate\Database\Eloquent\Collection;

interface UserRepositoryInterface extends BaseRepositoryInterface
{
    public function findByEmail(string $email): ?User;

    /** All users, optionally filtered by role name, with the role eager-loaded. */
    public function list(?string $roleName = null): Collection;

    /** Active users belonging to a given role (e.g. STUDENT list for assignment). */
    public function activeByRole(string $roleName): Collection;
}
