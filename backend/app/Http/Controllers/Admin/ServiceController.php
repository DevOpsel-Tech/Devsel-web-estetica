<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\SaveServiceRequest;
use App\Models\Service;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ServiceController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        return response()->json(Service::query()->where('business_id', $request->attributes->get('business')->id)->orderBy('sort_order')->orderBy('id')->get());
    }

    public function store(SaveServiceRequest $request): JsonResponse
    {
        $service = new Service($request->validated());
        $service->business_id = $request->attributes->get('business')->id;
        $service->save();

        return response()->json($service, 201);
    }

    public function show(Request $request, int $service): JsonResponse
    {
        return response()->json($this->findService($request, $service));
    }

    public function update(SaveServiceRequest $request, int $service): JsonResponse
    {
        $service = $this->findService($request, $service);
        $service->update($request->validated());

        return response()->json($service->refresh());
    }

    public function destroy(Request $request, int $service): JsonResponse
    {
        $this->findService($request, $service)->delete();

        return response()->json(null, 204);
    }

    private function findService(Request $request, int $id): Service
    {
        return Service::query()->where('business_id', $request->attributes->get('business')->id)->findOrFail($id);
    }
}
