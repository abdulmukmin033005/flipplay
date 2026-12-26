<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Http;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        // withoutVerifying() hanya untuk lokal: mencegah error SSL (cURL error 60) di XAMPP/Windows
        $response = Http::withoutVerifying()
            ->timeout(15)
            ->get('https://jsonplaceholder.typicode.com/users');

        if ($response->failed()) {
            $this->command->error('Gagal mengambil data dari jsonplaceholder.');
            return;
        }

        foreach ($response->json() as $item) {
            User::updateOrCreate(
                ['email' => $item['email']],
                [
                    'name' => $item['name'],
                    'password' => Hash::make('password'),
                ]
            );
        }

        $this->command->info('Berhasil mengimpor ' . count($response->json()) . ' pengguna.');
    }
}