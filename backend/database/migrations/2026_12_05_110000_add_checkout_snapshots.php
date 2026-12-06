<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Order history must read the same forever, even if a product is renamed or a seller removed:
        // everything shown on an order line is copied onto it at purchase time.
        Schema::table('order_items', function (Blueprint $table) {
            $table->string('product_slug')->nullable()->after('product_name');
            $table->string('product_type', 30)->default('Game')->after('product_slug');
            $table->string('platform', 40)->default('')->after('product_type');
            $table->string('region', 40)->default('')->after('platform');
            $table->string('seller_name')->default('')->after('region');
        });

        // A client-generated key per checkout attempt: sending the same attempt twice (double click,
        // retry after a timeout) returns the first order instead of charging and delivering twice.
        Schema::table('orders', function (Blueprint $table) {
            $table->string('idempotency_key', 100)->nullable()->after('payment_reference');
            $table->unique(['user_id', 'idempotency_key']);
        });
    }

    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->dropUnique(['user_id', 'idempotency_key']);
            $table->dropColumn('idempotency_key');
        });
        Schema::table('order_items', function (Blueprint $table) {
            $table->dropColumn(['product_slug', 'product_type', 'platform', 'region', 'seller_name']);
        });
    }
};
