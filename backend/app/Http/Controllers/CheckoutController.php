<?php

namespace App\Http\Controllers;

use App\Http\Requests\CheckoutRequest;
use App\Http\Resources\OrderResource;
use App\Services\CheckoutService;
use Illuminate\Http\JsonResponse;

class CheckoutController extends Controller
{
    public function store(CheckoutRequest $request, CheckoutService $checkout): JsonResponse
    {
        $key = $request->header('Idempotency-Key');
        $key = is_string($key) && $key !== '' ? substr($key, 0, 100) : null;

        ['order' => $order, 'replayed' => $replayed] = $checkout->checkout(
            $request->user(),
            // offer id => quantity
            collect($request->validated('items'))
                ->mapWithKeys(fn (array $item) => [(int) $item['offer_id'] => (int) $item['quantity']])
                ->all(),
            $request->validated('card_number'),
            $key,
        );

        return response()->json(['data' => OrderResource::detailed($order)->resolve()], $replayed ? 200 : 201);
    }
}
