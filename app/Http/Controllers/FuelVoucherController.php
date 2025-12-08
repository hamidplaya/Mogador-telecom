<?php

namespace App\Http\Controllers;

use App\Models\FuelVoucher;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class FuelVoucherController extends Controller
{
    public function index(Request $request)
    {
        $search = $request->query('search');
        $perPage = $request->query('per_page', 10);

        $query = FuelVoucher::query()->with(['vehicle', 'technician', 'creator']);

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('voucher_number', 'LIKE', "%$search%")
                   ->orWhere('fuel_type', 'LIKE', "%$search%")
                   ->orWhere('station_name', 'LIKE', "%$search%")
                ->orWhereHas('technician', function ($q2) use ($search) {
                    $q2->where('name', 'LIKE', "%$search%");
                })
                ->orWhereHas('vehicle', function ($q2) use ($search) {
                    $q2->where('name', 'LIKE', "%$search%");
                });
            });
        }
        // ⚡ إذا كان per_page = all → رجّع جميع السجلات بدون paginate
        if ($perPage === 'all') {
            return response()->json([
                'data' => $query->orderBy('id', 'DESC')->get(),
                'current_page' => 1,
                'last_page' => 1,
                'per_page' => 'all',
                'total' => $query->count(),
            ]);
        }
        return response()->json(
            $query->orderBy('id', 'DESC')->paginate($perPage)
        );
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'voucher_number'   => ['required', 'string', 'max:50'],
            'vehicle_id'       => ['required', 'exists:vehicles,id'],
            'technician_id'    => ['required', 'exists:technicians,id'],
            'voucher_date'     => ['required', 'date'],
            'fuel_type'        => 'required|string|in:Essense,Diesel,Autre',
            'quantity_liters'  => ['nullable', 'numeric', 'min:0'],
            'unit_price'       => ['nullable', 'numeric', 'min:0'],
            'total_amount'     => ['required', 'numeric', 'min:0'],
            'station_name'     => ['nullable', 'string', 'max:100'],
            'notes'            => ['nullable', 'string'],
        ]);

        $data['created_by'] = auth()->id();

        $fuelVoucher = FuelVoucher::create($data);

        return response()->json([
            'message' => 'Bon de carburant créé avec succès',
            'data' => $fuelVoucher
        ], 201);
    }

    public function update(Request $request, FuelVoucher $fuelvoucher)
    {

        $validated = $request->validate([
            'voucher_number'   => ['required', 'string', 'max:50'],
            'vehicle_id'       => ['required', 'exists:vehicles,id'],
            'technician_id'    => ['required', 'exists:technicians,id'],
            'voucher_date'     => ['required', 'date'],
            'fuel_type'        => 'required|string|in:Essense,Diesel,Autre',
            'quantity_liters'  => ['nullable', 'numeric', 'min:0'],
            'unit_price'       => ['nullable', 'numeric', 'min:0'],
            'total_amount'     => ['required', 'numeric', 'min:0'],
            'station_name'     => ['nullable', 'string', 'max:100'],
            'notes'            => ['nullable', 'string'],
        ]);

        $fuelvoucher->update($validated);

        return response()->json(['message' => 'Bon de carburant mise à jour avec succès.']);
    }
    public function updateStatus(Request $request, FuelVoucher $fuelvoucher)
    {
        $data = $request->validate([
            'is_finished' => 'required|boolean',
            'end_date'    => 'nullable|date',
        ]);

        $fuelvoucher->is_finished = $data['is_finished'];
        $fuelvoucher->end_date    = $data['is_finished'] ? $data['end_date'] : null;

        $fuelvoucher->save();

        return response()->json([
            'message' => 'Statut du Bon mis à jour avec succès.',
        ]);
    }
    public function destroy(FuelVoucher $fuelvoucher)
    {
        try {
            // حذف نهائي (force delete)
            $fuelvoucher->forceDelete();

            return response()->json([
                'message' => 'Bon de carburant supprimée avec succès.تم حذف البون بنجاح',
            ]);
        } catch (\Illuminate\Database\QueryException $e) {
            // التحقق من خطأ الـ FK (SQLSTATE 23000)
            if ($e->getCode() === "23000") {
                return response()->json([
                    'message' => "Impossible de supprimer ce Bon car il contient des projets liés.لا يمكن حذف هذا البون لأنه مرتبط بتوزيعات على مشاريع"
                ], 403); // 409 Conflict
            }

            // غير ذلك → رسالة عامة
            return response()->json([
                'message' => "Erreur lors de la suppression de Bon de carburant.",
                'error'   => $e->getMessage()
            ], status: 500);
        }
    }
    /**
     * نجيب آخر رقم FuelVoucher مع عمل format جديد
     */
    public function latestNumber()
    {

        // نجيب أعلى رقم موجود
        $lastNumber = FuelVoucher::selectRaw('MAX(CAST(SUBSTRING(voucher_number, 5) AS UNSIGNED)) as max_voucher_number')->first()->max_voucher_number;

        $number = $lastNumber ? $lastNumber + 1 : 1;

        $numberStr = 'BV-' . str_pad($number, 3, '0', STR_PAD_LEFT);

        return response()->json(['voucher_number' => $numberStr]);
    }

}
