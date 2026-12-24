<?php

namespace Tests\Feature;

use App\Models\Business;
use App\Models\User;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class BusinessMembershipTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_cannot_list_businesses(): void
    {
        $this->getJson('/api/admin/businesses')->assertUnauthorized();
    }

    public function test_user_only_sees_active_businesses_they_belong_to(): void
    {
        $user = User::factory()->create();
        $own = Business::factory()->create(['name' => 'Centro propio']);
        $other = Business::factory()->create(['name' => 'Centro ajeno']);
        $inactive = Business::factory()->create(['active' => false]);
        $user->businesses()->attach($own->id, ['role' => 'owner']);
        $user->businesses()->attach($inactive->id, ['role' => 'owner']);
        User::factory()->create()->businesses()->attach($other->id, ['role' => 'owner']);

        $this->actingAs($user)->getJson('/api/admin/businesses')
            ->assertOk()->assertJsonCount(1)->assertJsonPath('0.id', $own->id)
            ->assertJsonPath('0.role', 'owner')->assertJsonMissing(['name' => 'Centro ajeno']);
    }

    public function test_duplicate_membership_is_rejected(): void
    {
        $business = Business::factory()->create();
        $user = User::factory()->create();
        $user->businesses()->attach($business->id, ['role' => 'owner']);

        $this->expectException(QueryException::class);
        $user->businesses()->attach($business->id, ['role' => 'staff']);
    }
}
