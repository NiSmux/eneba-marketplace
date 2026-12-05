<?php

use App\Http\Controllers\FilterController;
use App\Http\Controllers\OfferController;
use App\Http\Controllers\ProductController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;

// Used by Render's health check and for a quick "is the DB reachable" test.
Route::get('/health', function () {
    DB::select('select 1');

    return response()->json(['status' => 'ok']);
});

// Catalog (public)
Route::get('/products', [ProductController::class, 'index']);
Route::get('/products/{slug}', [ProductController::class, 'show']);
Route::get('/offers', [OfferController::class, 'index']);
Route::get('/filters', [FilterController::class, 'index']);

Route::middleware('auth:sanctum')->get('/user', fn (Request $request) => $request->user());
