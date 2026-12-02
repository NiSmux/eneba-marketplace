<?php

namespace Database\Seeders;

use App\Models\Product;
use App\Models\Seller;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/**
 * Generates ~230 products (a game x platform x region), 3-7 seller offers each,
 * and a few unsold keys per offer. Uses mt_srand so every run produces the same data.
 */
class CatalogSeeder extends Seeder
{
    private const PC_PLATFORMS = ['Steam', 'Epic Games', 'EA App'];

    private const PLATFORM_FACTOR = [
        'Steam' => 1.00,
        'Epic Games' => 1.00,
        'EA App' => 1.00,
        'Xbox' => 1.10,
        'PlayStation' => 1.15,
        'Nintendo' => 1.20,
    ];

    private const REGION_FACTOR = [
        'Global' => 1.00,
        'Europe' => 0.97,
        'North America' => 1.03,
        'Asia' => 0.85,
    ];

    private const SELLERS = [
        'KeyKing', 'GameVault', 'PixelPlaza', 'LootLagoon', 'NordKeys', 'BalticGames',
        'Digital Dragon', 'Zenith Keys', 'CrateCraft', 'Questline', 'TurboKeys', 'Sunrise Games',
    ];

    // [name, genre, base price in cents, platforms]
    private const GAMES = [
        ['Cyberpunk 2077', 'RPG', 2999, ['Steam', 'Xbox', 'PlayStation']],
        ['Elden Ring', 'RPG', 3999, ['Steam', 'Xbox', 'PlayStation']],
        ['The Witcher 3: Wild Hunt', 'RPG', 1499, ['Steam', 'Xbox', 'PlayStation', 'Nintendo']],
        ['Red Dead Redemption 2', 'Action', 2499, ['Steam', 'Xbox', 'PlayStation']],
        ['Grand Theft Auto V', 'Action', 1499, ['Steam', 'Xbox', 'PlayStation']],
        ['Hades', 'Roguelike', 1799, ['Steam', 'Xbox', 'PlayStation', 'Nintendo']],
        ['Hollow Knight', 'Metroidvania', 1299, ['Steam', 'Xbox', 'PlayStation', 'Nintendo']],
        ['Stardew Valley', 'Simulation', 1199, ['Steam', 'Xbox', 'PlayStation', 'Nintendo']],
        ['Terraria', 'Sandbox', 799, ['Steam', 'Xbox', 'PlayStation', 'Nintendo']],
        ['Minecraft', 'Sandbox', 2199, ['Xbox', 'PlayStation', 'Nintendo']],
        ['EA Sports FC 25', 'Sports', 3499, ['Steam', 'EA App', 'Xbox', 'PlayStation']],
        ['Call of Duty: Modern Warfare III', 'Shooter', 4499, ['Steam', 'Xbox', 'PlayStation']],
        ["Baldur's Gate 3", 'RPG', 4499, ['Steam', 'PlayStation']],
        ['Starfield', 'RPG', 4499, ['Steam', 'Xbox']],
        ['Forza Horizon 5', 'Racing', 2999, ['Steam', 'Xbox']],
        ['Halo Infinite', 'Shooter', 2499, ['Steam', 'Xbox']],
        ['God of War', 'Action', 2999, ['Steam', 'PlayStation']],
        ['The Last of Us Part I', 'Action', 3999, ['Steam', 'PlayStation']],
        ['Hogwarts Legacy', 'RPG', 3499, ['Steam', 'Xbox', 'PlayStation', 'Nintendo']],
        ['Resident Evil 4', 'Horror', 2999, ['Steam', 'Xbox', 'PlayStation']],
        ['Diablo IV', 'RPG', 4499, ['Steam', 'Xbox', 'PlayStation']],
        ["Sid Meier's Civilization VI", 'Strategy', 1499, ['Steam', 'Epic Games', 'Xbox', 'PlayStation', 'Nintendo']],
        ['Cities: Skylines II', 'Strategy', 3499, ['Steam', 'Xbox', 'PlayStation']],
        ['Palworld', 'Survival', 2199, ['Steam', 'Xbox']],
        ['Helldivers 2', 'Shooter', 3499, ['Steam', 'PlayStation']],
        ['Lethal Company', 'Horror', 899, ['Steam']],
        ['Sea of Thieves', 'Adventure', 2499, ['Steam', 'Xbox', 'PlayStation']],
        ['It Takes Two', 'Co-op', 1999, ['Steam', 'EA App', 'Xbox', 'PlayStation', 'Nintendo']],
        ['Celeste', 'Platformer', 1099, ['Steam', 'Xbox', 'PlayStation', 'Nintendo']],
        ['Dark Souls III', 'RPG', 2499, ['Steam', 'Xbox', 'PlayStation']],
        ['Sekiro: Shadows Die Twice', 'Action', 3499, ['Steam', 'Xbox', 'PlayStation']],
        ['Dead Cells', 'Roguelike', 1599, ['Steam', 'Xbox', 'PlayStation', 'Nintendo']],
        ['Cuphead', 'Platformer', 1499, ['Steam', 'Xbox', 'PlayStation', 'Nintendo']],
        ['Rocket League', 'Sports', 1999, ['Steam', 'Epic Games', 'Xbox', 'PlayStation', 'Nintendo']],
        ['Fallout 4', 'RPG', 1999, ['Steam', 'Xbox', 'PlayStation']],
        ['The Elder Scrolls V: Skyrim Special Edition', 'RPG', 1999, ['Steam', 'Xbox', 'PlayStation', 'Nintendo']],
        ['Street Fighter 6', 'Fighting', 3499, ['Steam', 'Xbox', 'PlayStation']],
        ['Mortal Kombat 1', 'Fighting', 3999, ['Steam', 'Xbox', 'PlayStation', 'Nintendo']],
        ['Super Mario Odyssey', 'Platformer', 4999, ['Nintendo']],
        ['The Legend of Zelda: Tears of the Kingdom', 'Adventure', 5999, ['Nintendo']],
    ];

