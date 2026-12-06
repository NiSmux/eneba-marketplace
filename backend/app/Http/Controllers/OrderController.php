<?php

namespace App\Http\Controllers;

use App\Http\Resources\OrderResource;
use App\Models\Order;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/** The signed-in user's own orders. Another user's order id is a plain 404, not a 403. */
class OrderController extends Controller
{
    private const HISTORY_LIMIT = 100;

    public function index(Request $request): JsonResponse
    {
        $orders = Order::where('user_id', $request->user()->id)
            ->where('status', Order::STATUS_PAID)
            ->with('items')
            ->orderByDesc('id')
            ->limit(self::HISTORY_LIMIT)
            ->get();

        return response()->json(['data' => $orders->map(fn ($o) => (new OrderResource($o))->resolve())->all()]);
    }

    public function show(Request $request, int $order): JsonResponse
    {
        $found = Order::where('user_id', $request->user()->id)
            ->where('status', Order::STATUS_PAID)
            ->with('items.keys')
            ->findOrFail($order);

        return response()->json(['data' => OrderResource::detailed($found)->resolve()]);
    }
}
