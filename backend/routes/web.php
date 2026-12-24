<?php

use App\Http\Controllers\Admin\AuthController;
use App\Http\Controllers\Admin\BusinessProfileController;
use App\Http\Controllers\Admin\ContactController;
use App\Http\Controllers\Admin\PasswordResetController;
use App\Http\Controllers\Admin\ServiceController;
use App\Http\Middleware\ResolveBusiness;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

Route::prefix('api/admin')->group(function () {
    Route::get('/csrf-cookie', fn () => response()->noContent());
    Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:admin-login');
    Route::post('/forgot-password', [PasswordResetController::class, 'requestLink'])->middleware('throttle:admin-password');
    Route::post('/reset-password', [PasswordResetController::class, 'reset'])->middleware('throttle:admin-password');
    Route::middleware('auth')->group(function () {
        Route::get('/me', [AuthController::class, 'me']);
        Route::get('/businesses', function (Request $request) {
            return response()->json($request->user()->businesses()
                ->where('businesses.active', true)
                ->orderBy('businesses.name')
                ->get(['businesses.id', 'businesses.name', 'businesses.slug', 'businesses.timezone'])
                ->map(fn ($business) => [
                    'id' => $business->id,
                    'name' => $business->name,
                    'slug' => $business->slug,
                    'timezone' => $business->timezone,
                    'role' => $business->pivot->role,
                ]));
        });
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::middleware(ResolveBusiness::class)->group(function () {
            Route::get('business-profile', [BusinessProfileController::class, 'show']);
            Route::patch('business-profile', [BusinessProfileController::class, 'update']);
            Route::apiResource('services', ServiceController::class)->except(['update']);
            Route::put('services/{service}', [ServiceController::class, 'update'])->name('services.replace');
            Route::patch('services/{service}', [ServiceController::class, 'update'])->name('services.update');
            Route::apiResource('contacts', ContactController::class)->only(['index', 'show']);
            Route::put('contacts/{contact}', [ContactController::class, 'update'])->name('contacts.replace');
            Route::patch('contacts/{contact}', [ContactController::class, 'update'])->name('contacts.update');
        });
    });
});
