<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use PHPOpenSourceSaver\JWTAuth\Contracts\JWTSubject;

class User extends Authenticatable implements JWTSubject
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'role_id',
        'is_active',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'is_active' => 'boolean',
        ];
    }

    /* ------------------------------------------------------------------
     | JWTSubject contract
     | ----------------------------------------------------------------*/

    public function getJWTIdentifier(): mixed
    {
        return $this->getKey();
    }

    /**
     * Custom claims embedded in the token (handy on the frontend).
     *
     * @return array<string, mixed>
     */
    public function getJWTCustomClaims(): array
    {
        return [
            'role' => $this->role?->name,
            'name' => $this->name,
        ];
    }

    /* ------------------------------------------------------------------
     | Relations
     | ----------------------------------------------------------------*/

    public function role(): BelongsTo
    {
        return $this->belongsTo(Role::class);
    }

    /** Projects supervised by this user (when SUPERVISOR). */
    public function supervisedProjects(): HasMany
    {
        return $this->hasMany(Project::class, 'supervisor_id');
    }

    /** Projects this user is assigned to (when STUDENT). */
    public function assignedProjects(): BelongsToMany
    {
        return $this->belongsToMany(Project::class, 'project_student', 'student_id', 'project_id')
            ->withPivot('assigned_at');
    }

    /** Progress entries submitted by this student. */
    public function progress(): HasMany
    {
        return $this->hasMany(Progress::class, 'student_id');
    }

    /** Comments authored by this supervisor. */
    public function comments(): HasMany
    {
        return $this->hasMany(Comment::class, 'supervisor_id');
    }

    /* ------------------------------------------------------------------
     | Role helpers
     | ----------------------------------------------------------------*/

    public function hasRole(string $role): bool
    {
        return $this->role?->name === $role;
    }

    public function isAdmin(): bool
    {
        return $this->hasRole(Role::ADMIN);
    }

    public function isSupervisor(): bool
    {
        return $this->hasRole(Role::SUPERVISOR);
    }

    public function isStudent(): bool
    {
        return $this->hasRole(Role::STUDENT);
    }
}
