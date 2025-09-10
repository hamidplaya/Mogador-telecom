<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class EquipmentsTableSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        //
        DB::table('equipments')->insert([
            [
                'name' => 'Laptop Dell Latitude 5520',
                'unit_cost' => 1200.50,
                'quantity' => 5,
                'created_by' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'name' => 'Cisco Router 2900',
                'unit_cost' => 850.00,
                'quantity' => 2,
                'created_by' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'name' => 'HP LaserJet Pro Printer',
                'unit_cost' => 300.00,
                'quantity' => 3,
                'created_by' => 2,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'name' => 'Fiber Optic Cable 100m',
                'unit_cost' => 75.25,
                'quantity' => 10,
                'created_by' => 2,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'name' => 'Network Switch 24 Ports',
                'unit_cost' => 450.00,
                'quantity' => 4,
                'created_by' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ]);
    }
}
