import { Outlet } from 'react-router-dom';

export function GuestShell() {
  return (
    <div className="public-shell">
      <main className="public-main">
        <Outlet />
      </main>
    </div>
  );
}
