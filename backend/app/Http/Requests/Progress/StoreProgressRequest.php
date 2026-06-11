<?php

namespace App\Http\Requests\Progress;

use Illuminate\Foundation\Http\FormRequest;

class StoreProgressRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // route guarded by role:STUDENT; assignment checked in the service
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'project_id' => ['required', 'integer', 'exists:projects,id'],
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'figma_link' => ['nullable', 'url', 'max:2048'],
            'file' => [
                'nullable',
                'file',
                'max:10240', // 10 MB
                'mimes:pdf,doc,docx,ppt,pptx,xls,xlsx,png,jpg,jpeg,gif,zip,rar,txt,fig',
            ],
        ];
    }
}
