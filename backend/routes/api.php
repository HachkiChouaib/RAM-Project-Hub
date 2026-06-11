<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CommentController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\ProgressController;
use App\Http\Controllers\Api\ProjectController;
use App\Http\Controllers\Api\UserController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| RAM Project Hub — API routes
|--------------------------------------------------------------------------
| Stateless JWT API. Public: login. Everything else requires `auth:api`,
| and sensitive actions are additionally guarded by the `role` middleware.
*/

Route::prefix('auth')->group(function () {
    Route::post('login', [AuthController::class, 'login']);

    Route::middleware('auth:api')->group(function () {
        Route::get('me', [AuthController::class, 'me']);
        Route::post('logout', [AuthController::class, 'logout']);
        Route::post('refresh', [AuthController::class, 'refresh']);
    });
});

Route::middleware('auth:api')->group(function () {
    // Role-aware dashboard
    Route::get('dashboard', [DashboardController::class, 'index']);

    // Active students list — needed by supervisors (and admins) for assignment
    Route::get('students', [UserController::class, 'students'])->middleware('role:ADMIN,SUPERVISOR');

    /* ---------------------- User management (ADMIN) ---------------------- */
    Route::middleware('role:ADMIN')->group(function () {
        Route::get('users', [UserController::class, 'index']);
        Route::post('users', [UserController::class, 'store']);
        Route::get('users/{user}', [UserController::class, 'show']);
        Route::match(['put', 'patch'], 'users/{user}', [UserController::class, 'update']);
        Route::patch('users/{user}/toggle-active', [UserController::class, 'toggleActive']);
        Route::delete('users/{user}', [UserController::class, 'destroy']);
    });

    /* ----------------------------- Projects ----------------------------- */
    Route::get('projects', [ProjectController::class, 'index']);
    Route::get('projects/{project}', [ProjectController::class, 'show']);
    Route::post('projects', [ProjectController::class, 'store'])->middleware('role:SUPERVISOR');
    Route::match(['put', 'patch'], 'projects/{project}', [ProjectController::class, 'update'])
        ->middleware('role:ADMIN,SUPERVISOR');
    Route::delete('projects/{project}', [ProjectController::class, 'destroy'])
        ->middleware('role:ADMIN,SUPERVISOR');
    Route::post('projects/{project}/students', [ProjectController::class, 'assignStudents'])
        ->middleware('role:ADMIN,SUPERVISOR');

    /* ---------------------------- Progress ------------------------------ */
    Route::get('progress', [ProgressController::class, 'index']);
    Route::get('progress/{progress}', [ProgressController::class, 'show']);
    Route::post('progress', [ProgressController::class, 'store'])->middleware('role:STUDENT');
    Route::delete('progress/{progress}', [ProgressController::class, 'destroy'])
        ->middleware('role:STUDENT,ADMIN');

    /* ---------------------------- Comments ------------------------------ */
    Route::get('comments', [CommentController::class, 'index']);
    Route::post('comments', [CommentController::class, 'store'])->middleware('role:ADMIN,SUPERVISOR');
    Route::delete('comments/{comment}', [CommentController::class, 'destroy'])
        ->middleware('role:ADMIN,SUPERVISOR');
});
