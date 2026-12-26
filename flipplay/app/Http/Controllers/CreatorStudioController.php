<?php

namespace App\Http\Controllers;

use App\Http\Resources\MediaResource;
use App\Models\Media;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CreatorStudioController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = auth('api')->user();

        $query = Media::query()
            ->withCount('users')
            ->orderByDesc('created_at');

        if ($user->role === 'creator') {
            $query->where('creator_id', $user->id);
        }

        $media = $query->paginate(10)->withQueryString();

        return response()->json([
            'message' => 'Creator Studio berhasil dimuat',
            'studio' => [
                'creator' => [
                    'id' => $user->id,
                    'name' => $user->name,
                    'role' => $user->role,
                ],
                'media_count' => $query->count(),
                'media' => MediaResource::collection($media)->resolve(),
                'pagination' => [
                    'current_page' => $media->currentPage(),
                    'last_page' => $media->lastPage(),
                    'per_page' => $media->perPage(),
                    'total' => $media->total(),
                ],
            ],
        ]);
    }
}
