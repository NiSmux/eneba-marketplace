<?php

namespace App\Services;

use App\Models\Product;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Query\Builder as QueryBuilder;
use Illuminate\Support\Facades\DB;

/**
 * All catalog read logic lives here so the controllers stay thin and the
 * product list and the filter sidebar are guaranteed to use the same filtering rules.
 *
 * Filters array shape (see ProductIndexRequest::filters()):
 *   q: ?string, type/platform/region/genre/os: string[],
 *   price_min: ?int (cents), price_max: ?int (cents)
 */
class ProductCatalog
{
    public const SORTS = ['popular', 'newest', 'price_asc', 'price_desc', 'name_asc'];

    /** Columns on `products` that can be filtered with a list of values. */
    public const FACETS = ['type', 'platform', 'genre', 'region'];

    /**
     * Minimum pg_trgm word_similarity for a name to count as a typo-tolerant match. Chosen by measuring
     * real typos on the seeded catalog ("cyberpnk", "mincraft", "elden rng", "gamepass" all score >= 0.58)
     * against unrelated junk ("xqzvbn", "asdfgh" score <= 0.14): 0.4 lets in noise ("hads" also finds Halo
     * and Diablo), 0.6 loses real typos.
     */
    public const SEARCH_SIMILARITY = 0.5;

    /**
     * Base query: every product that has at least one offer, joined with its
     * cheapest price and offer count, with all filters applied except those named in $except.
     *
     * Why a joined aggregate instead of a correlated subquery per column: the price filter,
     * the price sort and the displayed price all need the same value, and a join computes it
     * once per product. Inner join = products with no offers are not sellable, so they are hidden.
     *
     * @param  array<string, mixed>  $filters
     * @param  string[]  $except  filter names to skip (used for faceted counts)
     */
    public function query(array $filters, array $except = []): Builder
    {
        $offers = DB::table('offers')
            ->select('product_id')
            ->selectRaw('MIN(price_cents) AS from_price_cents')
            ->selectRaw('COUNT(*) AS offers_count')
            ->groupBy('product_id');

        $query = Product::query()->joinSub($offers, 'o', 'o.product_id', '=', 'products.id');

        $skip = fn (string $name): bool => in_array($name, $except, true);

        if (! $skip('q') && filled($filters['q'] ?? null)) {
            // A name matches the search if it CONTAINS the text (partial names: "witch" -> The Witcher)
            // or is trigram-similar to it (typos: "cyberpnk" -> Cyberpunk). word_similarity compares the
            // query with the best-matching stretch of the name, so a short query still finds a long title.
            $search = $filters['q'];
            $query->where(function ($match) use ($search) {
                $match->where('products.name', 'ILIKE', '%'.$this->escapeLike($search).'%')
                    ->orWhereRaw('word_similarity(?, products.name) >= ?', [$search, self::SEARCH_SIMILARITY]);
            });
        }

        foreach (self::FACETS as $facet) {
            if (! $skip($facet) && ! empty($filters[$facet])) {
                $query->whereIn("products.{$facet}", $filters[$facet]);
            }
        }

        // Operating systems live in their own table (a product can run on several), so this
        // is a "has any of these" check. whereIn + subquery avoids duplicating product rows
        // the way a join would when two selected systems both match.
        if (! $skip('os') && ! empty($filters['os'])) {
            $query->whereIn(
                'products.id',
                DB::table('product_operating_systems')
                    ->select('product_id')
                    ->whereIn('operating_system', $filters['os'])
            );
        }

        // Price filters apply to the cheapest offer: the price the shopper sees on the card.
        if (! $skip('price_min') && isset($filters['price_min'])) {
            $query->where('o.from_price_cents', '>=', $filters['price_min']);
        }
        if (! $skip('price_max') && isset($filters['price_max'])) {
            $query->where('o.from_price_cents', '<=', $filters['price_max']);
        }

        return $query;
    }

