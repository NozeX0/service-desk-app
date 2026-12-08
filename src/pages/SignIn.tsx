import { useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { useAuth } from '../hooks/useAuth';
import { useNotify } from '../hooks/useNotify';

const schema = z.object({
  email: z.string().trim().email('Вкажіть коректний email'),
  password: z.string().min(1, 'Введіть пароль')
});

type SignInForm = z.infer<typeof schema>;

export function SignIn() {
  const { signIn } = useAuth();
  const { pushNotice } = useNotify();
  const navigate = useNavigate();
  const emailRef = useRef<HTMLInputElement | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting }
  } = useForm<SignInForm>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' }
  });

  useEffect(() => {
    emailRef.current?.focus();
  }, []);

  const emailReg = register('email');

  const onSubmit = async (values: SignInForm) => {
    try {
      const profile = await signIn(values.email, values.password);
      pushNotice('ok', `Вхід виконано: ${profile.name}`);
      navigate('/requests', { replace: true });
    } catch {
      setError('root', { message: 'Невірний email або пароль' });
      pushNotice('err', 'Помилка входу в систему');
    }
  };

  return (
    <div className="card auth-card">
      <h1>Вхід у систему</h1>
      <p className="muted">Тестові акаунти: user@example.com / user123 або operator@example.com / operator123</p>

      <form onSubmit={handleSubmit(onSubmit)} className="form" noValidate>
        <div className="form-group">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            {...emailReg}
            ref={(el) => {
              emailReg.ref(el);
              emailRef.current = el;
            }}
          />
          {errors.email && <span className="field-error">{errors.email.message}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="password">Пароль</label>
          <input id="password" type="password" {...register('password')} />
          {errors.password && <span className="field-error">{errors.password.message}</span>}
        </div>

        {errors.root && <div className="alert-error">{errors.root.message}</div>}

        <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
          {isSubmitting ? 'Вхід...' : 'Увійти'}
        </button>
      </form>
    </div>
  );
}