<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Full product for the product page. Expects `offers` (with seller + stock) loaded and
 * `operatingSystems` set as a plain array attribute by the controller.
 *
 * @mixin \App\Models\Product
 */
class ProductDetailResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        $offers = $this->offers;

        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'name' => $this->name,
            'type' => $this->type,
            'platform' => $this->platform,
            'region' => $this->region,
            'genre' => $this->genre,
            'description' => $this->description,
            'cover_hue' => $this->cover_hue,
            'release_date' => $this->release_date?->toDateString(),
            'operating_systems' => $this->operating_systems,
            'currency' => 'EUR',
            'from_price_cents' => $offers->isEmpty() ? null : $offers->min('price_cents'),
            'offers' => OfferResource::collection($offers)->resolve(),
        ];
    }
}
