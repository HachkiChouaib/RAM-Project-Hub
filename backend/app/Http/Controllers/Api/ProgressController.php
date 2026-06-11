<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Progress\StoreProgressRequest;
use App\Http\Resources\ProgressResource;
use App\Models\Progress;
use App\Services\ProgressService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class ProgressController extends Controller
{
    public function __construct(private readonly ProgressService $progress)
    {
    }

    /**
     * GET /api/progress?project_id=...
     * - with project_id: progress of that project (caller must be able to view it)
     * - without project_id: the authenticated student's own progress
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $user = $request->user();

        if ($request->filled('project_id')) {
            $items = $this->progress->listForProject($user, (int) $request->query('project_id'));
        } else {
            $items = $this->progress->listForStudent($user);
        }

        return ProgressResource::collection($items);
    }

    /** POST /api/progress (STUDENT) — multipart form supporting a file upload */
    public function store(StoreProgressRequest $request): JsonResponse
    {
        $progress = $this->progress->create(
            $request->user(),
            $request->validated(),
            $request->file('file'),
        );

        return (new ProgressResource($progress))->response()->setStatusCode(201);
    }

    /** GET /api/progress/{progress} */
    public function show(Request $request, Progress $progress): ProgressResource
    {
        return new ProgressResource($this->progress->show($request->user(), $progress->id));
    }

    /** DELETE /api/progress/{progress} (owner STUDENT / ADMIN) */
    public function destroy(Request $request, Progress $progress): JsonResponse
    {
        $this->progress->delete($request->user(), $progress);

        return response()->json(['message' => 'Progression supprimée.']);
    }
}
