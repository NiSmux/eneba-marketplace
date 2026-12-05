<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * A product as shown on a catalog card. Expects the query to have joined
 * `from_price_cents` and `offers_count` (see ProductCatalog::paginate()).
 *
 * @mixin \App\Models\Product
 */
class ProductResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'name' => $this->name,
            'type' => $this->type,
            'platform' => $this->platform,
            'region' => $this->region,
            'genre' => $this->genre,
            'cover_hue' => $this->cover_hue,
            'release_date' => $this->release_date?->toDateString(),
            'from_price_cents' => (int) $this->from_price_cents,
            'currency' => 'EUR',
            'offers_count' => (int) $this->offers_count,
        ];
    }
}
