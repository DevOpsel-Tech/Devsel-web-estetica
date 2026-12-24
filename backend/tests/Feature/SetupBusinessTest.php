<?php

namespace Tests\Feature;

use App\Models\Business;
use App\Models\Service;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SetupBusinessTest extends TestCase
{
    use RefreshDatabase;

    public function test_assignment_of_old_records_requires_explicit_option(): void
    {
        $owner = User::factory()->create();
        $service = Service::create(['name' => 'Antiguo']);
        $this->artisan('app:setup-business', ['name' => 'Primer centro', 'slug' => 'primer-centro', 'owner-email' => $owner->email])->assertSuccessful();
        $this->assertDatabaseHas('services', ['id' => $service->id, 'business_id' => null]);
        $this->artisan('app:setup-business', ['name' => 'Segundo centro', 'slug' => 'segundo-centro', 'owner-email' => $owner->email, '--assign-unassigned' => true])->assertSuccessful();
        $business = Business::where('slug', 'segundo-centro')->firstOrFail();
        $this->assertDatabaseHas('services', ['id' => $service->id, 'business_id' => $business->id]);
        $this->assertDatabaseHas('business_user', ['business_id' => $business->id, 'user_id' => $owner->id, 'role' => 'owner']);
    }

    public function test_unknown_owner_does_not_create_business(): void
    {
        $this->artisan('app:setup-business', ['name' => 'Centro', 'slug' => 'centro', 'owner-email' => 'missing@example.test'])->assertFailed();
        $this->assertDatabaseCount('businesses', 0);
    }
}