    /**
     * @param  array<string, mixed>  $filters
     */
    public function paginate(array $filters, string $sort, int $perPage): LengthAwarePaginator
    {
        $query = $this->query($filters)
            ->select('products.*', 'o.from_price_cents', 'o.offers_count');

        $this->applySort($query, $sort, $filters['q'] ?? null);

        return $query->paginate($perPage)->withQueryString();
    }

    /**
     * Sidebar data. Each facet is counted with every OTHER filter applied but not its own,
     * so ticking "Steam" still shows how many Xbox / PlayStation products match the rest
     * of the filters (that is what lets users switch or add a value). The same trick is
     * used for the price range.
     *
     * @param  array<string, mixed>  $filters
     * @return array<string, mixed>
     */
    public function facets(array $filters): array
    {
        $result = [];

        foreach (self::FACETS as $facet) {
            // $facet comes from the FACETS constant, never from user input, so interpolating it is safe.
            // Products without a value (e.g. no genre on a gift card) are not an option, so skip NULL.
            $result[$facet] = $this->countBy(
                $this->query($filters, [$facet])->toBase()->whereNotNull("products.{$facet}"),
                "products.{$facet}",
            );
        }

        $result['os'] = $this->countBy(
            $this->query($filters, ['os'])
                ->toBase()
                ->join('product_operating_systems AS pos', 'pos.product_id', '=', 'products.id'),
            'pos.operating_system',
        );

        $range = $this->query($filters, ['price_min', 'price_max'])
            ->toBase()
            ->selectRaw('MIN(o.from_price_cents) AS min_cents, MAX(o.from_price_cents) AS max_cents')
            ->first();

        $result['price_range'] = [
            'min_cents' => $range?->min_cents !== null ? (int) $range->min_cents : null,
            'max_cents' => $range?->max_cents !== null ? (int) $range->max_cents : null,
        ];

        return $result;
    }

    /**
     * "SELECT <column>, COUNT(*) ... GROUP BY <column>" over an already-filtered query,
     * most frequent first. $column is always a trusted constant, never user input.
     *
     * @return array<int, array{value: string, count: int}>
     */
    private function countBy(QueryBuilder $query, string $column): array
    {
        return $query
            ->selectRaw("{$column} AS facet_value, COUNT(*) AS facet_count")
            ->groupBy($column)
            ->orderByDesc('facet_count')
            ->orderBy('facet_value')
            ->get()
            ->map(fn ($row) => ['value' => $row->facet_value, 'count' => (int) $row->facet_count])
            ->all();
    }

    /** Escape LIKE wildcards so a user typing "100%" or "a_b" searches for those characters literally. */
    private function escapeLike(string $text): string
    {
        return addcslashes($text, '\\%_');
    }

    private function applySort(Builder $query, string $sort, ?string $search): void
    {
        match ($sort) {
            'newest' => $query->orderByRaw('products.release_date DESC NULLS LAST'),
            'price_asc' => $query->orderBy('o.from_price_cents'),
            'price_desc' => $query->orderByDesc('o.from_price_cents'),
            'name_asc' => $query->orderBy('products.name'),
            default => $this->orderByPopularity($query, $search),
        };

        // Deterministic tie-breaker: without it, rows with equal sort values can swap
        // between pages and show up twice or not at all while paginating.
        $query->orderBy('products.id');
    }

    /**
     * The default order. Without a search it is "most competing offers first" (we have no sales data,
     * and more sellers is a fair proxy for popularity). While searching, match quality comes first,
     * so the best answer to the query is on top and popularity only breaks ties: a name with a word
     * starting with the query, then the closest trigram score.
     */
    private function orderByPopularity(Builder $query, ?string $search): void
    {
        if ($search !== null && $search !== '') {
            $term = $this->escapeLike($search);
            $query
                ->orderByRaw('(products.name ILIKE ? OR products.name ILIKE ?) DESC', ["{$term}%", "% {$term}%"])
                ->orderByRaw('word_similarity(?, products.name) DESC', [$search]);
        }

        $query->orderByDesc('o.offers_count')->orderBy('products.name');
    }
}
