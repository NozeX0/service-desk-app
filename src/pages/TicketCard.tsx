import { FormEvent, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { patchTicketStatusApi, postTicketCommentApi, statusesApi, ticketByIdApi } from '../api/ticketsApi';
import { useAuth } from '../hooks/useAuth';
import { useNotify } from '../hooks/useNotify';

export function TicketCard() {
  const { id } = useParams();
  const ticketId = Number(id);
  const { user } = useAuth();
  const { pushNotice } = useNotify();
  const qc = useQueryClient();

  const isOperator = user?.role === 'operator';

  const ticketQuery = useQuery({
    queryKey: ['ticket', ticketId],
    queryFn: () => ticketByIdApi(ticketId),
    enabled: Number.isFinite(ticketId) && ticketId > 0
  });

  const statusesQuery = useQuery({
    queryKey: ['statuses'],
    queryFn: statusesApi
  });

  const [nextStatus, setNextStatus] = useState<string>('');
  const [comment, setComment] = useState<string>('');

  useEffect(() => {
    if (ticketQuery.data?.statusId) {
      setNextStatus(ticketQuery.data.statusId);
    }
  }, [ticketQuery.data?.statusId]);

  const statusMut = useMutation({
    mutationFn: (st: string) => patchTicketStatusApi(ticketId, st),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['ticket', ticketId] });
      await qc.invalidateQueries({ queryKey: ['tickets'] });
      pushNotice('ok', 'Статус заявки оновлено');
    },
    onError: () => {
      pushNotice('err', 'Не вдалося змінити статус заявки');
    }
  });

  const commentMut = useMutation({
    mutationFn: (txt: string) => postTicketCommentApi(ticketId, txt),
    onSuccess: async () => {
      setComment('');
      await qc.invalidateQueries({ queryKey: ['ticket', ticketId] });
      await qc.invalidateQueries({ queryKey: ['tickets'] });
      pushNotice('ok', 'Коментар додано');
    },
    onError: () => {
      pushNotice('err', 'Не вдалося додати коментар');
    }
  });

  const onCommentSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) {
      pushNotice('err', 'Введіть текст коментаря');
      return;
    }
    commentMut.mutate(comment.trim());
  };

  if (ticketQuery.isLoading) {
    return <div className="card">Завантаження картки заявки...</div>;
  }

  if (ticketQuery.isError || !ticketQuery.data) {
    return (
      <div className="card">
        <div className="alert-error">Заявку не знайдено або сталася помилка завантаження.</div>
        <Link to="/requests" className="btn btn-secondary">Назад до списку</Link>
      </div>
    );
  }

  const ticket = ticketQuery.data;

  return (
    <div className="stack">
      <div className="card">
        <div className="page-header">
          <h1>Заявка #{ticket.id}: {ticket.title}</h1>
          <Link to="/requests" className="btn btn-secondary">До списку</Link>
        </div>

        <p>{ticket.description}</p>

        <div className="meta-grid">
          <div>
            <strong>Статус:</strong>{' '}
            <span className={`badge status-${ticket.statusId}`}>{ticket.statusName}</span>
          </div>
          <div><strong>Пріоритет:</strong> {ticket.priorityName}</div>
          <div><strong>Категорія:</strong> {ticket.categoryName}</div>
          <div><strong>Контакт:</strong> {ticket.contactName} ({ticket.contactPhone}, {ticket.contactEmail})</div>
        </div>

        {isOperator && (
          <div className="operator-panel">
            <h3>Керування статусом</h3>
            <div className="filters-row">
              <select value={nextStatus} onChange={(e) => setNextStatus(e.target.value)}>
                {(statusesQuery.data ?? []).map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
              <button
                type="button"
                className="btn btn-primary"
                disabled={statusMut.isPending || !nextStatus}
                onClick={() => statusMut.mutate(nextStatus)}
              >
                {statusMut.isPending ? 'Збереження...' : 'Змінити статус'}
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="card">
        <h2>Коментарі операторів</h2>
        {ticket.comments.length === 0 ? (
          <p className="muted">Коментарів поки немає.</p>
        ) : (
          <ul className="list">
            {ticket.comments.map((c) => (
              <li key={c.id} className="list-item">
                <div><strong>{c.authorName}</strong> <small className="muted">{new Date(c.createdAt).toLocaleString()}</small></div>
                <div>{c.text}</div>
              </li>
            ))}
          </ul>
        )}

        {isOperator && (
          <form onSubmit={onCommentSubmit} className="form top-gap">
            <label htmlFor="commentText">Новий коментар</label>
            <textarea
              id="commentText"
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Напишіть коментар щодо обробки заявки..."
            />
            <button type="submit" className="btn btn-primary" disabled={commentMut.isPending}>
              {commentMut.isPending ? 'Додавання...' : 'Додати коментар'}
            </button>
          </form>
        )}
      </div>

      <div className="card">
        <h2>Історія зміни статусів</h2>
        <ul className="list">
          {ticket.history.map((h) => (
            <li key={h.id} className="list-item">
              <div>
                <strong>
                  {h.fromStatus ? `${h.fromStatus} -> ${h.toStatus}` : `Створено зі статусом: ${h.toStatus}`}
                </strong>
              </div>
              <small className="muted">
                {h.changedBy} · {new Date(h.changedAt).toLocaleString()}
              </small>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}