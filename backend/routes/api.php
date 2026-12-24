<?php

use App\Http\Controllers\LocalAssistantController;
use App\Http\Controllers\PublicBusinessProfileController;
use App\Models\Business;
use App\Models\Contact;
use App\Models\Service;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/businesses/{slug}/profile', [PublicBusinessProfileController::class, 'show']);

Route::get('/businesses/{slug}/services', function (string $slug) {
    $business = Business::query()->where('slug', $slug)->where('active', true)->firstOrFail();

    return Service::query()->where('business_id', $business->id)->where('active', true)
        ->orderBy('sort_order')->orderBy('id')->get(['id', 'name', 'description', 'price', 'duration']);
});

Route::post('/businesses/{slug}/contacts', function (Request $request, string $slug) {
    $business = Business::query()->where('slug', $slug)->where('active', true)->firstOrFail();
    $data = $request->validate([
        'name' => ['required', 'string', 'min:2', 'max:100'],
        'email' => ['required', 'email', 'max:255'],
        'phone' => ['nullable', 'string', 'max:50', 'regex:/^[0-9+()\-\s]+$/'],
        'message' => ['required', 'string', 'min:10', 'max:2000'],
    ]);
    $contact = new Contact($data);
    $contact->business_id = $business->id;
    $contact->save();

    return response()->json(['message' => 'Mensaje recibido correctamente.'], 201);
})->middleware('throttle:5,60');

Route::post('/businesses/{slug}/assistant', LocalAssistantController::class)->middleware('throttle:10,1');
