<?php

namespace App\Http\Controllers;

use App\Http\Requests\ProductIndexRequest;
use App\Http\Resources\ProductDetailResource;
use App\Http\Resources\ProductResource;
use App\Models\Product;
use App\Services\ProductCatalog;
use App\Services\RelatedProducts;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;

class ProductController extends Controller
{
    private const RELATED_LIMIT = 4;

    public function index(ProductIndexRequest $request, ProductCatalog $catalog): AnonymousResourceCollection
    {
        $products = $catalog->paginate($request->filters(), $request->sort(), $request->perPage());

        return ProductResource::collection($products);
    }

    /** Product page: details, every offer (in-stock cheapest first, sold-out last) and related products. */
    public function show(string $slug, RelatedProducts $related): ProductDetailResource
    {
        $product = Product::where('slug', $slug)->firstOrFail();

        $offers = $product->offers()
            ->with('seller')
            ->withCount(['availableKeys as stock'])
            ->get()
            ->sortBy([
                fn ($a, $b) => ($b->stock > 0) <=> ($a->stock > 0), // in stock before sold out
                ['price_cents', 'asc'],
                ['id', 'asc'],
            ])
            ->values();

        $product->setRelation('offers', $offers);
        $product->setRelation('related', $related->for($product, self::RELATED_LIMIT));

        $product->operating_systems = DB::table('product_operating_systems')
            ->where('product_id', $product->id)
            ->orderBy('operating_system')
            ->pluck('operating_system')
            ->all();

        return new ProductDetailResource($product);
    }
}
