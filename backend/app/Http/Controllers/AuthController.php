<?php

namespace App\Http\Controllers;

use App\Http\Requests\Auth\LoginRequest;
use App\Http\Requests\Auth\RegisterRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

/**
 * Token authentication (Sanctum personal access tokens sent as `Authorization: Bearer <token>`).
 * Tokens, not cookies: the frontend (Vercel) and the API (Render) live on different domains, and a
 * bearer token works across them without CORS-credentials or CSRF-cookie handling.
 */
class AuthController extends Controller
{
    private const TOKEN_NAME = 'web';

    public function register(RegisterRequest $request): JsonResponse
    {
        $user = User::create($request->validated()); // password is hashed by the model cast

        return $this->tokenResponse($user, 201);
    }

    public function login(LoginRequest $request): JsonResponse
    {
        $user = User::where('email', $request->validated('email'))->first();

        // Same message whether the email is unknown or the password is wrong, so the endpoint can't be
        // used to find out which emails have accounts. Hash::check runs only for real users; the
        // throttle on this route is what limits guessing.
        if (! $user || ! Hash::check($request->validated('password'), $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['These credentials do not match our records.'],
            ]);
        }

        return $this->tokenResponse($user);
    }

    public function logout(Request $request): JsonResponse
    {
        // Revokes only the token used for this request: other devices stay signed in.
        $request->user()->currentAccessToken()->delete();

        return response()->json(['message' => 'Signed out.']);
    }

    public function me(Request $request): UserResource
    {
        return new UserResource($request->user());
    }

    private function tokenResponse(User $user, int $status = 200): JsonResponse
    {
        return response()->json([
            'token' => $user->createToken(self::TOKEN_NAME)->plainTextToken,
            'user' => (new UserResource($user))->resolve(),
        ], $status);
    }
}
