<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DemoUserSeeder extends Seeder
{
    public function run(): void
    {
        // Convenience account for reviewers: demo@example.com / password
        User::updateOrCreate(
            ['email' => 'demo@example.com'],
            ['name' => 'Demo Buyer', 'password' => Hash::make('password')]
        );
    }
}
