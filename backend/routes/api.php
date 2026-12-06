<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\CheckoutController;
use App\Http\Controllers\FilterController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\OfferController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\ProductController;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;

// Used by Render's health check and for a quick "is the DB reachable" test.
Route::get('/health', function () {
    DB::select('select 1');

    return response()->json(['status' => 'ok']);
});

// Homepage blocks (public): one endpoint per block
Route::get('/home/banners', [HomeController::class, 'banners']);
Route::get('/home/best-sellers', [HomeController::class, 'bestSellers']);
Route::get('/home/deals', [HomeController::class, 'deals']);

// Catalog (public)
Route::get('/products', [ProductController::class, 'index']);
Route::get('/products/{slug}', [ProductController::class, 'show']);
Route::get('/offers', [OfferController::class, 'index']);
Route::get('/filters', [FilterController::class, 'index']);

// Authentication. Register and login are throttled per IP to slow down password guessing.
Route::post('/auth/register', [AuthController::class, 'register'])->middleware('throttle:10,1');
Route::post('/auth/login', [AuthController::class, 'login'])->middleware('throttle:10,1');

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/auth/me', [AuthController::class, 'me']);

    // Buying and order history: signed-in users only.
    Route::post('/checkout', [CheckoutController::class, 'store'])->middleware('throttle:20,1');
    Route::get('/orders', [OrderController::class, 'index']);
    Route::get('/orders/{order}', [OrderController::class, 'show'])->whereNumber('order');
});
