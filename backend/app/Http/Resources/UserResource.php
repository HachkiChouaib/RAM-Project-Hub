<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin \App\Models\User
 */
class UserResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            // Only emitted when the relation is eager-loaded (avoids N+1 on nested lists).
            'role' => $this->whenLoaded('role', fn () => $this->role->name),
            'is_active' => $this->when(! is_null($this->is_active), fn () => (bool) $this->is_active),
            'assigned_at' => $this->whenPivotLoaded('project_student', fn () => $this->pivot->assigned_at),
            'created_at' => $this->created_at,
        ];
    }
}
