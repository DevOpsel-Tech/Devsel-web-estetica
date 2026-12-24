import Image from 'next/image';

const infrastructureMessages: Record<number, string> = {
  502: 'No hemos podido conectar correctamente con el servicio. Inténtalo de nuevo en unos minutos.',
  503: 'El servicio no está disponible temporalmente. Inténtalo de nuevo más tarde.',
  504: 'La respuesta del servicio ha tardado demasiado. Inténtalo de nuevo en unos minutos.',
};

export default function HttpErrorNotice({ message, status }: { message: string; status?: number }) {
  const infrastructure = status !== undefined && status in infrastructureMessages;
  const clientError = status !== undefined && status >= 400 && status < 500;
  const serverError = status !== undefined && status >= 500 && status <= 599 && !infrastructure;
  const imageUrl = clientError ? `https://http.cat/${status}.jpg` : serverError ? `https://http.dog/${status}.jpg` : null;
  const safeMessage = infrastructure ? infrastructureMessages[status] : serverError ? 'Se ha producido un error en el servidor. Inténtalo de nuevo más tarde.' : message;

  return (
    <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-900" role="alert">
      {status !== undefined && status > 0 && <p className="mb-2 text-xs font-bold tracking-wide">ERROR {status}</p>}
      <p>{safeMessage}</p>
      {infrastructure && <a className="mt-3 inline-block text-sm underline" href={`https://developer.mozilla.org/es/docs/Web/HTTP/Reference/Status/${status}`} target="_blank" rel="noopener noreferrer">Más información sobre el código {status} en MDN</a>}
      {imageUrl && <Image src={imageUrl} alt="" width={240} height={190} unoptimized className="mt-4 h-auto max-w-full rounded-lg" />}
    </div>
  );
}
