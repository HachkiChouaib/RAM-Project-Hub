<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Project\AssignStudentsRequest;
use App\Http\Requests\Project\StoreProjectRequest;
use App\Http\Requests\Project\UpdateProjectRequest;
use App\Http\Resources\ProjectResource;
use App\Models\Project;
use App\Services\ProjectService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class ProjectController extends Controller
{
    public function __construct(private readonly ProjectService $projects)
    {
    }

    /** GET /api/projects — role-aware listing */
    public function index(Request $request): AnonymousResourceCollection
    {
        return ProjectResource::collection($this->projects->listFor($request->user()));
    }

    /** POST /api/projects (SUPERVISOR) */
    public function store(StoreProjectRequest $request): JsonResponse
    {
        $project = $this->projects->create($request->user(), $request->validated());

        return (new ProjectResource($project))->response()->setStatusCode(201);
    }

    /** GET /api/projects/{project} */
    public function show(Request $request, Project $project): ProjectResource
    {
        return new ProjectResource($this->projects->show($request->user(), $project->id));
    }

    /** PUT/PATCH /api/projects/{project} (SUPERVISOR owner / ADMIN) */
    public function update(UpdateProjectRequest $request, Project $project): ProjectResource
    {
        return new ProjectResource(
            $this->projects->update($request->user(), $project, $request->validated())
        );
    }

    /** DELETE /api/projects/{project} (SUPERVISOR owner / ADMIN) */
    public function destroy(Request $request, Project $project): JsonResponse
    {
        $this->projects->delete($request->user(), $project);

        return response()->json(['message' => 'Projet supprimé.']);
    }

    /** POST /api/projects/{project}/students (SUPERVISOR owner / ADMIN) */
    public function assignStudents(AssignStudentsRequest $request, Project $project): ProjectResource
    {
        return new ProjectResource(
            $this->projects->assignStudents($request->user(), $project, $request->validated()['student_ids'])
        );
    }
}
