import { delay, http, HttpResponse } from 'msw';
import { buildSeedDb, CATEGORIES, DEMO_USERS, DemoUser, PRIORITIES, STATUSES } from './seed';
import { CreateRequestPayload, ServiceRequestDto } from '../types';

let db = buildSeedDb();
export function resetSeedDb(): void { db = buildSeedDb(); }

function checkToken(request: Request): DemoUser | null {
  const header = request.headers.get('authorization');
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.replace('Bearer ', '').trim();
  return DEMO_USERS.find((u) => u.token === token) ?? null;
}

const err401 = () => HttpResponse.json({ message: 'Неавторизований доступ' }, { status: 401 });

export const handlers = [
  http.post('/api/auth/login', async ({ request }) => {
    const body = (await request.json()) as { email?: string; password?: string };
    const email = (body.email ?? '').trim().toLowerCase();
    const found = DEMO_USERS.find((u) => u.email.toLowerCase() === email && u.password === (body.password ?? ''));
    if (!found) return HttpResponse.json({ message: 'Невірний email або пароль' }, { status: 401 });
    return HttpResponse.json({ accessToken: found.token, user: { id: found.id, email: found.email, name: found.name, role: found.role } });
  }),
  http.get('/api/auth/me', ({ request }) => {
    const u = checkToken(request);
    if (!u) return err401();
    return HttpResponse.json({ id: u.id, email: u.email, name: u.name, role: u.role });
  }),
  http.get('/api/categories', () => HttpResponse.json(CATEGORIES)),
  http.get('/api/priorities', () => HttpResponse.json(PRIORITIES)),
  http.get('/api/request-statuses', () => HttpResponse.json(STATUSES)),
  http.get('/api/requests/my', async ({ request }) => {
    const u = checkToken(request);
    if (!u) return err401();
    await delay(200);
    const status = new URL(request.url).searchParams.get('status');
    let list = db.requests.filter((r) => r.createdByUserId === u.id || r.contactEmail === u.email);
    if (status && status !== 'all') list = list.filter((r) => r.statusId === status);
    return HttpResponse.json(list);
  }),
  http.get('/api/requests', async ({ request }) => {
    const u = checkToken(request);
    if (!u) return err401();
    const url = new URL(request.url);
    const simulate = url.searchParams.get('simulate');
    if (simulate === 'network') return HttpResponse.error();
    await delay(850);
    if (simulate === '500') return HttpResponse.json({ message: 'Помилка сервера (500)' }, { status: 500 });
    const status = url.searchParams.get('status');
    let list = [...db.requests];
    if (status && status !== 'all') list = list.filter((r) => r.statusId === status);
    return HttpResponse.json(list);
  }),
  http.get('/api/requests/:id', ({ request, params }) => {
    const u = checkToken(request);
    if (!u) return err401();
    const item = db.requests.find((r) => r.id === Number(params.id));
    if (!item) return HttpResponse.json({ message: 'Не знайдено' }, { status: 404 });
    return HttpResponse.json(item);
  }),
  http.post('/api/requests', async ({ request }) => {
    const u = checkToken(request);
    if (!u) return err401();
    const body = (await request.json()) as CreateRequestPayload;
    const cat = CATEGORIES.find((c) => c.id === body.categoryId);
    const prio = PRIORITIES.find((p) => p.id === body.priorityId);
    const st = STATUSES[0];
    if (!cat || !prio) return HttpResponse.json({ message: 'Некоректні дані' }, { status: 400 });
    const id = db.nextRequestId++;
    const created: ServiceRequestDto = {
      id, title: body.title.trim(), description: body.description.trim(),
      categoryId: cat.id, categoryName: cat.name, priorityId: prio.id, priorityName: prio.name,
      statusId: st.id, statusName: st.name, contactName: body.contactName.trim(),
      contactPhone: body.contactPhone.trim(), contactEmail: body.contactEmail.trim(),
      createdByUserId: u.id, createdAt: new Date().toISOString(), comments: [],
      history: [{ id: db.nextHistoryId++, requestId: id, fromStatus: null, toStatus: st.name, changedBy: u.name, changedAt: new Date().toISOString() }]
    };
    db.requests = [created, ...db.requests];
    return HttpResponse.json(created, { status: 201 });
  }),
  http.patch('/api/requests/:id/status', async ({ request, params }) => {
    const u = checkToken(request);
    if (!u) return err401();
    const id = Number(params.id);
    const cur = db.requests.find((r) => r.id === id);
    if (!cur) return HttpResponse.json({ message: 'Не знайдено' }, { status: 404 });
    const body = (await request.json()) as { statusId?: string };
    const nextSt = STATUSES.find((s) => s.id === body.statusId);
    if (!nextSt) return HttpResponse.json({ message: 'Невідомий статус' }, { status: 400 });
    const updated: ServiceRequestDto = {
      ...cur, statusId: nextSt.id, statusName: nextSt.name,
      history: [...cur.history, { id: db.nextHistoryId++, requestId: id, fromStatus: cur.statusName, toStatus: nextSt.name, changedBy: u.name, changedAt: new Date().toISOString() }]
    };
    db.requests = db.requests.map((r) => (r.id === id ? updated : r));
    return HttpResponse.json(updated);
  }),
  http.post('/api/requests/:id/comments', async ({ request, params }) => {
    const u = checkToken(request);
    if (!u) return err401();
    const id = Number(params.id);
    const cur = db.requests.find((r) => r.id === id);
    if (!cur) return HttpResponse.json({ message: 'Не знайдено' }, { status: 404 });
    const body = (await request.json()) as { text?: string };
    const text = (body.text ?? '').trim();
    if (!text) return HttpResponse.json({ message: 'Порожній коментар' }, { status: 400 });
    const comment = { id: db.nextCommentId++, requestId: id, authorName: u.name, text, createdAt: new Date().toISOString() };
    const updated: ServiceRequestDto = { ...cur, comments: [...cur.comments, comment] };
    db.requests = db.requests.map((r) => (r.id === id ? updated : r));
    return HttpResponse.json(comment, { status: 201 });
  }),
  http.get('/api/requests/:id/history', ({ request, params }) => {
    const u = checkToken(request);
    if (!u) return err401();
    const item = db.requests.find((r) => r.id === Number(params.id));
    if (!item) return HttpResponse.json({ message: 'Не знайдено' }, { status: 404 });
    return HttpResponse.json(item.history);
  })
];
