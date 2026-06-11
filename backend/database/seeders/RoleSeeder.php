<?php

namespace Database\Seeders;

use App\Models\Role;
use Illuminate\Database\Seeder;

class RoleSeeder extends Seeder
{
    public function run(): void
    {
        foreach (Role::all_names() as $name) {
            Role::query()->firstOrCreate(['name' => $name]);
        }
    }
}
