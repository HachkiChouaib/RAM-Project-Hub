<?php

namespace App\Services;

use App\Models\Role;
use App\Models\User;
use App\Repositories\Contracts\UserRepositoryInterface;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Validation\ValidationException;

class UserService
{
    public function __construct(private readonly UserRepositoryInterface $users)
    {
    }

    public function list(?string $roleName = null): Collection
    {
        return $this->users->list($roleName);
    }

    public function activeStudents(): Collection
    {
        return $this->users->activeByRole(Role::STUDENT);
    }

    /**
     * Create a SUPERVISOR or STUDENT account (ADMIN only).
     *
     * @param  array{name:string,email:string,password:string,role:string}  $data
     */
    public function create(array $data): User
    {
        $role = $this->resolveRole($data['role']);

        return $this->users->create([
            'name' => $data['name'],
            'email' => $data['email'],
            'password' => $data['password'], // hashed via the model cast
            'role_id' => $role->id,
            'is_active' => $data['is_active'] ?? true,
        ])->load('role');
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(User $user, array $data): User
    {
        $payload = array_filter([
            'name' => $data['name'] ?? null,
            'email' => $data['email'] ?? null,
            'password' => $data['password'] ?? null,
        ], fn ($value) => ! is_null($value));

        if (array_key_exists('role', $data) && $data['role']) {
            $payload['role_id'] = $this->resolveRole($data['role'])->id;
        }

        if (array_key_exists('is_active', $data)) {
            $payload['is_active'] = (bool) $data['is_active'];
        }

        return $this->users->update($user, $payload)->load('role');
    }

    public function toggleActive(User $user): User
    {
        return $this->users->update($user, ['is_active' => ! $user->is_active])->load('role');
    }

    public function delete(User $user): bool
    {
        return $this->users->delete($user);
    }

    private function resolveRole(string $name): Role
    {
        $role = Role::query()->where('name', $name)->first();

        if (! $role) {
            throw ValidationException::withMessages([
                'role' => ["Le rôle « {$name} » est invalide."],
            ]);
        }

        return $role;
    }
}