    /** @var array<string, true> codes already generated in this run */
    private array $usedKeyCodes = [];

    public function run(): void
    {
        if (Product::exists()) {
            $this->command?->warn('Catalog already seeded. Use "php artisan migrate:fresh --seed" to reset.');

            return;
        }

        mt_srand(20261201);

        DB::transaction(function () {
            $sellerIds = $this->seedSellers();

            foreach (self::GAMES as $index => [$name, $genre, $basePrice, $platforms]) {
                foreach ($platforms as $platform) {
                    foreach ($this->regionsFor($platform, $index) as $region) {
                        $this->seedProduct($name, $genre, $basePrice, $platform, $region, $sellerIds);
                    }
                }
            }
        });

        $this->command?->info('Seeded '.Product::count().' products.');
    }

    /** @return int[] */
    private function seedSellers(): array
    {
        $now = now();

        $rows = array_map(fn (string $name) => [
            'name' => $name,
            'rating' => mt_rand(38, 50) / 10,
            'sales_count' => mt_rand(100, 50000),
            'created_at' => $now,
            'updated_at' => $now,
        ], self::SELLERS);

        Seller::insert($rows);

        return Seller::pluck('id')->all();
    }

    /** @return string[] */
    private function regionsFor(string $platform, int $gameIndex): array
    {
        if (in_array($platform, self::PC_PLATFORMS, true)) {
            $regions = ['Global', 'Europe'];
            if ($gameIndex % 3 === 0) {
                $regions[] = 'Asia';
            }

            return $regions;
        }

        return ['Europe', 'North America'];
    }

    /** @param int[] $sellerIds */
    private function seedProduct(
        string $name,
        string $genre,
        int $basePrice,
        string $platform,
        string $region,
        array $sellerIds,
    ): void {
        $now = now();

        $product = Product::create([
            'slug' => Str::slug("$name $platform $region"),
            'name' => $name,
            'platform' => $platform,
            'region' => $region,
            'genre' => $genre,
            'description' => "$name for $platform. Redeem the key in your $platform client and start playing "
                ."right away. This key works in the $region region.",
            'release_date' => now()->subDays(mt_rand(120, 4500))->toDateString(),
            'cover_hue' => abs(crc32($name)) % 360,
        ]);

        $variantPrice = $basePrice * self::PLATFORM_FACTOR[$platform] * self::REGION_FACTOR[$region];

        $offerRows = [];
        foreach ($this->pickSellers($sellerIds, mt_rand(3, 7)) as $sellerId) {
            $offerRows[] = [
                'product_id' => $product->id,
                'seller_id' => $sellerId,
                // Each seller prices between -18% and +12% of the variant price.
                'price_cents' => (int) round($variantPrice * (0.82 + mt_rand(0, 3000) / 10000)),
                'currency' => 'EUR',
                'created_at' => $now,
                'updated_at' => $now,
            ];
        }
        DB::table('offers')->insert($offerRows);

        $keyRows = [];
        foreach (DB::table('offers')->where('product_id', $product->id)->pluck('id') as $offerId) {
            for ($i = 0, $count = mt_rand(2, 6); $i < $count; $i++) {
                $keyRows[] = ['offer_id' => $offerId, 'code' => $this->makeKeyCode()];
            }
        }
        DB::table('game_keys')->insert($keyRows);
    }

    /**
     * Fisher-Yates shuffle on mt_rand, so results are reproducible with mt_srand().
     * (Laravel's Collection::shuffle(seed) re-seeds PHP's RNG afterwards, which would break that.)
     *
     * @param  int[]  $ids
     * @return int[]
     */
    private function pickSellers(array $ids, int $count): array
    {
        for ($i = count($ids) - 1; $i > 0; $i--) {
            $j = mt_rand(0, $i);
            [$ids[$i], $ids[$j]] = [$ids[$j], $ids[$i]];
        }

        return array_slice($ids, 0, $count);
    }

    private function makeKeyCode(): string
    {
        do {
            $code = implode('-', [$this->keyChunk(), $this->keyChunk(), $this->keyChunk()]);
        } while (isset($this->usedKeyCodes[$code]));

        $this->usedKeyCodes[$code] = true;

        return $code;
    }

    private function keyChunk(): string
    {
        // No 0/O/1/I so keys are easy to read.
        $alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        $chunk = '';
        for ($i = 0; $i < 5; $i++) {
            $chunk .= $alphabet[mt_rand(0, strlen($alphabet) - 1)];
        }

        return $chunk;
    }
}
