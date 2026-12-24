'use client';

import { useState, type FormEvent } from 'react';

export default function LocalAiQuestion({ businessSlug }: { businessSlug: string }) {
  const [question, setQuestion] = useState('');
  const [reply, setReply] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError('');
    setReply('');
    try {
      const response = await fetch(`/api/businesses/${encodeURIComponent(businessSlug)}/assistant`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ message: question }),
      });
      if (!response.ok) throw new Error('El asistente no está disponible. Puedes continuar con la solicitud guiada.');
      const payload: unknown = await response.json();
      if (!payload || typeof payload !== 'object' || !('reply' in payload) || typeof payload.reply !== 'string') {
        throw new Error('No se ha podido leer la respuesta. Puedes continuar con la solicitud guiada.');
      }
      setReply(payload.reply);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'No se pudo contactar con el asistente.');
    } finally { setLoading(false); }
  }

  return <section className="mt-4 rounded-xl bg-white p-3" aria-labelledby="local-ai-title">
    <p className="eyebrow">PRUEBA LOCAL</p>
    <h2 id="local-ai-title" className="font-serif text-2xl text-forest">Haz una pregunta al asistente</h2>
    <p className="mt-3 text-sm leading-6 text-stone-600">Es una prueba de IA: puede equivocarse y no consulta la agenda ni reserva citas. No escribas datos personales o médicos.</p>
    <form onSubmit={submit} className="mt-4 grid gap-3">
      <label htmlFor="ai-question" className="text-sm font-semibold">Tu pregunta</label>
      <textarea id="ai-question" value={question} onChange={(event) => setQuestion(event.target.value)} maxLength={500} required rows={3} className="w-full rounded border border-sage p-3" />
      <button type="submit" disabled={loading || !businessSlug} className="justify-self-start rounded-lg bg-forest px-4 py-3 text-white disabled:opacity-60">{loading ? 'Pensando…' : 'Preguntar'}</button>
    </form>
    {error && <p role="alert" className="mt-4 text-red-800">{error}</p>}
    {reply && <div role="status" className="mt-4 rounded-lg bg-sage p-4 whitespace-pre-wrap">{reply}</div>}
  </section>;
}
