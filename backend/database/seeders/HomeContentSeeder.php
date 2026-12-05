<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

/**
 * Homepage content: hero banners and the best-seller ranking. Safe to run on its own and repeatedly
 * (`php artisan db:seed --class=HomeContentSeeder`): it replaces only these two tables and never
 * touches products, offers, keys or orders. Deals need no seeding: they are computed from offers.
 */
class HomeContentSeeder extends Seeder
{
    /** [title, subtitle, cta label, in-app link, hue] */
    private const BANNERS = [
        ['Games under €15', 'Hundreds of keys from trusted sellers, cheapest offers first.', 'Shop cheap games', '/store?type=Game&max=15&sort=price_asc', 262],
        ['Gift cards for every platform', 'Steam, Xbox, PlayStation and more, delivered as a key in seconds.', 'Browse gift cards', '/store?type=Gift+card', 168],
        ['Fresh releases', 'The newest games first.', 'See what is new', '/store?type=Game&sort=newest', 330],
        ['Play on Linux', 'Games that run on Linux, ready to redeem.', 'Show Linux games', '/store?os=Linux', 28],
    ];

    private const BEST_SELLER_COUNT = 12;

    public function run(): void
    {
        mt_srand(20261205); // same ranking numbers on every run

        DB::transaction(function () {
            DB::table('banners')->delete();
            DB::table('best_sellers')->delete();

            $now = now();
            DB::table('banners')->insert(array_map(fn (array $b, int $i) => [
                'title' => $b[0],
                'subtitle' => $b[1],
                'cta_label' => $b[2],
                'link' => $b[3],
                'hue' => $b[4],
                'position' => $i + 1,
                'is_active' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ], self::BANNERS, array_keys(self::BANNERS)));

            // One entry per game title (the same game on several platforms/regions would fill the
            // block with repeats), preferring the variants a European buyer can activate and the ones
            // with the most seller competition.
            $candidates = DB::table('products as p')
                ->join('offers as o', 'o.product_id', '=', 'p.id')
                ->where('p.type', 'Game')
                ->whereIn('p.region', ['Global', 'Europe'])
                ->groupBy('p.id', 'p.name')
                ->orderByRaw('COUNT(*) DESC')
                ->orderBy('p.id')
                ->get(['p.id', 'p.name']);

            $rows = [];
            $seen = [];
            $units = 52000;
            foreach ($candidates as $candidate) {
                if (isset($seen[$candidate->name])) {
                    continue;
                }
                $seen[$candidate->name] = true;
                $units -= mt_rand(2500, 4500);
                $rows[] = [
                    'product_id' => $candidate->id,
                    'rank' => count($rows) + 1,
                    'units_sold' => max(1000, $units),
                    'created_at' => $now,
                    'updated_at' => $now,
                ];
                if (count($rows) === self::BEST_SELLER_COUNT) {
                    break;
                }
            }
            DB::table('best_sellers')->insert($rows);
        });
    }
}
