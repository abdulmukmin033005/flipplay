<?php
namespace App\Models;

class Media
{
    // Property
    private string $title;
    private string $genre;
    private int $year;

    // Constructor
    public function __construct(
        string $title,
        string $genre,
        int $year
    ) {
        $this->title = $title;
        $this->genre = $genre;
        $this->year = $year;
    }

    // Mengambil judul media
    public function getTitle(): string
    {
        return $this->title;
    }

    // Menampilkan detail media
    public function getDetail(): string
    {
        return "Judul: {$this->title}\n" .
               "Genre: {$this->genre}\n" .
               "Tahun: {$this->year}";
    }
}
