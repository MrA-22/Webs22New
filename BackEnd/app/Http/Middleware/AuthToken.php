<?php

namespace App\Http\Middleware;

use App\Support\ApiToken;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Pemakaian: ->middleware('auth.token:admin') atau 'auth.token:admin,guru'
 */
class AuthToken
{
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $data = ApiToken::verify($request->bearerToken());

        if (!$data) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Sesi berakhir atau tidak valid. Silakan login kembali.',
            ], 401);
        }

        if ($roles && !in_array($data['role'], $roles, true)) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Anda tidak memiliki akses untuk aksi ini.',
            ], 403);
        }

        $request->attributes->set('auth', $data);

        return $next($request);
    }
}
