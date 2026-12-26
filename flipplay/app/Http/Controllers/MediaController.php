<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreMediaRequest;
use App\Http\Resources\MediaResource;
use App\Models\Media;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class MediaController extends Controller
{
    // GET 
    public function index(Request $request)
    {
        $media = Media::query()
            ->search($request->query('search'))
            ->ofType($request->query('type'))
            ->withCount('users')
            ->orderBy('id', $request->query('sort') === 'latest' ? 'desc' : 'asc')
            ->paginate(10)
            ->withQueryString();

        return MediaResource::collection($media);
    }

    // GET 
    public function show(Media $media)
    {
        return new MediaResource($media->load('users'));
    }

    // POST 
    public function store(StoreMediaRequest $request): JsonResponse
    {
        $data = $request->validated();
        $file = $request->file('file');
        unset($data['file']);

        $data['creator_id'] = auth('api')->id();

        if ($file) {
            $path = $file->store('media', 'public');
            $data['file_name'] = $file->getClientOriginalName();
            $data['file_path'] = $path;
            $data['file_type'] = $file->getMimeType();
            $data['file_size'] = $file->getSize();
        }

        $media = Media::create($data);

        return (new MediaResource($media))->response()->setStatusCode(201);
    }

    // PATCH/PUT 
    public function update(StoreMediaRequest $request, Media $media)
    {
        $user = auth('api')->user();

        if ($user->role === 'creator' && $media->creator_id !== $user->id) {
            return response()->json(['message' => 'Anda tidak dapat mengubah media milik creator lain'], 403);
        }

        $data = $request->validated();
        $file = $request->file('file');
        unset($data['file']);

        if ($file) {
            if ($media->file_path) {
                Storage::disk('public')->delete($media->file_path);
            }

            $path = $file->store('media', 'public');
            $data['file_name'] = $file->getClientOriginalName();
            $data['file_path'] = $path;
            $data['file_type'] = $file->getMimeType();
            $data['file_size'] = $file->getSize();
        }

        $media->update($data);

        return new MediaResource($media);
    }

    // DELETE 
    public function destroy(Media $media): JsonResponse
    {
        $user = auth('api')->user();

        if ($user->role === 'creator' && $media->creator_id !== $user->id) {
            return response()->json(['message' => 'Anda tidak dapat menghapus media milik creator lain'], 403);
        }

        if ($media->file_path) {
            Storage::disk('public')->delete($media->file_path);
        }

        $media->delete();

        return response()->json(['message' => 'Media berhasil dihapus']);
    }
}