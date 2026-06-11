<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Role extends Model
{
    public const ADMIN = 'ADMIN';
    public const SUPERVISOR = 'SUPERVISOR';
    public const STUDENT = 'STUDENT';

    protected $fillable = ['name'];

    /** @return array<int, string> */
    public static function all_names(): array
    {
        return [self::ADMIN, self::SUPERVISOR, self::STUDENT];
    }

    public function users(): HasMany
    {
        return $this->hasMany(User::class);
    }
}
