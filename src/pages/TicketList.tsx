import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { allTicketsApi, myTicketsApi, statusesApi } from '../api/ticketsApi';
import { useAuth } from '../hooks/useAuth';

export function TicketList() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const [simulate, setSimulate] = useState<string>('');

  const status = params.get('status') ?? 'all';
  const isOperator = user?.role === 'operator';

  const statusesQuery = useQuery({
    queryKey: ['statuses'],
    queryFn: statusesApi
  });

  const listQuery = useQuery({
    queryKey: ['tickets', user?.role, status, simulate],
    queryFn: () =>
      isOperator ? allTicketsApi(status, simulate || undefined) : myTicketsApi(status)
  });

  const changeStatus = (val: string) => {
    const next = new URLSearchParams(params);
    if (!val || val === 'all') next.delete('status');
    else next.set('status', val);
    setParams(next);
  };

  return (
    <div className="card">
      <div className="page-header">
        <h1>{isOperator ? 'Усі сервісні заявки' : 'Мої сервісні заявки'}</h1>
        {!isOperator && (
          <Link to="/requests/new" className="btn btn-primary">
            Створити заявку
          </Link>
        )}
      </div>

      <div className="filters-row">
        <label htmlFor="statusFilter">Статус:</label>
        <select id="statusFilter" value={status} onChange={(e) => changeStatus(e.target.value)}>
          <option value="all">Усі статуси</option>
          {(statusesQuery.data ?? []).map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>

        {isOperator && (
          <>
            <label htmlFor="simError">Сценарій помилки:</label>
            <select id="simError" value={simulate} onChange={(e) => setSimulate(e.target.value)}>
              <option value="">Звичайна відповідь</option>
              <option value="500">Помилка сервера (500)</option>
              <option value="network">Мережева помилка (Network Error)</option>
            </select>
          </>
        )}
      </div>

      {listQuery.isLoading && <p className="muted">Завантаження заявок...</p>}

      {listQuery.isError && (
        <div className="alert-error">
          Не вдалося завантажити заявки: {(listQuery.error as Error)?.message || 'Помилка запиту'}
        </div>
      )}

      {!listQuery.isLoading && !listQuery.isError && listQuery.data?.length === 0 && (
        <p className="muted">Заявок за вибраним фільтром немає.</p>
      )}

      {!listQuery.isLoading && !listQuery.isError && listQuery.data && listQuery.data.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Тема</th>
                <th>Категорія</th>
                <th>Пріоритет</th>
                <th>Статус</th>
                <th>Контакти</th>
                <th>Дія</th>
              </tr>
            </thead>
            <tbody>
              {listQuery.data.map((t) => (
                <tr key={t.id}>
                  <td>#{t.id}</td>
                  <td>{t.title}</td>
                  <td>{t.categoryName}</td>
                  <td>{t.priorityName}</td>
                  <td>
                    <span className={`badge status-${t.statusId}`}>{t.statusName}</span>
                  </td>
                  <td>
                    <div>{t.contactName}</div>
                    <small className="muted">{t.contactEmail}</small>
                  </td>
                  <td>
                    <Link to={`/requests/${t.id}`} className="btn btn-secondary btn-sm">
                      Відкрити
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}