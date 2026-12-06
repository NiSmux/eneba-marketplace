<?php

namespace Database\Seeders;

use App\Support\ProductDetails;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

/**
 * Fills publisher, languages and PC system requirements for every product. Safe to run on its own and
 * repeatedly (`php artisan db:seed --class=ProductDetailsSeeder`): it only updates those three columns,
 * so it never touches offers, keys or orders.
 */
class ProductDetailsSeeder extends Seeder
{
    public function run(): void
    {
        DB::table('products')->orderBy('id')->select(['id', 'name', 'type', 'platform', 'genre'])
            ->chunkById(200, function ($products) {
                foreach ($products as $product) {
                    $languages = ProductDetails::languagesFor($product->name, $product->type);
                    $requirements = ProductDetails::systemRequirementsFor($product->type, $product->platform, $product->genre);

                    DB::table('products')->where('id', $product->id)->update([
                        'publisher' => ProductDetails::publisherFor($product->name),
                        'languages' => $languages === null ? null : json_encode($languages),
                        'system_requirements' => $requirements === null ? null : json_encode($requirements),
                    ]);
                }
            });

        $this->command?->info('Product details updated.');
    }
}
