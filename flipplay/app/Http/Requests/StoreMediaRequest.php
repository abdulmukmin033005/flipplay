<?php

namespace App\Http\Requests;

use App\Models\Media;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreMediaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        // POST/PUT
        $presence = $this->isMethod('PATCH') ? 'sometimes' : 'required';

        $routeMedia = $this->route('media');
        $ignoreId = $routeMedia instanceof Media ? $routeMedia->id : $routeMedia;

        return [
            'title' => [
                $presence, 'string', 'max:255',
                Rule::unique('media', 'title')->ignore($ignoreId),
            ],
            'genre' => [$presence, 'string', 'max:255'],
            'type' => [$presence, Rule::in(['anime', 'film', 'series'])],
            'year' => [$presence, 'integer', 'min:1900', 'max:' . (date('Y') + 1)],
            'episodes' => ['nullable', 'integer', 'min:1'],
            'file' => [
                $this->isMethod('PATCH') ? 'sometimes' : 'required',
                'file',
                'mimes:jpg,jpeg,png,webp,mp4,mov,pdf',
                'max:20480',
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'title.required' => 'Judul media wajib diisi',
            'title.unique' => 'Judul media sudah terdaftar',
            'genre.required' => 'Genre wajib diisi',
            'type.required' => 'Jenis media wajib diisi',
            'type.in' => 'Jenis media harus salah satu dari: anime, film, series',
            'year.required' => 'Tahun rilis wajib diisi',
            'year.integer' => 'Tahun rilis harus berupa angka',
            'year.min' => 'Tahun rilis tidak boleh kurang dari 1900',
            'episodes.min' => 'Jumlah episode minimal 1',
        ];
    }
}