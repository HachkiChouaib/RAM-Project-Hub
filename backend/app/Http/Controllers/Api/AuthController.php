<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Resources\UserResource;
use App\Services\AuthService;
use Illuminate\Http\JsonResponse;

class AuthController extends Controller
{
    public function __construct(private readonly AuthService $auth)
    {
    }

    /** POST /api/auth/login */
    public function login(LoginRequest $request): JsonResponse
    {
        $payload = $this->auth->login($request->validated());

        return $this->respondWithToken($payload);
    }

    /** GET /api/auth/me */
    public function me(): UserResource
    {
        return new UserResource($this->auth->me());
    }

    /** POST /api/auth/logout */
    public function logout(): JsonResponse
    {
        $this->auth->logout();

        return response()->json(['message' => 'Déconnexion réussie.']);
    }

    /** POST /api/auth/refresh */
    public function refresh(): JsonResponse
    {
        return $this->respondWithToken($this->auth->refresh());
    }

    /**
     * @param  array{user:\App\Models\User,access_token:string,token_type:string,expires_in:int}  $payload
     */
    private function respondWithToken(array $payload): JsonResponse
    {
        return response()->json([
            'access_token' => $payload['access_token'],
            'token_type' => $payload['token_type'],
            'expires_in' => $payload['expires_in'],
            'user' => new UserResource($payload['user']),
        ]);
    }
}
