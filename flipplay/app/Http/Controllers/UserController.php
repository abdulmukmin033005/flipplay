<?php

namespace App\Http\Controllers;

use App\Http\Requests\AddToCollectionRequest;
use App\Http\Resources\MediaResource;
use App\Http\Resources\UserResource;
use App\Models\Media;
use App\Models\User;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\JsonResponse;

class UserController extends Controller
{
    
    public function index()
    {
        $users = User::withCount('media')->orderBy('id')->paginate(10);

        return UserResource::collection($users);
    }

    
    public function show(User $user)
    {
        return new UserResource($user->load('media')->loadCount('media'));
    }

    
    public function collection(User $user)
    {
        return MediaResource::collection(
            $user->media()->orderBy('media.id')->paginate(10)
        );
    }


    public function addToCollection(AddToCollectionRequest $request, User $user): JsonResponse
    {
        $authUser = auth('api')->user();

        if (! $authUser || ($authUser->id !== $user->id && $authUser->role !== 'admin')) {
            return response()->json(['message' => 'Akses ditolak'], 403);
        }

        $mediaId = $request->validated('media_id');

        if ($user->media()->wherePivot('media_id', $mediaId)->exists()) {
            return response()->json(['message' => 'Media sudah ada di koleksi'], 409);
        }

        try {
            $user->media()->attach($mediaId);
        } catch (UniqueConstraintViolationException) {
            return response()->json(['message' => 'Media sudah ada di koleksi'], 409);
        }

        return response()->json([
            'message' => 'Media berhasil ditambahkan ke koleksi',
            'data' => new MediaResource(Media::findOrFail($mediaId)),
        ], 201);
    }

    
    public function removeFromCollection(User $user, Media $media): JsonResponse
    {
        $authUser = auth('api')->user();

        if (! $authUser || ($authUser->id !== $user->id && $authUser->role !== 'admin')) {
            return response()->json(['message' => 'Akses ditolak'], 403);
        }

        if (! $user->media()->wherePivot('media_id', $media->id)->exists()) {
            return response()->json(['message' => 'Media tidak ada di koleksi pengguna'], 404);
        }

        $user->media()->detach($media->id);

        return response()->json(['message' => 'Media berhasil dihapus dari koleksi']);
    }
}