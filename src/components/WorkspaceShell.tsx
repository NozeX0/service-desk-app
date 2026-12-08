import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useNotify } from '../hooks/useNotify';

export function WorkspaceShell() {
  const { user, signOut } = useAuth();
  const { pushNotice } = useNotify();
  const navigate = useNavigate();

  const handleExit = () => {
    signOut();
    pushNotice('ok', 'Ви вийшли із системи');
    navigate('/login', { replace: true });
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-left">
          <span className="brand">Service Desk</span>
          <nav className="nav-links">
            <NavLink to="/requests" end className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
              {user?.role === 'operator' ? 'Усі заявки' : 'Мої заявки'}
            </NavLink>
            {user?.role === 'user' && (
              <NavLink to="/requests/new" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                Нова заявка
              </NavLink>
            )}
          </nav>
        </div>
        <div className="topbar-right">
          <span className="user-badge">
            {user?.name} ({user?.role})
          </span>
          <button type="button" className="btn btn-secondary" onClick={handleExit}>
            Вийти
          </button>
        </div>
      </header>
      <main className="container">
        <Outlet />
      </main>
    </div>
  );
}
