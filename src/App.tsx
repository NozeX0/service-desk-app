import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Guard } from './components/Guard';
import { GuestShell } from './components/GuestShell';
import { WorkspaceShell } from './components/WorkspaceShell';
import { AuthProvider } from './hooks/useAuth';
import { NotifyProvider } from './hooks/useNotify';
import { CreateTicket } from './pages/CreateTicket';
import { MissingPage } from './pages/MissingPage';
import { SignIn } from './pages/SignIn';
import { TicketCard } from './pages/TicketCard';
import { TicketList } from './pages/TicketList';

export function App() {
  return (
    <NotifyProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<GuestShell />}>
              <Route path="/login" element={<SignIn />} />
            </Route>

            <Route element={<Guard />}>
              <Route element={<WorkspaceShell />}>
                <Route path="/" element={<Navigate to="/requests" replace />} />
                <Route path="/requests" element={<TicketList />} />
                <Route path="/requests/:id" element={<TicketCard />} />
                <Route element={<Guard allowedRoles={['user']} />}>
                  <Route path="/requests/new" element={<CreateTicket />} />
                </Route>
              </Route>
            </Route>

            <Route path="/not-found" element={<MissingPage />} />
            <Route path="*" element={<Navigate to="/not-found" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </NotifyProvider>
  );
}

export default App;
