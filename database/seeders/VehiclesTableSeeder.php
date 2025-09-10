<?php

namespace Database\Seeders;

use App\Models\Vehicle;
use Illuminate\Support\Facades\DB;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class VehiclesTableSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        //
         Vehicle::create([
            'name' => 'Camion Transport',
            'license_plate' => 'ABC-1234',
            'description' => 'Camion pour transport de marchandises lourdes.',
            'created_by' => 1, // تأكد أن لديك مستخدم ID=1
        ]);

        Vehicle::create([
            'name' => 'Voiture Service',
            'license_plate' => 'XYZ-5678',
            'description' => 'Véhicule de service pour les techniciens.',
            'created_by' => 1,
        ]);

        Vehicle::create([
            'name' => 'Moto Livraison',
            'license_plate' => 'MOTO-001',
            'description' => 'Moto rapide pour livraison express.',
            'created_by' => 1,
        ]);
    }
}
