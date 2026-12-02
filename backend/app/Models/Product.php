<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Product extends Model
{
    protected $fillable = [
        'slug',
        'name',
        'platform',
        'region',
        'genre',
        'description',
        'release_date',
        'cover_hue',
    ];

    protected function casts(): array
    {
        return [
            'release_date' => 'date',
            'cover_hue' => 'integer',
        ];
    }

    public function offers(): HasMany
    {
        return $this->hasMany(Offer::class);
    }
}
