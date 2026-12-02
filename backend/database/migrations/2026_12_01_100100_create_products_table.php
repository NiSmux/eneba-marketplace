<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('name');
            $table->string('platform');
            $table->string('region');
            $table->string('genre');
            $table->text('description');
            $table->date('release_date')->nullable();
            // Placeholder cover art: the frontend draws a gradient from this hue.
            $table->unsignedSmallInteger('cover_hue')->default(260);
            $table->timestamps();

            $table->index('platform');
            $table->index('region');
            $table->index('genre');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};
