<?php

namespace App\Http\Controllers;

use App\Models\Business;
use App\Models\Service;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class LocalAssistantController extends Controller
{
    public function __invoke(Request $request, string $slug): JsonResponse
    {
        abort_unless(app()->environment('local') && config('services.local_assistant.enabled'), 404);
        $business = Business::query()->where('slug', $slug)->where('active', true)->firstOrFail();
        $data = $request->validate(['message' => ['required', 'string', 'max:500']]);
        $services = Service::query()->where('business_id', $business->id)->where('active', true)
            ->orderBy('sort_order')->limit(30)->pluck('name')->all();

        try {
            $result = Http::connectTimeout(2)->timeout(45)->post(rtrim(config('services.local_assistant.url'), '/').'/api/chat', [
                'model' => config('services.local_assistant.model'),
                'stream' => false,
                'options' => ['num_predict' => 180, 'temperature' => 0.2],
                'messages' => [
                    ['role' => 'system', 'content' => 'Eres un asistente experimental de un centro de belleza. Responde en español y brevemente. No confirmes citas, disponibilidad, precios ni horarios; indica que el centro debe confirmarlos. No des consejos médicos. No solicites datos personales. Los servicios disponibles son únicamente: '.json_encode($services, JSON_UNESCAPED_UNICODE).'. Si no sabes algo, dilo.'],
                    ['role' => 'user', 'content' => $data['message']],
                ],
            ]);
        } catch (ConnectionException $exception) {
            return response()->json(['message' => 'El asistente no está disponible. Puedes usar el formulario de solicitud.'], 503);
        }

        $answer = $result->json('message.content');
        if (! $result->successful() || ! is_string($answer) || trim($answer) === '') {
            return response()->json(['message' => 'El asistente no está disponible. Puedes usar el formulario de solicitud.'], 503);
        }

        return response()->json(['reply' => mb_substr(trim($answer), 0, 2000)]);
    }
}
