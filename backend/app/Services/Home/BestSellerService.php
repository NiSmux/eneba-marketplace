<?php

namespace App\Services\Home;

use App\Models\Product;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

/** Best sellers: the ranking in the `best_sellers` table, joined with price data for the cards. */
class BestSellerService
{
    /** @return Collection<int, Product> products with from_price_cents, offers_count, rank, units_sold */
    public function top(int $limit): Collection
    {
        $offers = DB::table('offers')
            ->select('product_id')
            ->selectRaw('MIN(price_cents) AS from_price_cents')
            ->selectRaw('COUNT(*) AS offers_count')
            ->groupBy('product_id');

        // Inner join on offers: a best seller nobody currently sells would be a dead card.
        return Product::query()
            ->joinSub($offers, 'o', 'o.product_id', '=', 'products.id')
            ->join('best_sellers as bs', 'bs.product_id', '=', 'products.id')
            ->select('products.*', 'o.from_price_cents', 'o.offers_count', 'bs.rank', 'bs.units_sold')
            ->orderBy('bs.rank')
            ->limit($limit)
            ->get();
    }
}
