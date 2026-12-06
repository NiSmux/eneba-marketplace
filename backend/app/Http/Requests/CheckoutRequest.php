<?php

namespace App\Http\Requests;

use Closure;
use Illuminate\Foundation\Http\FormRequest;

class CheckoutRequest extends FormRequest
{
    /** Different offers per order. */
    public const MAX_ITEMS = 20;

    /** Keys of one offer per order. */
    public const MAX_PER_OFFER = 10;

    public function authorize(): bool
    {
        return true;
    }

    /** "4242 4242-4242 4242" -> "4242424242424242". */
    protected function prepareForValidation(): void
    {
        if (is_string($this->input('card_number'))) {
            $this->merge(['card_number' => preg_replace('/[\s-]+/', '', $this->input('card_number'))]);
        }
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'items' => ['required', 'array', 'min:1', 'max:'.self::MAX_ITEMS],
            'items.*.offer_id' => ['required', 'integer', 'min:1', 'distinct'],
            'items.*.quantity' => ['required', 'integer', 'min:1', 'max:'.self::MAX_PER_OFFER],
            'card_name' => ['required', 'string', 'max:100'],
            'card_number' => ['required', 'string', 'regex:/^\d{13,19}$/', $this->luhn(...)],
            'card_expiry' => ['required', 'string', 'regex:/^(0[1-9]|1[0-2])\/\d{2}$/', $this->notExpired(...)],
            'card_cvc' => ['required', 'string', 'regex:/^\d{3,4}$/'],
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            'items.*.quantity.max' => 'You can buy at most '.self::MAX_PER_OFFER.' keys of one offer.',
            'card_number.regex' => 'Enter the card number using 13 to 19 digits.',
            'card_expiry.regex' => 'Use the format MM/YY.',
            'card_cvc.regex' => 'The security code is 3 or 4 digits.',
        ];
    }

    /** The checksum every real card number satisfies; catches typos before a "payment" is attempted. */
    private function luhn(string $attribute, mixed $value, Closure $fail): void
    {
        $sum = 0;
        $double = false;
        foreach (array_reverse(str_split((string) $value)) as $digit) {
            $n = (int) $digit;
            if ($double) {
                $n *= 2;
                if ($n > 9) {
                    $n -= 9;
                }
            }
            $sum += $n;
            $double = ! $double;
        }

        if ($sum % 10 !== 0) {
            $fail('That card number is not valid.');
        }
    }

    private function notExpired(string $attribute, mixed $value, Closure $fail): void
    {
        [$month, $year] = array_map('intval', explode('/', (string) $value));
        // A card is valid through the last day of its expiry month.
        $endOfMonth = now()->setDate(2000 + $year, $month, 1)->endOfMonth();

        if ($endOfMonth->isPast()) {
            $fail('This card has expired.');
        }
    }
}
