import { Link } from 'react-router-dom';

export function MissingPage() {
  return (
    <div className="card auth-card">
      <h1>404 — Сторінку не знайдено</h1>
      <p className="muted">Запитаний маршрут не існує.</p>
      <Link to="/requests" className="btn btn-primary">Повернутися до заявок</Link>
    </div>
  );
}
