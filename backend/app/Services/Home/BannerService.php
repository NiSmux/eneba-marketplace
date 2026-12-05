<?php

namespace App\Services\Home;

use App\Models\Banner;
use Illuminate\Support\Collection;

/** Hero banners: active ones, in editorial order. Backed by the `banners` table. */
class BannerService
{
    /** @return Collection<int, Banner> */
    public function active(): Collection
    {
        return Banner::query()
            ->where('is_active', true)
            ->orderBy('position')
            ->orderBy('id')
            ->get();
    }
}
