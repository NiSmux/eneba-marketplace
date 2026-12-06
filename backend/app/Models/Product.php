<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Product extends Model
{
    public const TYPE_GAME = 'Game';
    public const TYPE_DLC = 'DLC';
    public const TYPE_GIFT_CARD = 'Gift card';
    public const TYPE_SOFTWARE = 'Software';
    public const TYPE_SUBSCRIPTION = 'Subscription';

    public const TYPES = [
        self::TYPE_GAME,
        self::TYPE_DLC,
        self::TYPE_GIFT_CARD,
        self::TYPE_SOFTWARE,
        self::TYPE_SUBSCRIPTION,
    ];

    public const OPERATING_SYSTEMS = ['Windows', 'Mac', 'Linux', 'Android', 'iOS'];

    protected $fillable = [
        'slug',
        'name',
        'type',
        'platform',
        'region',
        'genre',
        'publisher',
        'languages',
        'system_requirements',
        'description',
        'release_date',
        'cover_hue',
    ];

    protected function casts(): array
    {
        return [
            'release_date' => 'date',
            'cover_hue' => 'integer',
            'languages' => 'array',
            'system_requirements' => 'array',
        ];
    }

    public function offers(): HasMany
    {
        return $this->hasMany(Offer::class);
    }
}
