<?php
namespace App\Services;

use App\Models\Anime;
use App\Models\Media;

class Library
{
    // Menyimpan daftar media
    private array $mediaList = [];

    // Constructor
    public function __construct()
    {
        $this->mediaList = [];

        // Data anime dimasukkan secara manual
        $this->addMedia(new \App\Models\Anime(
            "Naruto",
            "Action, Adventure",
            2002,
            220
        ));

        $this->addMedia(new \App\Models\Anime(
            "One Piece",
            "Adventure, Fantasy",
            1999,
            1100
        ));

        $this->addMedia(new \App\Models\Anime(
            "Attack on Titan",
            "Action, Drama",
            2013,
            87
        ));

        $this->addMedia(new \App\Models\Anime(
            "Demon Slayer",
            "Action, Fantasy",
            2019,
            55
        ));

        $this->addMedia(new \App\Models\Anime(
            "Jujutsu Kaisen",
            "Action, Supernatural",
            2020,
            47
        ));
    }

    // Menambahkan media ke library
    public function addMedia(Media $media): void
    {
        $this->mediaList[] = $media;

        echo "Media berhasil ditambahkan: "
            . $media->getTitle() . "\n";
    }

    // Menampilkan seluruh media
    public function showMedia(): void
    {
        echo "\n=== DAFTAR MEDIA FLIPPLAY ===\n";

        if (empty($this->mediaList)) {
            echo "Belum ada media tersedia.\n";
            return;
        }

        foreach ($this->mediaList as $index => $media) {
            echo "\nMedia " . ($index + 1) . "\n";
            echo $media->getDetail() . "\n";
        }
    }

    // Mencari media berdasarkan judul
    public function searchMedia(string $title): ?Media
    {
        foreach ($this->mediaList as $media) {

            if (
                stripos($media->getTitle(), $title) !== false
            ) {
                return $media;
            }
        }
    
        return null;
    }

    // Mengambil seluruh daftar media
    public function getMediaList(): array
    {
        return $this->mediaList;
    }
}
