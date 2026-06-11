<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Progress extends Model
{
    /** Explicit table name (Laravel would otherwise pluralize to "progresses"). */
    protected $table = 'progress';

    protected $fillable = [
        'student_id',
        'project_id',
        'title',
        'description',
        'file_path',
        'figma_link',
    ];

    public function student(): BelongsTo
    {
        return $this->belongsTo(User::class, 'student_id');
    }

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    public function comments(): HasMany
    {
        return $this->hasMany(Comment::class);
    }
}
