<?php

namespace App\Http\Requests\Comment;

use Illuminate\Foundation\Http\FormRequest;

class StoreCommentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // route guarded by role:SUPERVISOR; ownership checked in the service
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'progress_id' => ['required', 'integer', 'exists:progress,id'],
            'content' => ['required', 'string', 'max:5000'],
        ];
    }
}
