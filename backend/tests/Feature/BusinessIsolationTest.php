<?php

namespace Tests\Feature;

use App\Models\Business;
use App\Models\Contact;
use App\Models\Service;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class BusinessIsolationTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_cannot_read_or_mutate_another_business_records(): void
    {
        $own = Business::factory()->create();
        $other = Business::factory()->create();
        $user = User::factory()->create();
        $user->businesses()->attach($own, ['role' => 'owner']);
        $service = Service::create(['name' => 'Servicio ajeno']);
        $service->business_id = $other->id;
        $service->save();
        $contact = Contact::create(['name' => 'Ajeno', 'email' => 'test@example.test', 'message' => 'Mensaje privado de prueba']);
        $contact->business_id = $other->id;
        $contact->save();
        $this->actingAs($user)->withHeader('X-Business-Id', (string) $own->id);

        $this->getJson('/api/admin/services')->assertOk()->assertJsonCount(0);
        $this->getJson('/api/admin/contacts')->assertOk()->assertJsonCount(0, 'data');
        $this->getJson('/api/admin/services/'.$service->id)->assertNotFound();
        $this->patchJson('/api/admin/services/'.$service->id, ['name' => 'Modificado'])->assertNotFound();
        $this->deleteJson('/api/admin/services/'.$service->id)->assertNotFound();
        $this->getJson('/api/admin/contacts/'.$contact->id)->assertNotFound();
        $this->patchJson('/api/admin/contacts/'.$contact->id, ['read' => true])->assertNotFound();
        $this->withHeader('X-Business-Id', (string) $other->id)->getJson('/api/admin/services')->assertNotFound();
        $this->assertDatabaseHas('services', ['id' => $service->id, 'name' => 'Servicio ajeno']);
        $this->assertDatabaseHas('contacts', ['id' => $contact->id, 'read' => false]);
    }

    public function test_public_catalog_and_contact_are_scoped_to_business(): void
    {
        $own = Business::factory()->create();
        $other = Business::factory()->create();
        $service = Service::create(['name' => 'Exclusivo']);
        $service->business_id = $other->id;
        $service->save();
        $this->getJson('/api/businesses/'.$own->slug.'/services')->assertOk()->assertJsonCount(0);
        $this->getJson('/api/businesses/'.$other->slug.'/services')->assertOk()->assertJsonCount(1);
        $this->postJson('/api/businesses/'.$own->slug.'/contacts', [
            'name' => 'Ana', 'email' => 'ana@example.test', 'message' => 'Deseo pedir información.', 'business_id' => $other->id,
        ])->assertCreated();
        $this->assertDatabaseHas('contacts', ['email' => 'ana@example.test', 'business_id' => $own->id]);
        $this->getJson('/api/services')->assertNotFound();
        $this->postJson('/api/contacts', [])->assertNotFound();
    }

    public function test_user_without_membership_or_without_selection_cannot_access(): void
    {
        $business = Business::factory()->create();
        $user = User::factory()->create();
        $this->actingAs($user)->getJson('/api/admin/services')->assertBadRequest();
        $this->withHeader('X-Business-Id', (string) $business->id)->getJson('/api/admin/services')->assertNotFound();
    }

    public function test_user_cannot_assign_services_to_another_business_or_access_inactive_business(): void
    {
        $own = Business::factory()->create();
        $other = Business::factory()->create();
        $inactive = Business::factory()->create(['active' => false]);
        $user = User::factory()->create();
        $user->businesses()->attach($own, ['role' => 'owner']);
        $user->businesses()->attach($inactive, ['role' => 'owner']);
        $this->actingAs($user)->withHeader('X-Business-Id', (string) $own->id)
            ->postJson('/api/admin/services', ['name' => 'Servicio', 'business_id' => $other->id])->assertCreated();
        $this->assertDatabaseHas('services', ['name' => 'Servicio', 'business_id' => $own->id]);
        $this->withHeader('X-Business-Id', (string) $inactive->id)->getJson('/api/admin/services')->assertNotFound();
        $this->getJson('/api/businesses/'.$inactive->slug.'/services')->assertNotFound();
    }
}
