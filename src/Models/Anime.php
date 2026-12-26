<?php
namespace App\Models;

class Anime extends Media
{
    // Property tambahan
    private int $episodes;

    // Constructor
    public function __construct(
        string $title,
        string $genre,
        int $year,
        int $episodes
    ) {
        parent::__construct($title, $genre, $year);

        $this->episodes = $episodes;
    }

    // Mengambil jumlah episode
    public function getEpisodes(): int
    {
        return $this->episodes;
    }

    // Override method getDetail
    public function getDetail(): string
    {
        return parent::getDetail() . "\n" .
               "Episode: {$this->episodes}";
    }
}
