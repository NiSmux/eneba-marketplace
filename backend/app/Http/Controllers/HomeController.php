<?php

namespace App\Http\Controllers;

use App\Http\Resources\ProductResource;
use App\Services\Home\BannerService;
use App\Services\Home\BestSellerService;
use App\Services\Home\DealService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * One endpoint per homepage block, each backed by its own service, so blocks load (and fail)
 * independently and the frontend hardcodes none of their content.
 */
class HomeController extends Controller
{
    private const DEFAULT_LIMIT = 8;
    private const MAX_LIMIT = 24;

    public function banners(BannerService $banners): JsonResponse
    {
        return response()->json(['data' => $banners->active()->map(fn ($banner) => [
            'id' => $banner->id,
            'title' => $banner->title,
            'subtitle' => $banner->subtitle,
            'cta_label' => $banner->cta_label,
            'link' => $banner->link,
            'hue' => $banner->hue,
        ])->values()]);
    }

    public function bestSellers(Request $request, BestSellerService $bestSellers): JsonResponse
    {
        $products = $bestSellers->top($this->limit($request));

        return response()->json(['data' => $products->map(fn ($product) => [
            ...(new ProductResource($product))->toArray($request),
            'rank' => (int) $product->rank,
        ])->values()]);
    }

    public function deals(Request $request, DealService $deals): JsonResponse
    {
        $products = $deals->top($this->limit($request));

        return response()->json(['data' => $products->map(fn ($product) => [
            ...(new ProductResource($product))->toArray($request),
            'average_price_cents' => (int) $product->average_price_cents,
            'savings_percent' => (int) $product->savings_percent,
        ])->values()]);
    }

    /** ?limit= clamped to 1..24; a missing or non-numeric value falls back to the default. */
    private function limit(Request $request): int
    {
        $raw = $request->query('limit');
        $limit = is_numeric($raw) ? (int) $raw : self::DEFAULT_LIMIT;

        return max(1, min(self::MAX_LIMIT, $limit));
    }
}
