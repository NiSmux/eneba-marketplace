<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;

// Used by Render's health check and for a quick "is the DB reachable" test.
Route::get('/health', function () {
    DB::select('select 1');

    return response()->json(['status' => 'ok']);
});

Route::middleware('auth:sanctum')->get('/user', fn (Request $request) => $request->user());
