<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('products', function (Blueprint $table) {
            $table->string('publisher', 120)->nullable()->after('genre');
            // ["English", "German", ...]; null when languages don't apply (gift cards, subscriptions).
            $table->jsonb('languages')->nullable()->after('publisher');
            // {"processor": "...", "memory": "...", "graphics": "...", "storage": "..."}; PC games only.
            $table->jsonb('system_requirements')->nullable()->after('languages');
        });
    }

    public function down(): void
    {
        Schema::table('products', function (Blueprint $table) {
            $table->dropColumn(['publisher', 'languages', 'system_requirements']);
        });
    }
};
