<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Comment\StoreCommentRequest;
use App\Http\Resources\CommentResource;
use App\Models\Comment;
use App\Services\CommentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class CommentController extends Controller
{
    public function __construct(private readonly CommentService $comments)
    {
    }

    /** GET /api/comments?progress_id=... */
    public function index(Request $request): AnonymousResourceCollection
    {
        $request->validate(['progress_id' => ['required', 'integer', 'exists:progress,id']]);

        return CommentResource::collection(
            $this->comments->listForProgress($request->user(), (int) $request->query('progress_id'))
        );
    }

    /** POST /api/comments (SUPERVISOR owner / ADMIN) */
    public function store(StoreCommentRequest $request): JsonResponse
    {
        $comment = $this->comments->create($request->user(), $request->validated());

        return (new CommentResource($comment))->response()->setStatusCode(201);
    }

    /** DELETE /api/comments/{comment} (author / ADMIN) */
    public function destroy(Request $request, Comment $comment): JsonResponse
    {
        $this->comments->delete($request->user(), $comment);

        return response()->json(['message' => 'Commentaire supprimé.']);
    }
}
