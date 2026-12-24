<?php

namespace Tests\Feature;

use App\Models\Business;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class BusinessProfileTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_profile_exposes_only_active_business_profile_fields(): void
    {
        $business = Business::factory()->create([
            'description' => 'Atención personalizada.',
            'address' => 'Calle Mayor 10',
            'phone' => '+34 910 000 000',
            'whatsapp' => '+34 610 000 000',
            'opening_hours' => ['monday' => '09:00-17:00'],
        ]);

        $this->getJson('/api/businesses/'.$business->slug.'/profile')
            ->assertOk()
            ->assertExactJson([
                'name' => $business->name,
                'description' => 'Atención personalizada.',
                'address' => 'Calle Mayor 10',
                'phone' => '+34 910 000 000',
                'whatsapp' => '+34 610 000 000',
                'opening_hours' => ['monday' => '09:00-17:00'],
            ]);

        $inactive = Business::factory()->create(['active' => false]);
        $this->getJson('/api/businesses/'.$inactive->slug.'/profile')->assertNotFound();
    }

    public function test_authenticated_business_member_can_read_and_update_profile(): void
    {
        $business = Business::factory()->create();
        $user = User::factory()->create();
        $user->businesses()->attach($business, ['role' => 'owner']);
        $this->actingAs($user)->withHeader('X-Business-Id', (string) $business->id);

        $this->getJson('/api/admin/business-profile')
            ->assertOk()
            ->assertJsonPath('name', $business->name);

        $response = $this->patchJson('/api/admin/business-profile', [
            'description' => 'Un espacio para cuidarte.',
            'address' => 'Plaza Central 2',
            'phone' => '+34 910 000 000',
            'whatsapp' => '+34 610 000 000',
            'opening_hours' => [
                'monday' => '09:00-14:00 y 16:00-20:00',
                'sunday' => '   ',
            ],
        ]);

        $response->assertOk()
            ->assertJsonPath('description', 'Un espacio para cuidarte.')
            ->assertJsonPath('opening_hours.monday', '09:00-14:00 y 16:00-20:00')
            ->assertJsonMissingPath('opening_hours.sunday');

        $this->assertSame(
            ['monday' => '09:00-14:00 y 16:00-20:00'],
            $business->refresh()->opening_hours,
        );
    }

    public function test_profile_validation_and_business_isolation_are_enforced(): void
    {
        $business = Business::factory()->create();
        $otherBusiness = Business::factory()->create();
        $user = User::factory()->create();
        $user->businesses()->attach($business, ['role' => 'owner']);
        $this->actingAs($user)->withHeader('X-Business-Id', (string) $business->id);

        $this->patchJson('/api/admin/business-profile', [
            'phone' => 'llámame',
            'opening_hours' => ['holiday' => '09:00-17:00'],
        ])->assertUnprocessable()->assertJsonValidationErrors(['phone', 'opening_hours']);

        $this->withHeader('X-Business-Id', (string) $otherBusiness->id)
            ->patchJson('/api/admin/business-profile', ['description' => 'Cambio ajeno'])
            ->assertNotFound();

        $this->assertNull($business->refresh()->description);
        $this->assertNull($otherBusiness->refresh()->description);
    }

    public function test_guests_cannot_access_admin_business_profile(): void
    {
        $this->getJson('/api/admin/business-profile')->assertUnauthorized();
    }
}
