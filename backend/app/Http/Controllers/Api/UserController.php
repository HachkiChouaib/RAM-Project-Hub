<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\User\StoreUserRequest;
use App\Http\Requests\User\UpdateUserRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use App\Services\UserService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class UserController extends Controller
{
    public function __construct(private readonly UserService $users)
    {
    }

    /** GET /api/users?role=STUDENT (ADMIN) */
    public function index(Request $request): AnonymousResourceCollection
    {
        $role = $request->query('role');

        return UserResource::collection($this->users->list($role));
    }

    /** GET /api/students (ADMIN + SUPERVISOR) — active students for assignment */
    public function students(): AnonymousResourceCollection
    {
        return UserResource::collection($this->users->activeStudents());
    }

    /** POST /api/users (ADMIN) */
    public function store(StoreUserRequest $request): JsonResponse
    {
        $user = $this->users->create($request->validated());

        return (new UserResource($user))->response()->setStatusCode(201);
    }

    /** GET /api/users/{user} (ADMIN) */
    public function show(User $user): UserResource
    {
        return new UserResource($user->load('role'));
    }

    /** PUT/PATCH /api/users/{user} (ADMIN) */
    public function update(UpdateUserRequest $request, User $user): UserResource
    {
        return new UserResource($this->users->update($user, $request->validated()));
    }

    /** PATCH /api/users/{user}/toggle-active (ADMIN) */
    public function toggleActive(User $user): UserResource
    {
        return new UserResource($this->users->toggleActive($user));
    }

    /** DELETE /api/users/{user} (ADMIN) */
    public function destroy(User $user): JsonResponse
    {
        $this->users->delete($user);

        return response()->json(['message' => 'Utilisateur supprimé.']);
    }
}
