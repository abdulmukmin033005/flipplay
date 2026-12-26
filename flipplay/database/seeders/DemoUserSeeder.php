<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class DemoUserSeeder extends Seeder
{
    public function run(): void
    {
        foreach (['user', 'creator'] as $role) {
            User::updateOrCreate(
                ['email' => "$role@flipplay.test"],
                ['name' => "Demo $role", 'password' => 'password', 'role' => $role],
            );
        }
    }
}