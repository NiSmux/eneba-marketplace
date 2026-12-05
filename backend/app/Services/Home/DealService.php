<?php

namespace App\Services\Home;

use App\Models\Product;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

/**
 * Deals: products whose cheapest offer is well below what the other sellers ask. Computed live from
 * `offers`, so a deal can never advertise a price nobody is actually selling at.
 */
class DealService
{
    /** A product needs this many offers before "cheaper than average" means anything. */
    public const MIN_OFFERS = 3;

    /** Cheapest offer must be at least this many percent below the average offer. */
    public const MIN_SAVINGS_PERCENT = 15;

    /** @return Collection<int, Product> products with from_price_cents, offers_count, average_price_cents, savings_percent */
    public function top(int $limit): Collection
    {
        $offers = DB::table('offers')
            ->select('product_id')
            ->selectRaw('MIN(price_cents) AS from_price_cents')
            ->selectRaw('COUNT(*) AS offers_count')
            ->selectRaw('ROUND(AVG(price_cents)) AS average_price_cents')
            ->groupBy('product_id')
            ->havingRaw('COUNT(*) >= ?', [self::MIN_OFFERS]);

        return Product::query()
            ->joinSub($offers, 'o', 'o.product_id', '=', 'products.id')
            ->select('products.*', 'o.from_price_cents', 'o.offers_count', 'o.average_price_cents')
            ->selectRaw('ROUND((o.average_price_cents - o.from_price_cents) * 100.0 / o.average_price_cents) AS savings_percent')
            ->whereRaw('(o.average_price_cents - o.from_price_cents) * 100.0 / o.average_price_cents >= ?', [self::MIN_SAVINGS_PERCENT])
            ->orderByDesc('savings_percent')
            ->orderBy('products.id')
            ->limit($limit)
            ->get();
    }
}
