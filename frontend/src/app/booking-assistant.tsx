'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';

type Message = { role: 'assistant' | 'user'; text: string };

export default function BookingAssistant({ businessSlug, enableLocalAssistant }: { businessSlug: string; enableLocalAssistant: boolean }) {
  const available = enableLocalAssistant && Boolean(businessSlug);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const question = input.trim();
    if (!question || sending) return;
    if (!available) {
      setError('El chat todavía no está conectado. Tu mensaje sigue aquí; puedes contactar con el centro para recibir ayuda.');
      return;
    }
    setMessages((current) => [...current, { role: 'user', text: question }]);
    setInput('');
    setError('');
    setSending(true);
    try {
      const response = await fetch(`/api/businesses/${encodeURIComponent(businessSlug)}/assistant`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ message: question }),
      });
      if (!response.ok) throw new Error('No hemos podido obtener una respuesta. Puedes contactar directamente con el centro.');
      const payload: unknown = await response.json();
      if (!payload || typeof payload !== 'object' || !('reply' in payload) || typeof payload.reply !== 'string') {
        throw new Error('No hemos podido leer la respuesta. Puedes contactar directamente con el centro.');
      }
      setMessages((current) => [...current, { role: 'assistant', text: payload.reply as string }]);
    } catch (failure) {
      setMessages((current) => current.slice(0, -1));
      setInput(question);
      setError(failure instanceof Error ? failure.message : 'No hemos podido conectar con el asistente.');
    } finally { setSending(false); }
  }

  return (
    <section className="assistant-card" aria-labelledby="assistant-title">
      <div className="assistant-heading">
        <div><p className="eyebrow">ESTAMOS AQUÍ PARA TI</p><h2 id="assistant-title">Hablemos</h2></div>
        <span className="assistant-status"><span aria-hidden="true" />{available ? 'Prueba local' : 'En preparación'}</span>
      </div>

      <div className="assistant-conversation" aria-label="Conversación con el asistente" aria-live="polite" aria-relevant="additions text">
        <p className="chat-message chat-assistant"><span className="chat-author">Asistente</span>Hola, estoy aquí para ayudarte. Cuando esté disponible, podrás preguntarme por los tratamientos y tus citas.</p>
        {messages.map((message, index) => <p className={`chat-message chat-${message.role === 'user' ? 'you' : 'assistant'}`} key={`${index}-${message.role}`}><span className="chat-author">{message.role === 'user' ? 'Tú' : 'Asistente'}</span>{message.text}</p>)}
        {sending && <p className="assistant-note" role="status">Preparando respuesta…</p>}
      </div>

      {!available && <p className="availability-note">Puedes escribir tu mensaje, pero el asistente todavía no está conectado. Para gestionar una cita, contacta con el centro.</p>}
      {available && <p className="assistant-note">Prueba local: puede equivocarse, no consulta la agenda ni gestiona citas y no conserva el contexto entre preguntas. No escribas datos personales ni médicos.</p>}
      {error && <p className="assistant-error" role="alert">{error}</p>}

      <form className="assistant-compose" onSubmit={send}>
        <label className="sr-only" htmlFor="assistant-message">Tu mensaje</label>
        <textarea id="assistant-message" value={input} onChange={(event) => setInput(event.target.value)} maxLength={500} rows={2} placeholder="Escribe tu mensaje…" disabled={sending} />
        <button type="submit" disabled={sending || !input.trim()} aria-label="Enviar mensaje">Enviar <span aria-hidden="true">↗</span></button>
      </form>
      <p className="assistant-disclaimer">¿Necesitas ayuda ahora? <Link href="/contacto">Escribe al centro</Link>.</p>
    </section>
  );
}
