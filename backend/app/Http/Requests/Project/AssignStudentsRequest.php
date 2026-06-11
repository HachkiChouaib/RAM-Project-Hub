<?php

namespace App\Http\Requests\Project;

use Illuminate\Foundation\Http\FormRequest;

class AssignStudentsRequest extends FormRequest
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
            'student_ids' => ['present', 'array'],
            'student_ids.*' => ['integer', 'exists:users,id'],
        ];
    }
}
