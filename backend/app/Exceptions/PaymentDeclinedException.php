<?php

namespace App\Exceptions;

use Illuminate\Http\JsonResponse;
use RuntimeException;

/** The (simulated) payment provider refused the card. */
class PaymentDeclinedException extends RuntimeException
{
    public function render(): JsonResponse
    {
        return response()->json(['message' => $this->getMessage()], 402);
    }

    /** Expected, user-facing outcomes: not worth an error-log entry. */
    public function report(): bool
    {
        return false;
    }
}
