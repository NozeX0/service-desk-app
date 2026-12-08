import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { categoriesApi, createTicketApi, prioritiesApi } from '../api/ticketsApi';
import { useAuth } from '../hooks/useAuth';
import { useNotify } from '../hooks/useNotify';

const schema = z.object({
  title: z.string().trim().min(3, 'Тема має містити мінімум 3 символи'),
  description: z.string().trim().min(5, 'Опис має містити мінімум 5 символів'),
  categoryId: z.string().min(1, 'Оберіть категорію'),
  priorityId: z.string().min(1, 'Оберіть пріоритет'),
  contactName: z.string().trim().min(2, 'Вкажіть контактне ім’я'),
  contactPhone: z.string().trim().min(5, 'Вкажіть телефон'),
  contactEmail: z.string().trim().email('Вкажіть коректний email')
});

type CreateForm = z.infer<typeof schema>;

export function CreateTicket() {
  const { user } = useAuth();
  const { pushNotice } = useNotify();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const cats = useQuery({ queryKey: ['categories'], queryFn: categoriesApi });
  const prios = useQuery({ queryKey: ['priorities'], queryFn: prioritiesApi });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<CreateForm>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: '',
      description: '',
      categoryId: 'network',
      priorityId: 'medium',
      contactName: user?.name ?? '',
      contactPhone: '+373 69 000 000',
      contactEmail: user?.email ?? ''
    }
  });

  const createMut = useMutation({
    mutationFn: createTicketApi,
    onSuccess: async (created) => {
      await qc.invalidateQueries({ queryKey: ['tickets'] });
      pushNotice('ok', `Заявку #${created.id} створено`);
      navigate(`/requests/${created.id}`);
    },
    onError: () => {
      pushNotice('err', 'Не вдалося створити заявку');
    }
  });

  const onSubmit = async (values: CreateForm) => {
    await createMut.mutateAsync(values);
  };

  return (
    <div className="card">
      <h1>Створення сервісної заявки</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="form" noValidate>
        <div className="form-group">
          <label htmlFor="title">Тема</label>
          <input id="title" {...register('title')} />
          {errors.title && <span className="field-error">{errors.title.message}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="description">Опис проблеми</label>
          <textarea id="description" rows={4} {...register('description')} />
          {errors.description && <span className="field-error">{errors.description.message}</span>}
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="categoryId">Категорія</label>
            <select id="categoryId" {...register('categoryId')}>
              {(cats.data ?? []).map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            {errors.categoryId && <span className="field-error">{errors.categoryId.message}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="priorityId">Пріоритет</label>
            <select id="priorityId" {...register('priorityId')}>
              {(prios.data ?? []).map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
            {errors.priorityId && <span className="field-error">{errors.priorityId.message}</span>}
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="contactName">Контактна особа</label>
            <input id="contactName" {...register('contactName')} />
            {errors.contactName && <span className="field-error">{errors.contactName.message}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="contactPhone">Телефон</label>
            <input id="contactPhone" {...register('contactPhone')} />
            {errors.contactPhone && <span className="field-error">{errors.contactPhone.message}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="contactEmail">Email</label>
            <input id="contactEmail" type="email" {...register('contactEmail')} />
            {errors.contactEmail && <span className="field-error">{errors.contactEmail.message}</span>}
          </div>
        </div>

        <button type="submit" className="btn btn-primary" disabled={isSubmitting || createMut.isPending}>
          {isSubmitting || createMut.isPending ? 'Збереження...' : 'Надіслати заявку'}
        </button>
      </form>
    </div>
  );
}