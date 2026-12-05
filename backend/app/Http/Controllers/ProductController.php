<?php

namespace App\Http\Controllers;

use App\Http\Requests\ProductIndexRequest;
use App\Http\Resources\ProductDetailResource;
use App\Http\Resources\ProductResource;
use App\Models\Product;
use App\Services\ProductCatalog;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;

class ProductController extends Controller
{
    public function index(ProductIndexRequest $request, ProductCatalog $catalog): AnonymousResourceCollection
    {
        $products = $catalog->paginate($request->filters(), $request->sort(), $request->perPage());

        return ProductResource::collection($products);
    }

    /** Product page: details plus every in-stock offer, cheapest first. */
    public function show(string $slug): ProductDetailResource
    {
        $product = Product::where('slug', $slug)->firstOrFail();

        // Only offers that still have an unsold key; an offer with no stock can't be bought.
        $product->setRelation('offers', $product->offers()
            ->with('seller')
            ->whereHas('availableKeys')
            ->withCount(['availableKeys as stock'])
            ->orderBy('price_cents')
            ->orderBy('id')
            ->get());

        $product->operating_systems = DB::table('product_operating_systems')
            ->where('product_id', $product->id)
            ->orderBy('operating_system')
            ->pluck('operating_system')
            ->all();

        return new ProductDetailResource($product);
    }
}
