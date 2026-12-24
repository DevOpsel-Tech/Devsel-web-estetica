<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\UpdateBusinessProfileRequest;
use App\Models\Business;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BusinessProfileController extends Controller
{
    public function show(Request $request): JsonResponse
    {
        return response()->json($this->profileData($request->attributes->get('business')));
    }

    public function update(UpdateBusinessProfileRequest $request): JsonResponse
    {
        $business = $request->attributes->get('business');
        $data = $request->validated();

        if (array_key_exists('opening_hours', $data)) {
            $data['opening_hours'] = array_filter(
                $data['opening_hours'] ?? [],
                static fn (?string $hours): bool => $hours !== null && trim($hours) !== '',
            );
            if ($data['opening_hours'] === []) {
                $data['opening_hours'] = null;
            }
        }

        $business->update($data);

        return response()->json($this->profileData($business->refresh()));
    }

    /**
     * @return array{name: string, description: ?string, address: ?string, phone: ?string, whatsapp: ?string, opening_hours: ?array<string, string>}
     */
    private function profileData(Business $business): array
    {
        return [
            'name' => $business->name,
            'description' => $business->description,
            'address' => $business->address,
            'phone' => $business->phone,
            'whatsapp' => $business->whatsapp,
            'opening_hours' => $business->opening_hours,
        ];
    }
}
