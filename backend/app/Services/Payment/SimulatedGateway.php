<?php

namespace App\Services\Payment;

use App\Exceptions\PaymentDeclinedException;
use Illuminate\Support\Str;

/**
 * Stand-in for a real payment provider (like Stripe's test mode): no money moves and no card data is
 * kept. A few well-known test numbers pick the outcome, so both the success and failure paths can be
 * tried by hand. Swap this class for a real gateway client without touching CheckoutService.
 */
class SimulatedGateway
{
    public const CARD_DECLINED = '4000000000000002';
    public const CARD_INSUFFICIENT_FUNDS = '4000000000009995';

    /** @return string provider reference for the charge */
    public function charge(string $cardNumber, int $amountCents, string $currency): string
    {
        $failure = match ($cardNumber) {
            self::CARD_DECLINED => 'Your card was declined.',
            self::CARD_INSUFFICIENT_FUNDS => 'Your card has insufficient funds.',
            default => null,
        };

        if ($failure !== null) {
            throw new PaymentDeclinedException($failure);
        }

        return 'sim_'.Str::lower(Str::random(16));
    }
}
