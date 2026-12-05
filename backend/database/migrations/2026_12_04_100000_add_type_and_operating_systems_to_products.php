<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('products', function (Blueprint $table) {
            // Game | DLC | Gift card | Software | Subscription. Existing rows are games.
            $table->string('type')->default('Game')->after('name');
            $table->index('type');

            // Genres only make sense for games and DLC: gift cards, software and
            // subscriptions have none, so the column must allow NULL.
            $table->string('genre')->nullable()->change();
        });

        // A product can run on several operating systems (Windows + Mac + Linux), and the
        // sidebar needs to filter and count by them, so they get their own table instead of a
        // comma-separated column. Consoles and wallet-style gift cards simply have no rows.
        Schema::create('product_operating_systems', function (Blueprint $table) {
            $table->foreignId('product_id')->constrained()->cascadeOnDelete();
            $table->string('operating_system');

            $table->primary(['product_id', 'operating_system']);
            // "Which products run on Linux?" starts from the OS, so index that side too.
            $table->index(['operating_system', 'product_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('product_operating_systems');

        Schema::table('products', function (Blueprint $table) {
            $table->dropIndex(['type']);
            $table->dropColumn('type');
            // genre stays nullable: restoring NOT NULL would fail if any product has no genre.
        });
    }
};
