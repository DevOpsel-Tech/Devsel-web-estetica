<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class ResolveBusiness
{
    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $id = $request->header('X-Business-Id');
        if (! is_string($id) || ! ctype_digit($id) || (int) $id < 1) {
            abort(400, 'Selecciona un negocio válido.');
        }
        $business = $request->user()->businesses()
            ->where('businesses.id', $id)->where('businesses.active', true)->first();
        if (! $business) {
            abort(404);
        }
        $request->attributes->set('business', $business);

        return $next($request);
    }
}
