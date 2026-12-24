<?php

namespace Tests\Feature;

use App\Models\Business;
use App\Models\Service;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CatalogTest extends TestCase
{
    use RefreshDatabase;

    public function test_only_active_services_are_public(): void
    {
        $business = Business::factory()->create();
        $visible = Service::create(['name' => 'Facial', 'active' => true]);
        $hidden = Service::create(['name' => 'Oculto', 'active' => false]);
        $visible->business_id = $hidden->business_id = $business->id;
        $visible->save();
        $hidden->save();
        $this->getJson('/api/businesses/'.$business->slug.'/services')->assertOk()->assertJsonCount(1)
            ->assertJsonFragment(['name' => 'Facial'])->assertJsonMissing(['name' => 'Oculto']);
    }

    public function test_valid_contact_is_saved_and_invalid_contact_is_rejected(): void
    {
        $business = Business::factory()->create();
        $this->postJson('/api/businesses/'.$business->slug.'/contacts', ['name' => 'Ana', 'email' => 'ana@example.test', 'message' => 'Quisiera información sobre tratamientos.'])->assertCreated();
        $this->assertDatabaseHas('contacts', ['email' => 'ana@example.test']);
        $this->postJson('/api/businesses/'.$business->slug.'/contacts', ['name' => '', 'email' => 'no-es-email', 'message' => 'hola'])->assertUnprocessable();
        $this->assertDatabaseCount('contacts', 1);
    }
}
