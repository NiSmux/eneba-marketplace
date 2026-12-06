<?php

namespace App\Support;

/** Short, generic "how do I redeem this key" instructions per platform. */
final class ActivationGuide
{
    /** @var array<string, string[]> */
    private const STEPS = [
        'Steam' => [
            'Open the Steam client and sign in (or create a free account).',
            'Click "Games" in the top menu, then "Activate a Product on Steam…".',
            'Follow the prompts and enter your key when asked.',
            'The product is added to your library and starts downloading.',
        ],
        'Epic Games' => [
            'Open the Epic Games Launcher and sign in.',
            'Click your profile name in the top right, then "Redeem Code".',
            'Enter your key and confirm.',
            'The product appears in your library, ready to install.',
        ],
        'EA App' => [
            'Open the EA app and sign in.',
            'Click your profile picture, then "Redeem product code".',
            'Enter your key and confirm.',
            'The product is added to your library.',
        ],
        'Xbox' => [
            'Sign in to your Xbox console or the Xbox app with your Microsoft account.',
            'Open the Microsoft Store and choose "Redeem code" (or go to redeem.microsoft.com).',
            'Enter your 25-character key.',
            'Follow the prompts to finish. The product is added to your account.',
        ],
        'PlayStation' => [
            'Sign in to PlayStation Network on your console.',
            'Open the PlayStation Store and select "Redeem Codes".',
            'Enter your code and confirm.',
            'The content or balance is added to your account.',
        ],
        'Nintendo' => [
            'Open the Nintendo eShop on your Switch and select your account.',
            'Choose "Enter Code".',
            'Type in your code and confirm.',
            'The content or balance is added to your account.',
        ],
        'Microsoft' => [
            'Sign in at account.microsoft.com with your Microsoft account.',
            'Go to "Redeem a code" and enter your key.',
            'Follow the prompts to finish. The licence is added to your account.',
        ],
    ];

    private const GENERIC = [
        'Open the app or website of the service this key is for and sign in.',
        'Find the "Redeem code" or "Activate" option in your account settings.',
        'Enter your key and confirm.',
    ];

    /** @return array{title: string, steps: string[], note: string} */
    public static function for(string $platform, string $region): array
    {
        return [
            'title' => isset(self::STEPS[$platform]) ? "How to activate your {$platform} key" : 'How to activate your key',
            'steps' => self::STEPS[$platform] ?? self::GENERIC,
            'note' => $region === 'Global'
                ? 'This key works in all regions.'
                : "This key only works in the {$region} region. Check that your account's region matches before buying.",
        ];
    }
}
