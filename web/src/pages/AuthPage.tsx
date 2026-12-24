import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { z } from 'zod';
import { Brand } from '../components/Brand';
import { DemoButton } from '../components/DemoButton';
import { Field } from '../components/Field';
import { login, register as signUp } from '../lib/api';

const email = z.email('Escribí un email válido, como ana@correo.com.');
const loginSchema = z.object({
  name: z.string(),
  email,
  password: z.string().min(1, 'Escribí tu contraseña.'),
});
const registerSchema = z.object({
  name: z.string().trim().min(1, 'Escribí tu nombre.'),
  email,
  password: z.string().min(8, 'Usá 8 caracteres o más.'),
});
type Values = z.infer<typeof loginSchema>;

export function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const isLogin = mode === 'login';
  const [error, setError] = useState('');
  const { register, handleSubmit, formState } = useForm<Values>({
    resolver: zodResolver(isLogin ? loginSchema : registerSchema),
    defaultValues: { name: '', email: '', password: '' },
  });

  async function submit({ name, email, password }: Values) {
    setError('');
    try {
      if (isLogin) await login(email, password);
      else await signUp(name, email, password);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-5 sm:px-8">
      <header className="py-5"><Brand /></header>
      <main className="mx-auto max-w-md pt-6 pb-16">
        <div className="ticket px-6 pt-8 sm:px-8">
          <h1 className="text-3xl">{isLogin ? 'Ingresar' : 'Crear cuenta'}</h1>
          <form className="mt-6 grid gap-4" onSubmit={handleSubmit(submit)} noValidate>
            {!isLogin && <Field label="Nombre" autoComplete="name" error={formState.errors.name?.message} {...register('name')} />}
            <Field label="Email" type="email" autoComplete="email" error={formState.errors.email?.message} {...register('email')} />
            <Field
              label="Contraseña"
              type="password"
              autoComplete={isLogin ? 'current-password' : 'new-password'}
              hint={isLogin ? undefined : 'Usá 8 caracteres o más.'}
              error={formState.errors.password?.message}
              {...register('password')}
            />
            {error && <p role="alert" className="font-medium text-expired">{error}</p>}
            <button className="btn btn-main" disabled={formState.isSubmitting}>
              {formState.isSubmitting ? 'Un momento…' : isLogin ? 'Ingresar' : 'Crear cuenta'}
            </button>
          </form>
          <p className="mt-5">
            {isLogin ? '¿No tenés cuenta? ' : '¿Ya tenés cuenta? '}
            <Link className="font-semibold underline underline-offset-4" to={isLogin ? '/registro' : '/ingresar'}>
              {isLogin ? 'Crear cuenta' : 'Ingresar'}
            </Link>
          </p>
          <div className="cut mt-6 pt-6">
            <p className="mb-3">¿Solo querés mirar? Entrá con ejemplos cargados.</p>
            <DemoButton className="btn btn-line w-full" />
          </div>
        </div>
      </main>
    </div>
  );
}
