<?php

namespace Tests\Feature;

use App\Models\Business;
use App\Models\Contact;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class AdminApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_cannot_access_admin_resources(): void
    {
        $this->getJson('/api/admin/services')->assertUnauthorized();
        $this->getJson('/api/admin/contacts')->assertUnauthorized();
        $this->postJson('/api/admin/services', ['name' => 'Facial'])->assertUnauthorized();
        $this->assertDatabaseCount('services', 0);
    }

    public function test_login_and_logout_manage_the_session(): void
    {
        $user = User::factory()->create(['password' => 'Secret12345']);
        $this->postJson('/api/admin/login', ['email' => $user->email, 'password' => 'incorrect'])->assertUnprocessable();
        $this->assertGuest();
        $this->postJson('/api/admin/login', ['email' => $user->email, 'password' => 'Secret12345'])
            ->assertOk()->assertJsonPath('user.id', $user->id)->assertJsonMissingPath('user.password');
        $this->getJson('/api/admin/me')->assertOk()->assertJsonPath('user.id', $user->id);
        $this->postJson('/api/admin/logout')->assertOk();
        $this->getJson('/api/admin/me')->assertUnauthorized();
    }

    public function test_login_rate_limit_is_applied_per_account_and_ip(): void
    {
        $credentials = ['email' => 'throttle@example.test', 'password' => 'wrong'];
        for ($attempt = 0; $attempt < 5; $attempt++) {
            $this->postJson('/api/admin/login', $credentials)->assertUnprocessable();
        }
        $this->postJson('/api/admin/login', $credentials)->assertTooManyRequests();
        $this->postJson('/api/admin/login', ['email' => 'another@example.test', 'password' => 'wrong'])->assertUnprocessable();
    }

    public function test_admin_creation_requires_interaction(): void
    {
        $this->artisan('app:create-admin', ['--no-interaction' => true])->assertFailed();
        $this->assertDatabaseCount('users', 0);
    }

    public function test_admin_creation_validates_and_hashes_the_password(): void
    {
        $this->artisan('app:create-admin')
            ->expectsQuestion('Nombre', 'Administradora')
            ->expectsQuestion('Correo electrónico', 'admin@example.test')
            ->expectsQuestion('Contraseña (mínimo 12 caracteres)', 'Password12345')
            ->expectsQuestion('Repite la contraseña', 'Password12345')
            ->assertSuccessful();

        $user = User::where('email', 'admin@example.test')->firstOrFail();
        $this->assertTrue(Hash::check('Password12345', $user->password));
    }

    public function test_admin_can_manage_services_and_invalid_data_is_rejected(): void
    {
        $user = User::factory()->create();
        $business = Business::factory()->create();
        $user->businesses()->attach($business, ['role' => 'owner']);
        $this->actingAs($user)->withHeader('X-Business-Id', (string) $business->id);
        $this->postJson('/api/admin/services', ['name' => 'A', 'price' => -1])->assertUnprocessable();
        $this->assertDatabaseCount('services', 0);
        $response = $this->postJson('/api/admin/services', ['name' => 'Facial', 'price' => 35, 'active' => false]);
        $response->assertCreated()->assertJsonPath('name', 'Facial');
        $id = $response->json('id');
        $this->getJson('/api/admin/services')->assertOk()->assertJsonCount(1);
        $this->putJson('/api/admin/services/'.$id, ['name' => 'Corporal', 'price' => 40, 'active' => true])
            ->assertOk()->assertJsonPath('name', 'Corporal');
        $this->assertDatabaseHas('services', ['id' => $id, 'name' => 'Corporal']);
        $this->deleteJson('/api/admin/services/'.$id)->assertNoContent();
        $this->assertDatabaseMissing('services', ['id' => $id]);
    }

    public function test_admin_can_read_contacts_and_only_update_read_status(): void
    {
        $contact = Contact::create(['name' => 'Ana', 'email' => 'ana@example.test', 'message' => 'Quisiera más información.']);
        $user = User::factory()->create();
        $business = Business::factory()->create();
        $user->businesses()->attach($business, ['role' => 'owner']);
        $contact->business_id = $business->id;
        $contact->save();
        $this->actingAs($user)->withHeader('X-Business-Id', (string) $business->id);
        $this->getJson('/api/admin/contacts')->assertOk()->assertJsonPath('data.0.id', $contact->id);
        $this->patchJson('/api/admin/contacts/'.$contact->id, ['read' => true, 'email' => 'otro@example.test'])
            ->assertOk()->assertJsonPath('email', 'ana@example.test');
        $this->assertDatabaseHas('contacts', ['id' => $contact->id, 'read' => true, 'email' => 'ana@example.test']);
    }
}
