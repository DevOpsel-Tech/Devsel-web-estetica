<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Password;
use Tests\TestCase;

class PasswordRecoveryTest extends TestCase
{
    use RefreshDatabase;

    public function test_password_reset_request_returns_generic_response_and_sends_notification(): void
    {
        Notification::fake();
        $user = User::factory()->create();

        $this->postJson('/api/admin/forgot-password', ['email' => $user->email])
            ->assertOk()
            ->assertJson([
                'message' => 'Si existe una cuenta con ese correo, recibirás un enlace de recuperación.',
            ]);

        Notification::assertSentTo($user, ResetPassword::class);
    }

    public function test_password_reset_request_does_not_disclose_unknown_accounts(): void
    {
        Notification::fake();

        $this->postJson('/api/admin/forgot-password', ['email' => 'unknown@example.test'])
            ->assertOk()
            ->assertJson([
                'message' => 'Si existe una cuenta con ese correo, recibirás un enlace de recuperación.',
            ]);

        Notification::assertNothingSent();
    }

    public function test_valid_reset_token_changes_password_and_cannot_be_reused(): void
    {
        $user = User::factory()->create();
        $token = Password::broker()->createToken($user);
        $payload = [
            'email' => $user->email,
            'token' => $token,
            'password' => 'NewPassword123',
            'password_confirmation' => 'NewPassword123',
        ];

        $this->postJson('/api/admin/reset-password', $payload)
            ->assertOk()
            ->assertJson(['message' => 'Contraseña actualizada. Ya puedes iniciar sesión.']);

        $this->assertTrue(Hash::check('NewPassword123', $user->fresh()->password));
        $this->assertDatabaseMissing('password_reset_tokens', ['email' => $user->email]);
        $this->postJson('/api/admin/reset-password', $payload)->assertUnprocessable();
    }

    public function test_invalid_reset_token_does_not_change_password(): void
    {
        $user = User::factory()->create();

        $this->postJson('/api/admin/reset-password', [
            'email' => $user->email,
            'token' => 'invalid-token',
            'password' => 'NewPassword123',
            'password_confirmation' => 'NewPassword123',
        ])->assertUnprocessable();

        $this->assertTrue(Hash::check('password', $user->fresh()->password));
    }
}
