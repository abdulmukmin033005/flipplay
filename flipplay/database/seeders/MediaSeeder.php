<?php

namespace Database\Seeders;

use App\Models\Media;
use Illuminate\Database\Seeder;

class MediaSeeder extends Seeder
{
    public function run(): void
    {
        $anime = [
            ['Naruto', 'Action, Adventure', 2002, 220],
            ['One Piece', 'Adventure, Fantasy', 1999, 1100],
            ['Attack on Titan', 'Action, Drama', 2013, 87],
            ['Demon Slayer', 'Action, Fantasy', 2019, 55],
            ['Jujutsu Kaisen', 'Action, Supernatural', 2020, 47],
        ];

        foreach ($anime as [$title, $genre, $year, $episodes]) {
            Media::updateOrCreate(
                ['title' => $title],
                ['genre' => $genre, 'type' => 'anime', 'year' => $year, 'episodes' => $episodes]
            );
        }
    }
}