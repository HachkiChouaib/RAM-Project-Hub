<?php

namespace App\Services;

use App\Models\User;
use App\Repositories\Contracts\UserRepositoryInterface;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;

class AuthService
{
    public function __construct(private readonly UserRepositoryInterface $users)
    {
    }

    /**
     * Validate credentials and issue a JWT.
     *
     * @param  array{email:string,password:string}  $credentials
     * @return array{user:User,access_token:string,token_type:string,expires_in:int}
     *
     * @throws ValidationException|AuthorizationException
     */
    public function login(array $credentials): array
    {
        $token = Auth::guard('api')->attempt($credentials);

        if ($token === false) {
            throw ValidationException::withMessages([
                'email' => ['Les identifiants fournis sont incorrects.'],
            ]);
        }

        /** @var User $user */
        $user = Auth::guard('api')->user();

        if (! $user->is_active) {
            Auth::guard('api')->logout();

            throw new AuthorizationException('Votre compte a été désactivé. Contactez un administrateur.');
        }

        $user->loadMissing('role');

        return $this->tokenPayload($token, $user);
    }

    public function me(): User
    {
        /** @var User $user */
        $user = Auth::guard('api')->user();

        return $user->loadMissing('role');
    }

    public function logout(): void
    {
        Auth::guard('api')->logout();
    }

    /**
     * Issue a fresh token for the current session.
     *
     * @return array{user:User,access_token:string,token_type:string,expires_in:int}
     */
    public function refresh(): array
    {
        $token = Auth::guard('api')->refresh();

        /** @var User $user */
        $user = Auth::guard('api')->user();

        return $this->tokenPayload($token, $user->loadMissing('role'));
    }

    /**
     * @return array{user:User,access_token:string,token_type:string,expires_in:int}
     */
    private function tokenPayload(string $token, User $user): array
    {
        return [
            'user' => $user,
            'access_token' => $token,
            'token_type' => 'bearer',
            'expires_in' => (int) config('jwt.ttl') * 60,
        ];
    }
}
