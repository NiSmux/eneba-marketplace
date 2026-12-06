<?php

namespace App\Http\Resources;

use App\Support\ActivationGuide;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Full product for the product page. Expects `offers` (with seller + stock) and `related` loaded and
 * `operating_systems` set as a plain array attribute by the controller.
 *
 * @mixin \App\Models\Product
 */
class ProductDetailResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        $offers = $this->offers;
        $inStock = $offers->filter(fn ($offer) => $offer->stock > 0);

        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'name' => $this->name,
            'type' => $this->type,
            'platform' => $this->platform,
            'region' => $this->region,
            'genre' => $this->genre,
            'publisher' => $this->publisher,
            'languages' => $this->languages,
            'system_requirements' => $this->system_requirements,
            'activation_guide' => ActivationGuide::for($this->platform, $this->region),
            'description' => $this->description,
            'cover_hue' => $this->cover_hue,
            'release_date' => $this->release_date?->toDateString(),
            'operating_systems' => $this->operating_systems,
            'currency' => 'EUR',
            'from_price_cents' => $inStock->isEmpty() ? null : $inStock->min('price_cents'),
            // In-stock offers first (cheapest first), sold-out ones last so the page can show them disabled.
            'offers' => OfferResource::collection($offers)->resolve(),
            'related' => ProductResource::collection($this->related)->resolve(),
        ];
    }
}
