<?php

namespace App\Http\Resources;

use App\Models\Project;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin \App\Models\Project
 */
class ProjectResource extends JsonResource
{
    /** Human-readable French status labels. */
    private const STATUS_LABELS = [
        Project::STATUS_PENDING => 'En attente',
        Project::STATUS_IN_PROGRESS => 'En cours',
        Project::STATUS_COMPLETED => 'Terminé',
        Project::STATUS_CANCELLED => 'Annulé',
    ];

    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'description' => $this->description,
            'status' => $this->status,
            'status_label' => self::STATUS_LABELS[$this->status] ?? $this->status,
            'start_date' => optional($this->start_date)->toDateString(),
            'end_date' => optional($this->end_date)->toDateString(),
            'supervisor' => $this->whenLoaded('supervisor', fn () => [
                'id' => $this->supervisor->id,
                'name' => $this->supervisor->name,
                'email' => $this->supervisor->email,
            ]),
            'students' => UserResource::collection($this->whenLoaded('students')),
            'progress' => ProgressResource::collection($this->whenLoaded('progress')),
            'students_count' => $this->whenCounted('students'),
            'progress_count' => $this->whenCounted('progress'),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
