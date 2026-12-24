<?php

namespace Tests\Feature;

use App\Models\Business;
use App\Models\Service;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class LocalAssistantTest extends TestCase
{
    use RefreshDatabase;

    public function test_only_local_enabled_assistant_receives_its_own_public_services(): void
    {
        $this->app['env'] = 'local';
        config(['services.local_assistant.enabled' => true, 'services.local_assistant.url' => 'http://127.0.0.1:11435', 'services.local_assistant.model' => 'test-model']);
        $own = Business::factory()->create();
        $other = Business::factory()->create();
        $public = Service::create(['name' => 'Facial propio']);
        $public->business_id = $own->id;
        $public->save();
        $private = Service::create(['name' => 'Otro negocio']);
        $private->business_id = $other->id;
        $private->save();
        Http::fake(['127.0.0.1:11435/*' => Http::response(['message' => ['content' => 'Puedes consultar el tratamiento facial.']])]);

        $this->postJson('/api/businesses/'.$own->slug.'/assistant', ['message' => '¿Qué servicios ofrecéis?'])
            ->assertOk()->assertJsonPath('reply', 'Puedes consultar el tratamiento facial.');
        Http::assertSent(function (Request $request): bool {
            $prompt = $request['messages'][0]['content'];

            return str_contains($prompt, 'Facial propio') && ! str_contains($prompt, 'Otro negocio');
        });
    }

    public function test_assistant_is_unavailable_outside_local_environment(): void
    {
        $this->app['env'] = 'production';
        config(['services.local_assistant.enabled' => true]);
        Http::fake();
        $business = Business::factory()->create();

        $this->postJson('/api/businesses/'.$business->slug.'/assistant', ['message' => 'Hola'])->assertNotFound();
        Http::assertNothingSent();
    }

    public function test_model_failure_returns_a_generic_503(): void
    {
        $this->app['env'] = 'local';
        config(['services.local_assistant.enabled' => true, 'services.local_assistant.url' => 'http://127.0.0.1:11435']);
        Http::fake(['127.0.0.1:11435/*' => Http::response(['error' => 'private error'], 500)]);
        $business = Business::factory()->create();

        $this->postJson('/api/businesses/'.$business->slug.'/assistant', ['message' => 'Hola'])
            ->assertStatus(503)->assertDontSee('private error');
    }

    public function test_question_is_required_and_unknown_business_is_rejected(): void
    {
        $this->app['env'] = 'local';
        config(['services.local_assistant.enabled' => true]);
        Http::fake();
        $business = Business::factory()->create();

        $this->postJson('/api/businesses/'.$business->slug.'/assistant', ['message' => ''])->assertUnprocessable();
        $this->postJson('/api/businesses/inexistente/assistant', ['message' => 'Hola'])->assertNotFound();
        Http::assertNothingSent();
    }
}
