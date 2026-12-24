<?php

namespace App\Console\Commands;

use App\Models\Business;
use App\Models\Contact;
use App\Models\Service;
use App\Models\User;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

#[Signature('app:setup-business {name} {slug} {owner-email} {--assign-unassigned : Asignar registros sin negocio a este centro}')]
#[Description('Crear un centro y asociar un propietario existente')]
class SetupBusiness extends Command
{
    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $data = ['name' => $this->argument('name'), 'slug' => $this->argument('slug'), 'email' => $this->argument('owner-email')];
        $validator = Validator::make($data, [
            'name' => ['required', 'string', 'max:150'],
            'slug' => ['required', 'string', 'max:100', 'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/', 'unique:businesses,slug'],
            'email' => ['required', 'email', 'exists:users,email'],
        ]);
        if ($validator->fails()) {
            foreach ($validator->errors()->all() as $error) {
                $this->error($error);
            }

            return self::FAILURE;
        }
        DB::transaction(function () use ($data): void {
            $owner = User::where('email', $data['email'])->firstOrFail();
            $business = Business::create(['name' => $data['name'], 'slug' => $data['slug'], 'timezone' => 'Europe/Madrid']);
            $business->users()->attach($owner->id, ['role' => 'owner']);
            if ($this->option('assign-unassigned')) {
                Service::whereNull('business_id')->update(['business_id' => $business->id]);
                Contact::whereNull('business_id')->update(['business_id' => $business->id]);
            }
        });
        $this->info('Centro creado y propietario asociado.');

        return self::SUCCESS;
    }
}
