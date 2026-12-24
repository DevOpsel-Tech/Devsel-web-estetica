<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Contact;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ContactController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        return response()->json(Contact::query()->where('business_id', $request->attributes->get('business')->id)->latest()->paginate(25));
    }

    public function show(Request $request, int $contact): JsonResponse
    {
        return response()->json($this->findContact($request, $contact));
    }

    public function update(Request $request, int $contact): JsonResponse
    {
        $contact = $this->findContact($request, $contact);
        $data = $request->validate(['read' => ['required', 'boolean']]);
        $contact->read = $data['read'];
        $contact->save();

        return response()->json($contact);
    }

    private function findContact(Request $request, int $id): Contact
    {
        return Contact::query()->where('business_id', $request->attributes->get('business')->id)->findOrFail($id);
    }
}
