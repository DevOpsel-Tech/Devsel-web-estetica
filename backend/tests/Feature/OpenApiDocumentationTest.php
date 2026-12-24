<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\Route;
use Tests\TestCase;

class OpenApiDocumentationTest extends TestCase
{
    public function test_local_documentation_contains_api_security_and_service_validation(): void
    {
        $this->app['env'] = 'local';

        $this->get('/docs/api')->assertOk();
        $response = $this->getJson('/docs/api.json')->assertOk();
        $document = $response->json();
        $this->assertStringStartsWith('3.1.', $document['openapi']);
        $operation = $document['paths']['/admin/services']['post'];
        $headers = collect($operation['parameters'])->keyBy('name');
        $this->assertTrue($headers['X-Business-Id']['required']);
        $this->assertTrue($headers['X-XSRF-TOKEN']['required']);
        $this->assertArrayHasKey('sessionCookie', $operation['security'][0]);
        $this->assertArrayHasKey('requestBody', $operation);
        $profileOperation = $document['paths']['/admin/business-profile']['patch'];
        $profileHeaders = collect($profileOperation['parameters'])->keyBy('name');
        $this->assertTrue($profileHeaders['X-Business-Id']['required']);
        $this->assertTrue($profileHeaders['X-XSRF-TOKEN']['required']);
        $this->assertArrayHasKey('sessionCookie', $profileOperation['security'][0]);
        $this->assertArrayHasKey('requestBody', $profileOperation);
        foreach (['400', '401', '404', '419', '422', '500'] as $code) {
            $this->assertArrayHasKey($code, $operation['responses'], "Falta el error {$code} en servicios.");
        }
        $this->assertArrayHasKey('429', $document['paths']['/admin/login']['post']['responses']);
        $this->assertArrayHasKey('429', $document['paths']['/businesses/{slug}/contacts']['post']['responses']);
        $this->assertArrayNotHasKey('419', $document['paths']['/businesses/{slug}/contacts']['post']['responses']);
        $this->assertArrayHasKey('/businesses/{slug}/contacts', $document['paths']);
        $this->assertArrayNotHasKey('security', $document['paths']['/businesses/{slug}/services']['get']);
        foreach (Route::getRoutes() as $route) {
            if (! str_starts_with($route->uri(), 'api/')) {
                continue;
            }
            $path = '/'.substr($route->uri(), 4);
            foreach (array_diff($route->methods(), ['HEAD', 'OPTIONS']) as $method) {
                $this->assertArrayHasKey($path, $document['paths'], "Falta la ruta {$path} en OpenAPI.");
                $this->assertArrayHasKey(strtolower($method), $document['paths'][$path], "Falta {$method} {$path} en OpenAPI.");
            }
        }
    }

    public function test_documentation_is_not_public_in_production(): void
    {
        $this->app['env'] = 'production';

        $this->get('/docs/api')->assertForbidden();
        $this->get('/docs/api.json')->assertForbidden();
    }
}
