<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;

class AuthenticatedSessionController extends Controller
{
    /**
     * Handle an incoming authentication request.
     */
    /*public function store(LoginRequest $request): Response
    {
        $request->authenticate();

        $request->session()->regenerate();

        return response()->noContent();
    }*/
    /**
     * Handle an incoming authentication request.
     */
    public function store(LoginRequest $request): Response|JsonResponse
    {
        // يحاول يسجل الدخول (باستعمال LoginRequest)
        $request->authenticate();

        /** @var \App\Models\User $user */
        $user = Auth::user();

        // 👈 هنا نضيف التحقق من is_active
        if (! $user->is_active) {
            Auth::logout();

            return response()->json([
                'message' => 'Votre compte est désactivé. Veuillez contacter l\'administration.',
            ], 403);
        }

        $request->session()->regenerate();

        // لو حاب تبقي على noContent:
        // return response()->noContent();

        // أو ترجع JSON عن المستخدم (أفضل مع React)
        return response()->json($user);
    }


    /**
     * Destroy an authenticated session.
     */
    public function destroy(Request $request): Response
    {
        Auth::guard('web')->logout();

        $request->session()->invalidate();

        $request->session()->regenerateToken();

        return response()->noContent();
    }
}
