<?php

namespace App\Http\Requests;

use App\Services\ProductCatalog;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Validates and normalizes the catalog query string, shared by GET /api/products and GET /api/filters.
 *
 * List filters are comma-separated (?platform=Steam,Xbox): short readable URLs that PHP
 * parses without the "[]" syntax. Money is always integer cents on the wire.
 */
class ProductIndexRequest extends FormRequest
{
    public const DEFAULT_PER_PAGE = 24;

    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, array<int, mixed>> */
    public function rules(): array
    {
        $rules = [
            'q' => ['nullable', 'string', 'max:100'],
            'type' => ['nullable', 'string', 'max:200'],
            'os' => ['nullable', 'string', 'max:200'],
            'platform' => ['nullable', 'string', 'max:200'],
            'region' => ['nullable', 'string', 'max:200'],
            'genre' => ['nullable', 'string', 'max:200'],
            'price_min' => ['nullable', 'integer', 'min:0', 'max:10000000'],
            'price_max' => ['nullable', 'integer', 'min:0', 'max:10000000'],
            'sort' => ['nullable', Rule::in(ProductCatalog::SORTS)],
            'page' => ['nullable', 'integer', 'min:1'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:48'],
        ];

        // "gte:price_min" fails when price_min is absent (Laravel can't compare against
        // a missing field), so only add it when there is something to compare with.
        if ($this->filled('price_min')) {
            $rules['price_max'][] = 'gte:price_min';
        }

        return $rules;
    }

    /**
     * Normalized filters in the shape ProductCatalog expects.
     *
     * @return array<string, mixed>
     */
    public function filters(): array
    {
        $q = trim((string) $this->input('q'));

        return [
            'q' => $q !== '' ? $q : null,
            'type' => $this->csv('type'),
            'os' => $this->csv('os'),
            'platform' => $this->csv('platform'),
            'region' => $this->csv('region'),
            'genre' => $this->csv('genre'),
            'price_min' => $this->filled('price_min') ? (int) $this->input('price_min') : null,
            'price_max' => $this->filled('price_max') ? (int) $this->input('price_max') : null,
        ];
    }

    public function sort(): string
    {
        return $this->input('sort') ?? 'popular';
    }

    public function perPage(): int
    {
        return (int) ($this->input('per_page') ?? self::DEFAULT_PER_PAGE);
    }

    /** @return string[] */
    private function csv(string $key): array
    {
        return collect(explode(',', (string) $this->input($key)))
            ->map(fn (string $value) => trim($value))
            ->filter()
            ->unique()
            ->take(20)
            ->values()
            ->all();
    }
}
