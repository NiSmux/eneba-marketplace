<?php

namespace Database\Seeders;

use App\Models\Product;
use App\Models\Seller;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/**
 * Generates ~400 products (an item x platform x region): games, DLC, gift cards, software and
 * subscriptions, each with 3-7 seller offers and a few unsold keys per offer, plus the operating
 * systems each product runs on. Uses mt_srand so every run produces the same data.
 */
class CatalogSeeder extends Seeder
{
    private const PC_PLATFORMS = ['Steam', 'Epic Games', 'EA App'];

    /** Only applied to games and DLC: a gift card or a subscription costs the same on every platform. */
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

    /** Each seller prices between [low, high] x the variant price. Gift cards barely move: they have a face value. */
    private const PRICE_SPREAD = [
        'Game' => [0.82, 1.12],
        'DLC' => [0.82, 1.12],
        'Software' => [0.70, 1.10],
        'Gift card' => [0.92, 1.01],
        'Subscription' => [0.85, 1.05],
    ];

    private const SELLERS = [
        'KeyKing', 'GameVault', 'PixelPlaza', 'LootLagoon', 'NordKeys', 'BalticGames',
        'Digital Dragon', 'Zenith Keys', 'CrateCraft', 'Questline', 'TurboKeys', 'Sunrise Games',
    ];

    /**
     * Desktop systems a PC game also supports. Windows is implied for every PC platform
     * (Steam, Epic Games, EA App); consoles never get an operating system.
     */
    private const OS_EXTRA = [
        'Hades' => ['Mac'],
        'Hollow Knight' => ['Mac', 'Linux'],
        'Stardew Valley' => ['Mac', 'Linux'],
        'Terraria' => ['Mac', 'Linux'],
        'Celeste' => ['Mac', 'Linux'],
        'Cuphead' => ['Mac'],
        'Dead Cells' => ['Mac', 'Linux'],
        "Sid Meier's Civilization VI" => ['Mac', 'Linux'],
        "Baldur's Gate 3" => ['Mac'],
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

    // [name, genre of the base game, base price in cents, platforms, optional explicit operating systems]
    private const DLC = [
        ['Cyberpunk 2077: Phantom Liberty', 'RPG', 2499, ['Steam', 'Xbox', 'PlayStation']],
        ['Elden Ring: Shadow of the Erdtree', 'RPG', 3499, ['Steam', 'Xbox', 'PlayStation']],
        ['The Witcher 3: Blood and Wine', 'RPG', 999, ['Steam', 'Xbox', 'PlayStation', 'Nintendo']],
        ['Diablo IV: Vessel of Hatred', 'RPG', 3999, ['Steam', 'Xbox', 'PlayStation']],
        ['Fallout 4: Season Pass', 'RPG', 2499, ['Steam', 'Xbox', 'PlayStation']],
        ['The Elder Scrolls V: Skyrim Anniversary Upgrade', 'RPG', 1999, ['Steam', 'Xbox', 'PlayStation']],
        ['Hogwarts Legacy: Deluxe Upgrade', 'RPG', 1499, ['Steam', 'Xbox', 'PlayStation']],
        ['Forza Horizon 5: Hot Wheels', 'Racing', 1999, ['Steam', 'Xbox']],
        ["Sid Meier's Civilization VI: Gathering Storm", 'Strategy', 1999, ['Steam', 'Epic Games'], ['Windows', 'Mac', 'Linux']],
    ];

    // [brand, platform, face values in cents, operating systems]. Each face value is sold in EUR and USD.
    private const GIFT_CARDS = [
        ['Steam Wallet Gift Card', 'Steam', [500, 1000, 2000, 5000], []],
        ['PlayStation Store Gift Card', 'PlayStation', [1000, 2500, 5000], []],
        ['Xbox Gift Card', 'Xbox', [1000, 2500, 5000], []],
        ['Nintendo eShop Gift Card', 'Nintendo', [1500, 2500, 5000], []],
        ['Google Play Gift Card', 'Other', [1000, 2500], ['Android']],
        ['App Store & iTunes Gift Card', 'Other', [1000, 2500], ['iOS']],
    ];

    // [name, base price in cents, operating systems]
    private const SOFTWARE = [
        ['Microsoft Windows 11 Pro', 1499, ['Windows']],
        ['Microsoft Windows 11 Home', 1199, ['Windows']],
        ['Microsoft Windows 10 Pro', 999, ['Windows']],
        ['Microsoft Office 2021 Professional Plus', 3999, ['Windows']],
        ['Microsoft Office 2024 Home & Business', 5999, ['Windows', 'Mac']],
    ];

    // [name, base price in cents, platform, regions, operating systems]
    private const SUBSCRIPTIONS = [
        ['Xbox Game Pass Ultimate - 1 Month', 1699, 'Xbox', ['Europe', 'North America'], []],
        ['Xbox Game Pass Ultimate - 3 Months', 4499, 'Xbox', ['Europe', 'North America'], []],
        ['Xbox Game Pass for PC - 1 Month', 999, 'Xbox', ['Global', 'Europe'], ['Windows']],
        ['PlayStation Plus Essential - 12 Months', 5999, 'PlayStation', ['Europe', 'North America'], []],
        ['PlayStation Plus Extra - 3 Months', 3999, 'PlayStation', ['Europe', 'North America'], []],
        ['Nintendo Switch Online - 12 Months', 1999, 'Nintendo', ['Europe', 'North America'], []],
        ['EA Play - 1 Month', 499, 'EA App', ['Global', 'Europe'], ['Windows']],
        ['NordVPN - 1 Year', 3999, 'Other', ['Global'], ['Windows', 'Mac', 'Linux', 'Android', 'iOS']],
        ['Surfshark VPN - 12 Months', 2499, 'Other', ['Global'], ['Windows', 'Mac', 'Linux', 'Android', 'iOS']],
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
            $osRows = [];

            foreach ($this->items() as $item) {
                foreach ($item['platforms'] as $platform) {
                    foreach ($this->regionsFor($item, $platform) as $region) {
                        $productId = $this->seedProduct($item, $platform, $region, $sellerIds);

                        foreach ($this->operatingSystemsFor($item, $platform) as $os) {
                            $osRows[] = ['product_id' => $productId, 'operating_system' => $os];
                        }
                    }
                }
            }

            // One batched insert per 500 rows instead of a network round trip per product.
            foreach (array_chunk($osRows, 500) as $chunk) {
                DB::table('product_operating_systems')->insert($chunk);
            }
        });

