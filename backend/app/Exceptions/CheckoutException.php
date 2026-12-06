<?php

namespace App\Exceptions;

use Illuminate\Http\JsonResponse;
use RuntimeException;

/** The cart can't be bought as it is (offer gone, sold out). Nothing was charged or delivered. */
class CheckoutException extends RuntimeException
{
    public function render(): JsonResponse
    {
        return response()->json(['message' => $this->getMessage()], 409);
    }

    /** Expected, user-facing outcomes: not worth an error-log entry. */
    public function report(): bool
    {
        return false;
    }
}
