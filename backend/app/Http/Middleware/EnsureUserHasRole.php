<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Symfony\Component\HttpFoundation\Response as SymfonyResponse;

class EnsureUserHasRole
{
    /**
     * Usage on a route: ->middleware('role:ADMIN,SUPERVISOR')
     */
    public function handle(Request $request, Closure $next, string ...$roles): SymfonyResponse
    {
        $user = $request->user();

        if ($user === null) {
            return response()->json(['message' => 'Unauthenticated.'], Response::HTTP_UNAUTHORIZED);
        }

        if (! $user->is_active) {
            return response()->json([
                'message' => 'Votre compte a été désactivé.',
            ], Response::HTTP_FORBIDDEN);
        }

        if (! in_array($user->role?->name, $roles, true)) {
            return response()->json([
                'message' => "Accès refusé : rôle insuffisant pour cette action.",
            ], Response::HTTP_FORBIDDEN);
        }

        return $next($request);
    }
}
