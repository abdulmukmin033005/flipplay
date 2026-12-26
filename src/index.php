<?php


require_once __DIR__ . '/Models/Media.php';
require_once __DIR__ . '/Models/Anime.php';
require_once __DIR__ . '/Models/User.php';
require_once __DIR__ . '/Services/Library.php';

use App\Models\User;
use App\Services\Library;

echo "===== DEMO FLIPPLAY =====\n";

//  objek Library
$library = new Library();

//  daftar anime
$library->showMedia();

// Mencari anime
echo "\n===== PENCARIAN ANIME =====\n";

$hasil = $library->searchMedia("Naruto");

if ($hasil !== null) {
    echo "Anime ditemukan!\n";
    echo $hasil->getDetail() . "\n";
} else {
    echo "Anime tidak ditemukan.\n";
}

//  objek User
$user = new User("Abdul Mukmin", "USR001");

// Menambahkan anime ke koleksi User
if ($hasil !== null) {
    $user->addToCollection($hasil);
}

//  koleksi User
$user->showCollection();

echo "\n===== TERIMA KASIH =====\n";
