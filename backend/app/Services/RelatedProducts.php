<?php

namespace App\Services;

use App\Models\Product;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

/** "Players also viewed": other platform/region versions of the same game first, then similar products. */
class RelatedProducts
{
    /** @return Collection<int, Product> products with from_price_cents and offers_count */
    public function for(Product $product, int $limit): Collection
    {
        $variants = $this->query()
            ->where('products.name', $product->name)
            ->where('products.id', '!=', $product->id)
            ->orderBy('products.platform')
            ->orderBy('products.region')
            ->orderBy('products.id')
            ->limit($limit)
            ->get();

        $missing = $limit - $variants->count();
        if ($missing <= 0) {
            return $variants;
        }

        // Not enough variants (gift cards have none): fill up with the most popular products of the
        // same kind, sharing the genre when the product has one.
        $similar = $this->query()
            ->where('products.type', $product->type)
            ->where('products.name', '!=', $product->name)
            ->when($product->genre !== null, fn ($q) => $q->where('products.genre', $product->genre))
            ->orderByDesc('o.offers_count')
            ->orderBy('products.id')
            ->limit($missing * 6) // headroom: variants of one title must not eat all the slots
            ->get()
            ->unique('name')
            ->take($missing);

        return $variants->concat($similar)->values();
    }

    private function query(): \Illuminate\Database\Eloquent\Builder
    {
        $offers = DB::table('offers')
            ->select('product_id')
            ->selectRaw('MIN(price_cents) AS from_price_cents')
            ->selectRaw('COUNT(*) AS offers_count')
            ->groupBy('product_id');

        return Product::query()
            ->joinSub($offers, 'o', 'o.product_id', '=', 'products.id')
            ->select('products.*', 'o.from_price_cents', 'o.offers_count');
    }
}
