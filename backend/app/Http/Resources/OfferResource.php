<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * One seller's offer. Expects `seller` loaded and `stock` (unsold key count) via withCount.
 * `product` is included only when it is loaded (the cart needs it; the product page already has it).
 *
 * @mixin \App\Models\Offer
 */
class OfferResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'price_cents' => $this->price_cents,
            'currency' => $this->currency,
            'stock' => (int) $this->stock,
            'seller' => [
                'id' => $this->seller->id,
                'name' => $this->seller->name,
                'rating' => $this->seller->rating,
                'sales_count' => $this->seller->sales_count,
            ],
            'product' => $this->whenLoaded('product', fn () => [
                'id' => $this->product->id,
                'slug' => $this->product->slug,
                'name' => $this->product->name,
                'platform' => $this->product->platform,
                'region' => $this->product->region,
                'cover_hue' => $this->product->cover_hue,
            ]),
        ];
    }
}
