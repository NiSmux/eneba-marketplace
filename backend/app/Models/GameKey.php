<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class GameKey extends Model
{
    protected $table = 'game_keys';

    public $timestamps = false;

    protected $fillable = ['offer_id', 'code', 'order_item_id', 'sold_at'];

    // The code must never appear in JSON by accident.
    // Order delivery will reveal it explicitly with makeVisible('code').
    protected $hidden = ['code'];

    protected function casts(): array
    {
        return [
            'sold_at' => 'datetime',
        ];
    }

    public function offer(): BelongsTo
    {
        return $this->belongsTo(Offer::class);
    }

    public function orderItem(): BelongsTo
    {
        return $this->belongsTo(OrderItem::class);
    }
}
