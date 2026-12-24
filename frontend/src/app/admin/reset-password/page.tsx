import type { Metadata } from 'next';
import ResetPasswordForm from './reset-password-form';

export const metadata: Metadata = { title: 'Cambiar contraseña', referrer: 'no-referrer', robots: { index: false, follow: false } };

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string; email?: string }> }) {
  const { token = '', email = '' } = await searchParams;
  return <ResetPasswordForm token={typeof token === 'string' ? token : ''} email={typeof email === 'string' ? email : ''} />;
}
