<?php

namespace App\Providers;

use Dedoc\Scramble\Scramble;
use Dedoc\Scramble\Support\Generator\OpenApi;
use Dedoc\Scramble\Support\Generator\Operation;
use Dedoc\Scramble\Support\Generator\Parameter;
use Dedoc\Scramble\Support\Generator\Response as ApiResponse;
use Dedoc\Scramble\Support\Generator\Schema;
use Dedoc\Scramble\Support\Generator\SecurityRequirement;
use Dedoc\Scramble\Support\Generator\SecurityScheme;
use Dedoc\Scramble\Support\Generator\Types\ObjectType;
use Dedoc\Scramble\Support\Generator\Types\StringType;
use Dedoc\Scramble\Support\RouteInfo;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        ResetPassword::toMailUsing(function ($user, string $token): MailMessage {
            $url = rtrim(config('app.frontend_url'), '/').'/admin/reset-password?'.http_build_query([
                'token' => $token,
                'email' => $user->getEmailForPasswordReset(),
            ], '', '&', PHP_QUERY_RFC3986);

            return (new MailMessage)
                ->subject('Recuperación de contraseña')
                ->line('Has solicitado recuperar el acceso a tu cuenta.')
                ->action('Cambiar contraseña', $url)
                ->line('El enlace caduca en '.config('auth.passwords.users.expire').' minutos y solo puede utilizarse una vez.')
                ->line('Si no has solicitado este cambio, puedes ignorar este mensaje.');
        });

        RateLimiter::for('admin-password', function (Request $request): array {
            $email = $request->input('email');
            $identifier = is_string($email) ? mb_strtolower(trim($email)) : '';

            return [
                Limit::perMinute(5)->by('password:'.hash('sha256', $identifier.'|'.$request->ip())),
                Limit::perMinute(30)->by('password-ip:'.$request->ip()),
            ];
        });

        RateLimiter::for('admin-login', function (Request $request): array {
            $email = $request->input('email');
            $identifier = is_string($email) ? mb_strtolower(trim($email)) : '';

            return [
                Limit::perMinute(5)->by('account:'.hash('sha256', $identifier.'|'.$request->ip())),
                Limit::perMinute(30)->by('ip:'.$request->ip()),
            ];
        });

        if (class_exists(Scramble::class)) {
            Scramble::configure()
                ->withDocumentTransformers(function (OpenApi $document): void {
                    $document->info->title = 'API de Estética';
                    $document->info->description = 'Panel: primero solicitar /admin/csrf-cookie, iniciar sesión y enviar X-XSRF-TOKEN con las operaciones de escritura. El navegador conserva la cookie de sesión. X-Business-Id debe pertenecer al usuario autenticado.';
                    $document->components->addSecurityScheme('sessionCookie', SecurityScheme::apiKey('cookie', config('session.cookie'))->as('sessionCookie'));
                })
                ->withOperationTransformers(function (Operation $operation, RouteInfo $routeInfo): void {
                    $uri = $routeInfo->route->uri();
                    if (in_array('auth', $routeInfo->route->gatherMiddleware(), true)) {
                        $operation->addSecurity(new SecurityRequirement('sessionCookie'));
                    }
                    if (str_starts_with($uri, 'api/admin/services') || str_starts_with($uri, 'api/admin/contacts') || str_starts_with($uri, 'api/admin/business-profile')) {
                        $operation->addParameters([(new Parameter('X-Business-Id', 'header'))
                            ->description('ID de un centro activo asociado al usuario autenticado.')
                            ->required(true)->setSchema(Schema::fromType(new StringType))]);
                    }
                    if (str_starts_with($uri, 'api/admin/') && ! in_array(strtoupper($routeInfo->method), ['GET', 'HEAD', 'OPTIONS'], true)) {
                        $operation->addParameters([(new Parameter('X-XSRF-TOKEN', 'header'))
                            ->description('Valor decodificado de la cookie XSRF-TOKEN emitida por /admin/csrf-cookie.')
                            ->required(true)->setSchema(Schema::fromType(new StringType))]);
                    }
                    $errors = [500 => 'Error inesperado del servidor.'];
                    if (str_starts_with($uri, 'api/admin/services') || str_starts_with($uri, 'api/admin/contacts') || str_starts_with($uri, 'api/admin/business-profile')) {
                        $errors[400] = 'Falta un identificador de centro válido.';
                        $errors[404] = 'El centro o recurso no existe o no pertenece al usuario.';
                    }
                    if (str_starts_with($uri, 'api/businesses/')) {
                        $errors[404] = 'El centro no existe o está inactivo.';
                    }
                    if (str_starts_with($uri, 'api/admin/') && ! in_array(strtoupper($routeInfo->method), ['GET', 'HEAD', 'OPTIONS'], true)) {
                        $errors[419] = 'La sesión o el token CSRF no son válidos.';
                    }
                    if (in_array($uri, ['api/admin/login', 'api/admin/forgot-password', 'api/admin/reset-password', 'api/businesses/{slug}/contacts', 'api/businesses/{slug}/assistant'], true)) {
                        $errors[429] = 'Demasiadas solicitudes. Consultar la cabecera Retry-After.';
                    }
                    if ($uri === 'api/businesses/{slug}/assistant') {
                        $errors[503] = 'El modelo local no está disponible.';
                    }
                    foreach ($errors as $code => $description) {
                        $type = (new ObjectType)->addProperty('message', new StringType)->setRequired(['message']);
                        $operation->addResponse(ApiResponse::make($code)->setDescription($description)
                            ->setContent('application/json', Schema::fromType($type)));
                    }
                });
        }
    }
}
