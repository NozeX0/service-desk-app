import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import App from '../App';

function mountApp() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } }
  });
  return render(
    <QueryClientProvider client={client}>
      <App />
    </QueryClientProvider>
  );
}

describe('Service Desk Suite', () => {
  it('signs in user and shows user tickets', async () => {
    window.history.pushState({}, '', '/login');
    mountApp();

    const emailInput = screen.getByLabelText(/Email/i);
    expect(emailInput).toHaveFocus();

    fireEvent.change(emailInput, { target: { value: 'user@example.com' } });
    fireEvent.change(screen.getByLabelText(/Пароль/i), { target: { value: 'user123' } });
    fireEvent.click(screen.getByRole('button', { name: /Увійти/i }));

    await waitFor(() => {
      expect(screen.getByText(/Мої сервісні заявки/i)).toBeInTheDocument();
    });

    await waitFor(() => {
      expect(screen.getByText(/Не працює Wi-Fi у переговорній кімнаті/i)).toBeInTheDocument();
    });
  });

  it('signs in operator and opens ticket card', async () => {
    window.history.pushState({}, '', '/login');
    mountApp();

    fireEvent.change(screen.getByLabelText(/Email/i), { target: { value: 'operator@example.com' } });
    fireEvent.change(screen.getByLabelText(/Пароль/i), { target: { value: 'operator123' } });
    fireEvent.click(screen.getByRole('button', { name: /Увійти/i }));

    await waitFor(() => {
      expect(screen.getByText(/Усі сервісні заявки/i)).toBeInTheDocument();
    });

    await waitFor(() => {
      expect(screen.getByText(/Потрібен доступ до корпоративного VPN/i)).toBeInTheDocument();
    });

    const openLinks = screen.getAllByRole('link', { name: /Відкрити/i });
    fireEvent.click(openLinks[0]);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Змінити статус/i })).toBeInTheDocument();
    });
  });
});