<?php

namespace App\Support;

/**
 * Deterministic sample details (publisher, languages, PC system requirements) for the demo catalog.
 * Pure functions with no framework dependencies, so the same name always gets the same details
 * and the logic can be checked in isolation. Real data would come from the publishers' feeds.
 */
final class ProductDetails
{
    /** Games/DLC/software are matched by the start of their name, so "Fallout 4: Season Pass" finds "Fallout 4". */
    private const PUBLISHERS = [
        'Cyberpunk 2077' => 'CD PROJEKT RED',
        'The Witcher 3' => 'CD PROJEKT RED',
        'Elden Ring' => 'Bandai Namco Entertainment',
        'Dark Souls III' => 'Bandai Namco Entertainment',
        'Red Dead Redemption 2' => 'Rockstar Games',
        'Grand Theft Auto V' => 'Rockstar Games',
        'Hades' => 'Supergiant Games',
        'Hollow Knight' => 'Team Cherry',
        'Stardew Valley' => 'ConcernedApe',
        'Terraria' => 'Re-Logic',
        'Minecraft' => 'Mojang Studios',
        'EA Sports FC' => 'Electronic Arts',
        'It Takes Two' => 'Electronic Arts',
        'Call of Duty' => 'Activision',
        'Sekiro' => 'Activision',
        "Baldur's Gate 3" => 'Larian Studios',
        'Starfield' => 'Bethesda Softworks',
        'Fallout 4' => 'Bethesda Softworks',
        'The Elder Scrolls V' => 'Bethesda Softworks',
        'Forza Horizon 5' => 'Xbox Game Studios',
        'Halo Infinite' => 'Xbox Game Studios',
        'Sea of Thieves' => 'Xbox Game Studios',
        'God of War' => 'Sony Interactive Entertainment',
        'The Last of Us' => 'Sony Interactive Entertainment',
        'Helldivers 2' => 'Sony Interactive Entertainment',
        'Hogwarts Legacy' => 'Warner Bros. Games',
        'Mortal Kombat 1' => 'Warner Bros. Games',
        'Resident Evil 4' => 'Capcom',
        'Street Fighter 6' => 'Capcom',
        'Diablo IV' => 'Blizzard Entertainment',
        "Sid Meier's Civilization VI" => '2K',
        'Cities: Skylines II' => 'Paradox Interactive',
        'Palworld' => 'Pocketpair',
        'Lethal Company' => 'Zeekerss',
        'Celeste' => 'Maddy Makes Games',
        'Dead Cells' => 'Motion Twin',
        'Cuphead' => 'Studio MDHR',
        'Rocket League' => 'Psyonix',
        'Super Mario Odyssey' => 'Nintendo',
        'The Legend of Zelda' => 'Nintendo',
        // Gift cards, subscriptions, software: the operator of the service.
        'Microsoft' => 'Microsoft',
        'Xbox' => 'Microsoft',
        'PlayStation' => 'Sony Interactive Entertainment',
        'Nintendo' => 'Nintendo',
        'Steam' => 'Valve',
        'Google Play' => 'Google',
        'App Store' => 'Apple',
        'EA Play' => 'Electronic Arts',
        'NordVPN' => 'Nord Security',
        'Surfshark' => 'Surfshark',
    ];

    private const LANGUAGES = [
        'English', 'German', 'French', 'Spanish', 'Italian', 'Polish',
        'Portuguese - Brazil', 'Russian', 'Japanese', 'Korean', 'Chinese (Simplified)',
    ];

    private const PC_PLATFORMS = ['Steam', 'Epic Games', 'EA App'];

    /** Minimum requirements by how demanding the genre usually is. */
    private const TIERS = [
        'light' => [
            'processor' => 'Intel Core i3-6100 / AMD FX-6300',
            'memory' => '4 GB RAM',
            'graphics' => 'NVIDIA GeForce GTX 750 Ti / AMD Radeon R7 260X',
            'storage' => '5 GB available space',
        ],
        'medium' => [
            'processor' => 'Intel Core i5-8400 / AMD Ryzen 5 2600',
            'memory' => '8 GB RAM',
            'graphics' => 'NVIDIA GeForce GTX 1060 6 GB / AMD Radeon RX 580',
            'storage' => '40 GB available space',
        ],
        'heavy' => [
            'processor' => 'Intel Core i7-9700K / AMD Ryzen 7 3700X',
            'memory' => '16 GB RAM',
            'graphics' => 'NVIDIA GeForce RTX 2070 / AMD Radeon RX 5700 XT',
            'storage' => '100 GB available space',
        ],
    ];

    private const GENRE_TIER = [
        'RPG' => 'heavy', 'Action' => 'heavy',
        'Shooter' => 'medium', 'Racing' => 'medium', 'Strategy' => 'medium', 'Sports' => 'medium',
        'Survival' => 'medium', 'Horror' => 'medium', 'Adventure' => 'medium', 'Fighting' => 'medium',
        'Platformer' => 'light', 'Roguelike' => 'light', 'Metroidvania' => 'light', 'Sandbox' => 'light',
        'Simulation' => 'light', 'Co-op' => 'light',
    ];

    public static function publisherFor(string $name): ?string
    {
        foreach (self::PUBLISHERS as $prefix => $publisher) {
            if (str_starts_with($name, $prefix)) {
                return $publisher;
            }
        }

        return null;
    }

    /**
     * English first, then a name-dependent selection (3 to 10 languages in total).
     * Only for products that have a user interface; null for gift cards and subscriptions.
     *
     * @return string[]|null
     */
    public static function languagesFor(string $name, string $type): ?array
    {
        if (! in_array($type, ['Game', 'DLC', 'Software'], true)) {
            return null;
        }

        $hash = crc32($name);
        $count = 3 + $hash % 8;               // 3..10
        $others = array_slice(self::LANGUAGES, 1);
        $start = intdiv($hash, 8) % count($others);

        $picked = ['English'];
        for ($i = 0; $i < $count - 1; $i++) {
            $picked[] = $others[($start + $i) % count($others)];
        }

        return $picked;
    }

    /**
     * Minimum PC requirements. Only for base games sold on a PC platform; consoles and DLC have none.
     *
     * @return array{processor: string, memory: string, graphics: string, storage: string}|null
     */
    public static function systemRequirementsFor(string $type, string $platform, ?string $genre): ?array
    {
        if ($type !== 'Game' || ! in_array($platform, self::PC_PLATFORMS, true)) {
            return null;
        }

        return self::TIERS[self::GENRE_TIER[$genre ?? ''] ?? 'medium'];
    }
}
