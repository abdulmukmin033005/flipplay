<?php
namespace App\Models;

class User
{
    private string $name;
    private string $userId;
    private array $collection = [];

    public function __construct(string $name, string $userId)
    {
        $this->name = $name;
        $this->userId = $userId;
    }

    public function addToCollection(Media $media): void
    {
        $this->collection[] = $media;

        echo $media->getTitle()
            . " berhasil ditambahkan ke koleksi.\n";
    }

    public function showCollection(): void
    {
        echo "\n=== KOLEKSI PENGGUNA ===\n";
        echo "Nama: {$this->name}\n";
        echo "ID: {$this->userId}\n";

        if (empty($this->collection)) {
            echo "Koleksi masih kosong.\n";
            return;
        }

        foreach ($this->collection as $index => $media) {
            echo "\nKoleksi " . ($index + 1) . "\n";
            echo $media->getDetail() . "\n";
        }
    }

    public function getName(): string
    {
        return $this->name;
    }

    public function getCollection(): array
    {
        return $this->collection;
    }

    public function getUserId(): string
    {
        return $this->userId;
    }
}
