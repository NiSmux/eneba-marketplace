<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Editorial hero banners. Content is data, so changing the homepage never needs a deploy.
        Schema::create('banners', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->string('subtitle');
            $table->string('cta_label', 40);
            // A path inside the app (e.g. "/store?type=Gift+card"), never an external URL.
            $table->string('link');
            $table->unsignedSmallInteger('hue');
            $table->unsignedSmallInteger('position')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->index(['is_active', 'position']);
        });

        // The "Best sellers" ranking. In production this table would be refreshed from order data
        // by a scheduled job; here it is seeded. One row per product.
        Schema::create('best_sellers', function (Blueprint $table) {
            $table->foreignId('product_id')->primary()->constrained()->cascadeOnDelete();
            $table->unsignedSmallInteger('rank')->unique();
            $table->unsignedInteger('units_sold');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('best_sellers');
        Schema::dropIfExists('banners');
    }
};
