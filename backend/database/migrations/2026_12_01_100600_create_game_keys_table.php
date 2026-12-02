<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('game_keys', function (Blueprint $table) {
            $table->id();
            $table->foreignId('offer_id')->constrained()->cascadeOnDelete();
            $table->string('code')->unique();
            // NULL = still in stock. Set when the key is delivered in an order.
            $table->foreignId('order_item_id')->nullable()->constrained()->restrictOnDelete();
            $table->timestamp('sold_at')->nullable();
        });

        // Partial index: only unsold keys, so "find an available key for this offer"
        // stays fast and the index shrinks as stock sells.
        DB::statement('CREATE INDEX game_keys_available_idx ON game_keys (offer_id) WHERE order_item_id IS NULL');
    }

    public function down(): void
    {
        Schema::dropIfExists('game_keys');
    }
};
