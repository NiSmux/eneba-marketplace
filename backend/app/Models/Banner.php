<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Banner extends Model
{
    protected $fillable = ['title', 'subtitle', 'cta_label', 'link', 'hue', 'position', 'is_active'];

    protected function casts(): array
    {
        return [
            'hue' => 'integer',
            'position' => 'integer',
            'is_active' => 'boolean',
        ];
    }
}
