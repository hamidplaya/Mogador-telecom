<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class CheckUserIsActive
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
         $user = $request->user();

        // إذا كان مسجل الدخول وis_active = false → نطرده
        if ($user && ! $user->is_active) {

            // نلغي السيشن/التوكن ديال Sanctum
            // إذا كنت تستعمل sessions:
            Auth::guard('web')->logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            // نرجع JSON خاص للـ SPA
            return response()->json([
                'message' => 'Votre compte est désactivé. Veuillez contacter l\'administrateur.',
            ], 403);
        }

        return $next($request);
    }
}
