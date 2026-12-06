<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * An order. Keys are included only when the resource is built with `withKeys: true` (order detail and
 * the checkout response), never in the history list.
 *
 * @mixin \App\Models\Order
 */
class OrderResource extends JsonResource
{
    public bool $withKeys = false;

    public static function detailed(\App\Models\Order $order): static
    {
        $resource = new static($order);
        $resource->withKeys = true;

        return $resource;
    }

    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'status' => $this->status,
            'total_cents' => $this->total_cents,
            'currency' => $this->currency,
            'created_at' => $this->created_at?->toIso8601String(),
            'items' => $this->items->sortBy('id')->map(fn ($item) => [
                'id' => $item->id,
                'product_name' => $item->product_name,
                'product_slug' => $item->product_slug,
                'product_type' => $item->product_type,
                'platform' => $item->platform,
                'region' => $item->region,
                'seller_name' => $item->seller_name,
                'unit_price_cents' => $item->unit_price_cents,
                'quantity' => $item->quantity,
                // $key->code is readable here; it is only hidden from automatic JSON serialization.
                'keys' => $this->withKeys ? $item->keys->sortBy('id')->pluck('code')->values()->all() : [],
            ])->values()->all(),
        ];
    }
}
