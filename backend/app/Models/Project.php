<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Project extends Model
{
    public const STATUS_PENDING = 'pending';       // En attente
    public const STATUS_IN_PROGRESS = 'in_progress'; // En cours
    public const STATUS_COMPLETED = 'completed';   // Terminé
    public const STATUS_CANCELLED = 'cancelled';   // Annulé

    protected $fillable = [
        'title',
        'description',
        'status',
        'start_date',
        'end_date',
        'supervisor_id',
    ];

    protected $casts = [
        'start_date' => 'date',
        'end_date' => 'date',
    ];

    /** @return array<int, string> */
    public static function statuses(): array
    {
        return [
            self::STATUS_PENDING,
            self::STATUS_IN_PROGRESS,
            self::STATUS_COMPLETED,
            self::STATUS_CANCELLED,
        ];
    }

    public function supervisor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'supervisor_id');
    }

    public function students(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'project_student', 'project_id', 'student_id')
            ->withPivot('assigned_at');
    }

    public function progress(): HasMany
    {
        return $this->hasMany(Progress::class);
    }
}
