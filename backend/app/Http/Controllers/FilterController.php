<?php

namespace App\Http\Controllers;

use App\Http\Requests\ProductIndexRequest;
use App\Services\ProductCatalog;
use Illuminate\Http\JsonResponse;

class FilterController extends Controller
{
    /**
     * Sidebar options with counts that respect the currently applied filters.
     * Accepts the same query string as GET /api/products.
     */
    public function index(ProductIndexRequest $request, ProductCatalog $catalog): JsonResponse
    {
        return response()->json(['data' => $catalog->facets($request->filters())]);
    }
}
