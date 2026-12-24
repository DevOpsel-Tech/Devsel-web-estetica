<?php

namespace App\Http\Controllers;

use App\Models\Business;
use Illuminate\Http\JsonResponse;

class PublicBusinessProfileController extends Controller
{
    public function show(string $slug): JsonResponse
    {
        $business = Business::query()
            ->where('slug', $slug)
            ->where('active', true)
            ->firstOrFail();

        return response()->json([
            'name' => $business->name,
            'description' => $business->description,
            'address' => $business->address,
            'phone' => $business->phone,
            'whatsapp' => $business->whatsapp,
            'opening_hours' => $business->opening_hours,
        ]);
    }
}
