<?php

namespace App\Http\Controllers;

use App\Http\Resources\OfferResource;
use App\Models\Offer;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class OfferController extends Controller
{
    private const MAX_IDS = 50;

    /**
     * Current price and stock for the offers in a visitor's cart (the cart itself lives in the
     * browser). Unknown ids are simply left out; out-of-stock offers are returned with stock 0 so the
     * cart can tell the visitor instead of silently dropping the line.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $request->validate([
            'ids' => ['required', 'string', 'regex:/^\d+(,\d+)*$/'],
        ]);

        $ids = array_values(array_unique(array_map('intval', explode(',', $request->query('ids')))));
        abort_if(count($ids) > self::MAX_IDS, 422, 'Too many offers requested.');

        $offers = Offer::query()
            ->whereIn('id', $ids)
            ->with(['seller', 'product'])
            ->withCount(['availableKeys as stock'])
            ->orderBy('id')
            ->get();

        return OfferResource::collection($offers);
    }
}
