<?php

namespace App\Services;

use App\Exceptions\CheckoutException;
use App\Models\GameKey;
use App\Models\Offer;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\User;
use App\Services\Payment\SimulatedGateway;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Facades\DB;

class CheckoutService
{
    public function __construct(private readonly SimulatedGateway $gateway) {}

    /**
     * Buy the given quantity of keys from each offer, all or nothing.
     *
     * - Prices come from the database here, never from the client.
     * - Keys are locked with FOR UPDATE SKIP LOCKED: if two buyers race for the last keys of an
     *   offer, one gets them, the other skips the locked rows and finds too few (-> "only N left")
     *   instead of waiting on, or worse, receiving the same key.
     * - Everything happens in one transaction: if the payment is declined or any key is missing,
     *   nothing is sold and no order is left behind.
     *
     * @param  array<int, int>  $quantities  offer id => how many keys (1..MAX_PER_OFFER)
     * @return array{order: Order, replayed: bool}
     *
     * @throws CheckoutException
     * @throws \App\Exceptions\PaymentDeclinedException
     */
    public function checkout(User $user, array $quantities, string $cardNumber, ?string $idempotencyKey): array
    {
        if ($idempotencyKey !== null && ($existing = $this->findByKey($user, $idempotencyKey))) {
            return ['order' => $existing, 'replayed' => true];
        }

        try {
            $order = DB::transaction(fn () => $this->place($user, $quantities, $cardNumber, $idempotencyKey));
        } catch (UniqueConstraintViolationException $e) {
            // Two requests with the same idempotency key raced; the other one won. Return its order.
            $existing = $idempotencyKey !== null ? $this->findByKey($user, $idempotencyKey) : null;
            if ($existing === null) {
                throw $e;
            }

            return ['order' => $existing, 'replayed' => true];
        }

        return ['order' => $order, 'replayed' => false];
    }

    private function findByKey(User $user, string $key): ?Order
    {
        return Order::where('user_id', $user->id)
            ->where('idempotency_key', $key)
            ->with('items.keys')
            ->first();
    }

    /** @param  array<int, int>  $quantities */
    private function place(User $user, array $quantities, string $cardNumber, ?string $idempotencyKey): Order
    {
        // Always lock in id order: two checkouts with overlapping carts then can't deadlock each other.
        $offers = Offer::query()
            ->whereIn('id', array_keys($quantities))
            ->with(['product', 'seller'])
            ->orderBy('id')
            ->get();

        if ($offers->count() !== count($quantities)) {
            throw new CheckoutException('An offer in your cart is no longer available. Remove it and try again.');
        }

        /** @var array<int, \Illuminate\Support\Collection<int, GameKey>> $keys */
        $keys = [];
        foreach ($offers as $offer) {
            $wanted = $quantities[$offer->id];

            $claimed = GameKey::query()
                ->where('offer_id', $offer->id)
                ->whereNull('order_item_id')
                ->orderBy('id')
                ->limit($wanted)
                ->lock('for update skip locked')
                ->get();

            if ($claimed->count() < $wanted) {
                $left = $claimed->count();
                $name = "{$offer->product->name} from {$offer->seller->name}";
                throw new CheckoutException(
                    $left === 0
                        ? "{$name} just sold out. Remove it from your cart and try again."
                        : "Only {$left} left of {$name}. Reduce the quantity in your cart and try again."
                );
            }
            $keys[$offer->id] = $claimed;
        }

        $total = (int) $offers->sum(fn ($offer) => $offer->price_cents * $quantities[$offer->id]);

        $order = Order::create([
            'user_id' => $user->id,
            'status' => Order::STATUS_PENDING,
            'total_cents' => $total,
            'currency' => 'EUR',
            'idempotency_key' => $idempotencyKey,
        ]);

        foreach ($offers as $offer) {
            $item = OrderItem::create([
                'order_id' => $order->id,
                'offer_id' => $offer->id,
                'product_name' => $offer->product->name,
                'product_slug' => $offer->product->slug,
                'product_type' => $offer->product->type,
                'platform' => $offer->product->platform,
                'region' => $offer->product->region,
                'seller_name' => $offer->seller->name,
                'unit_price_cents' => $offer->price_cents,
                'quantity' => $quantities[$offer->id],
            ]);

            GameKey::whereIn('id', $keys[$offer->id]->pluck('id'))->update(['order_item_id' => $item->id, 'sold_at' => now()]);
        }

        // If the provider declines, this throws and the transaction rolls everything back. (With a real
        // provider you would charge outside the transaction and refund on failure; the simulation is
        // instant and can't be half-done, so one transaction keeps it simple and correct.)
        $reference = $this->gateway->charge($cardNumber, $total, 'EUR');

        $order->update(['status' => Order::STATUS_PAID, 'payment_reference' => $reference]);

        return $order->load('items.keys');
    }
}