        $this->command?->info('Seeded '.Product::count().' products.');
    }

    /**
     * Every sellable item in one normalized shape, so seedProduct() doesn't care what kind it is.
     *
     * Keys: name, type, genre (null = none), price (cents), platforms, scale (apply platform and region
     * price factors), released (has a release date), and optionally regions, asia, os. An absent
     * `regions` means "decide by platform"; an absent `os` means "decide by platform" too.
     *
     * @return \Generator<int, array<string, mixed>>
     */
    private function items(): \Generator
    {
        foreach (self::GAMES as $index => [$name, $genre, $price, $platforms]) {
            yield [
                'name' => $name, 'type' => Product::TYPE_GAME, 'genre' => $genre, 'price' => $price,
                'platforms' => $platforms, 'scale' => true, 'released' => true,
                'asia' => $index % 3 === 0,
            ];
        }

        foreach (self::DLC as $entry) {
            [$name, $genre, $price, $platforms] = $entry;
            $item = [
                'name' => $name, 'type' => Product::TYPE_DLC, 'genre' => $genre, 'price' => $price,
                'platforms' => $platforms, 'scale' => true, 'released' => true,
            ];
            if (isset($entry[4])) {
                $item['os'] = $entry[4];
            }
            yield $item;
        }

        foreach (self::GIFT_CARDS as [$brand, $platform, $faceValues, $os]) {
            foreach ($faceValues as $face) {
                foreach (['EUR' => 'Europe', 'USD' => 'North America'] as $currency => $region) {
                    yield [
                        'name' => sprintf('%s %d %s', $brand, intdiv($face, 100), $currency),
                        'type' => Product::TYPE_GIFT_CARD, 'genre' => null,
                        // 1 USD is worth a bit less than 1 EUR, so a 10 USD card is cheaper than a 10 EUR one.
                        'price' => $currency === 'USD' ? (int) round($face * 0.93) : $face,
                        'platforms' => [$platform], 'regions' => [$region], 'os' => $os,
                        'scale' => false, 'released' => false,
                    ];
                }
            }
        }

        foreach (self::SOFTWARE as [$name, $price, $os]) {
            yield [
                'name' => $name, 'type' => Product::TYPE_SOFTWARE, 'genre' => null, 'price' => $price,
                'platforms' => ['Microsoft'], 'regions' => ['Global', 'Europe'], 'os' => $os,
                'scale' => false, 'released' => true,
            ];
        }

        foreach (self::SUBSCRIPTIONS as [$name, $price, $platform, $regions, $os]) {
            yield [
                'name' => $name, 'type' => Product::TYPE_SUBSCRIPTION, 'genre' => null, 'price' => $price,
                'platforms' => [$platform], 'regions' => $regions, 'os' => $os,
                'scale' => false, 'released' => false,
            ];
        }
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

    /**
     * @param  array<string, mixed>  $item
     * @return string[]
     */
    private function regionsFor(array $item, string $platform): array
    {
        if (isset($item['regions'])) {
            return $item['regions'];
        }

        if (in_array($platform, self::PC_PLATFORMS, true)) {
            $regions = ['Global', 'Europe'];
            if ($item['asia'] ?? false) {
                $regions[] = 'Asia';
            }

            return $regions;
        }

        return ['Europe', 'North America'];
    }

    /**
     * An explicit list on the item wins (software, VPNs, mobile gift cards, "Game Pass for PC").
     * Otherwise PC platforms run on Windows plus whatever OS_EXTRA lists, and consoles have none.
     *
     * @param  array<string, mixed>  $item
     * @return string[]
     */
    private function operatingSystemsFor(array $item, string $platform): array
    {
        if (array_key_exists('os', $item)) {
            return $item['os'];
        }

        if (in_array($platform, self::PC_PLATFORMS, true)) {
            return array_merge(['Windows'], self::OS_EXTRA[$item['name']] ?? []);
        }

        return [];
    }

    /**
     * @param  array<string, mixed>  $item
     * @param  int[]  $sellerIds
     * @return int the new product's id
     */
    private function seedProduct(array $item, string $platform, string $region, array $sellerIds): int
    {
        $now = now();
        $name = $item['name'];

        $product = Product::create([
            'slug' => Str::slug("$name $platform $region"),
            'name' => $name,
            'type' => $item['type'],
            'platform' => $platform,
            'region' => $region,
            'genre' => $item['genre'],
            'description' => $this->describe($item, $platform, $region),
            'release_date' => $item['released'] ? now()->subDays(mt_rand(120, 4500))->toDateString() : null,
            'cover_hue' => abs(crc32($name)) % 360,
        ]);

        $factor = $item['scale'] ? self::PLATFORM_FACTOR[$platform] * self::REGION_FACTOR[$region] : 1.0;
        $variantPrice = $item['price'] * $factor;
        [$low, $high] = self::PRICE_SPREAD[$item['type']];

        $offerRows = [];
        foreach ($this->pickSellers($sellerIds, mt_rand(3, 7)) as $sellerId) {
            $offerRows[] = [
                'product_id' => $product->id,
                'seller_id' => $sellerId,
                'price_cents' => (int) round($variantPrice * ($low + mt_rand(0, 3000) / 3000 * ($high - $low))),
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

        return $product->id;
    }

    /** @param array<string, mixed> $item */
    private function describe(array $item, string $platform, string $region): string
    {
        $name = $item['name'];

        return match ($item['type']) {
            Product::TYPE_DLC => "$name, downloadable content for $platform. You need the base game to use it. "
                ."Redeem the key in your $platform client. This key works in the $region region.",
            Product::TYPE_GIFT_CARD => "$name. Redeem the code to add funds to your account and spend them on "
                ."games, add-ons and more. Valid in the $region region.",
            Product::TYPE_SOFTWARE => "$name licence key with instant digital delivery. Enter the key during setup "
                ."or in your account settings to activate it. Valid in the $region region.",
            Product::TYPE_SUBSCRIPTION => "$name. Redeem the code to activate or extend your subscription. "
                ."Valid in the $region region.",
            default => "$name for $platform. Redeem the key in your $platform client and start playing "
                ."right away. This key works in the $region region.",
        };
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
