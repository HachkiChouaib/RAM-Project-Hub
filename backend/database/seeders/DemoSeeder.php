<?php

namespace Database\Seeders;

use App\Models\Comment;
use App\Models\Progress;
use App\Models\Project;
use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Hash;

class DemoSeeder extends Seeder
{
    /**
     * Demo accounts + sample data so the platform is usable immediately.
     * All passwords are "password".
     */
    public function run(): void
    {
        $admin = User::query()->firstOrCreate(
            ['email' => 'admin@ram.ma'],
            [
                'name' => 'Admin RAM',
                'password' => Hash::make('password'),
                'role_id' => Role::query()->where('name', Role::ADMIN)->value('id'),
                'is_active' => true,
            ]
        );

        $supervisor = User::query()->firstOrCreate(
            ['email' => 'supervisor@ram.ma'],
            [
                'name' => 'Yassine El Amrani',
                'password' => Hash::make('password'),
                'role_id' => Role::query()->where('name', Role::SUPERVISOR)->value('id'),
                'is_active' => true,
            ]
        );

        $studentRoleId = Role::query()->where('name', Role::STUDENT)->value('id');

        $students = collect([
            ['name' => 'Salma Bennani', 'email' => 'salma@ram.ma'],
            ['name' => 'Omar Tazi', 'email' => 'omar@ram.ma'],
            ['name' => 'Imane Cherkaoui', 'email' => 'imane@ram.ma'],
        ])->map(fn ($s) => User::query()->firstOrCreate(
            ['email' => $s['email']],
            [
                'name' => $s['name'],
                'password' => Hash::make('password'),
                'role_id' => $studentRoleId,
                'is_active' => true,
            ]
        ));

        // ---- Sample project supervised by the supervisor -------------------
        $project = Project::query()->firstOrCreate(
            ['title' => 'Refonte du portail Digital Factory'],
            [
                'description' => "Concevoir et développer le nouveau portail interne de la Digital Factory : "
                    . "design system, authentification et tableau de bord.",
                'status' => Project::STATUS_IN_PROGRESS,
                'start_date' => Carbon::now()->subWeeks(2)->toDateString(),
                'end_date' => Carbon::now()->addWeeks(6)->toDateString(),
                'supervisor_id' => $supervisor->id,
            ]
        );

        // Assign the first two students
        $project->students()->syncWithoutDetaching([
            $students[0]->id => ['assigned_at' => Carbon::now()->subWeeks(2)],
            $students[1]->id => ['assigned_at' => Carbon::now()->subWeeks(2)],
        ]);

        $project2 = Project::query()->firstOrCreate(
            ['title' => 'Application mobile de fidélité Safar Flyer'],
            [
                'description' => "Prototype d'une application mobile de fidélité pour les voyageurs.",
                'status' => Project::STATUS_PENDING,
                'start_date' => Carbon::now()->toDateString(),
                'end_date' => Carbon::now()->addWeeks(8)->toDateString(),
                'supervisor_id' => $supervisor->id,
            ]
        );
        $project2->students()->syncWithoutDetaching([
            $students[2]->id => ['assigned_at' => Carbon::now()],
        ]);

        // ---- Sample progress + comment ------------------------------------
        $progress = Progress::query()->firstOrCreate(
            [
                'project_id' => $project->id,
                'student_id' => $students[0]->id,
                'title' => 'Maquettes du tableau de bord',
            ],
            [
                'description' => "Première version des maquettes haute-fidélité du tableau de bord administrateur.",
                'figma_link' => 'https://www.figma.com/file/demo/ram-project-hub',
            ]
        );

        Comment::query()->firstOrCreate(
            [
                'progress_id' => $progress->id,
                'supervisor_id' => $supervisor->id,
                'content' => "Très bon début ! Pense à harmoniser les marges avec la charte Royal Air Maroc.",
            ]
        );
    }
}
