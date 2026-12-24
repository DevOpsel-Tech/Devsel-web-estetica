<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\Route;
use RuntimeException;
use Tests\TestCase;

class ApiErrorResponsesTest extends TestCase
{
    public function test_unexpected_server_error_does_not_expose_internal_details_even_in_debug(): void
    {
        config(['app.debug' => true]);
        Route::get('/api/test-failure', function (): void {
            throw new RuntimeException('SECRET_INTERNAL_DETAIL');
        });

        $this->getJson('/api/test-failure')->assertStatus(500)
            ->assertExactJson(['message' => 'Se ha producido un error en el servidor. Inténtalo más tarde.'])
            ->assertDontSee('SECRET_INTERNAL_DETAIL');
    }

    public function test_wrong_http_method_returns_405_with_allow_header(): void
    {
        $this->getJson('/api/admin/login')->assertStatus(405)->assertHeader('Allow', 'POST');
    }

    public function test_admin_mutation_without_csrf_token_returns_419(): void
    {
        $this->app['env'] = 'local';

        $this->postJson('/api/admin/login', ['email' => 'demo@example.test', 'password' => 'not-a-password'])
            ->assertStatus(419);
    }
}
