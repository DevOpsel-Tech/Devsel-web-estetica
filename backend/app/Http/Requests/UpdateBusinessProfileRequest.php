<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class UpdateBusinessProfileRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'description' => ['sometimes', 'nullable', 'string', 'max:2000'],
            'address' => ['sometimes', 'nullable', 'string', 'max:255'],
            'phone' => ['sometimes', 'nullable', 'string', 'max:32', 'regex:/^\+?[0-9\s().-]{6,32}$/'],
            'whatsapp' => ['sometimes', 'nullable', 'string', 'max:32', 'regex:/^\+?[0-9\s().-]{6,32}$/'],
            'opening_hours' => ['sometimes', 'nullable', 'array:monday,tuesday,wednesday,thursday,friday,saturday,sunday'],
            'opening_hours.monday' => ['sometimes', 'nullable', 'string', 'max:100'],
            'opening_hours.tuesday' => ['sometimes', 'nullable', 'string', 'max:100'],
            'opening_hours.wednesday' => ['sometimes', 'nullable', 'string', 'max:100'],
            'opening_hours.thursday' => ['sometimes', 'nullable', 'string', 'max:100'],
            'opening_hours.friday' => ['sometimes', 'nullable', 'string', 'max:100'],
            'opening_hours.saturday' => ['sometimes', 'nullable', 'string', 'max:100'],
            'opening_hours.sunday' => ['sometimes', 'nullable', 'string', 'max:100'],
        ];
    }
}
