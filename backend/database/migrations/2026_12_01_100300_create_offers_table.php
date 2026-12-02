<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('offers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('product_id')->constrained()->cascadeOnDelete();
            $table->foreignId('seller_id')->constrained()->cascadeOnDelete();
            $table->unsignedInteger('price_cents');
            $table->char('currency', 3)->default('EUR');
            $table->timestamps();

            // A seller lists a given product at most once.
            $table->unique(['product_id', 'seller_id']);
            // Product page sorts offers by price.
            $table->index(['product_id', 'price_cents']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('offers');
    }
};
