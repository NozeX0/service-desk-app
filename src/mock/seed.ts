import { CategoryDto, PriorityDto, RequestStatusDto, ServiceRequestDto, UserDto } from '../types';

export interface DemoUser extends UserDto { password: string; token: string; }

export const DEMO_USERS: DemoUser[] = [
  { id: 1, email: 'user@example.com', password: 'user123', name: 'Олексій Користувач', role: 'user', token: 'mock-token-user-123' },
  { id: 2, email: 'operator@example.com', password: 'operator123', name: 'Марія Оператор', role: 'operator', token: 'mock-token-operator-456' }
];

export const CATEGORIES: CategoryDto[] = [
  { id: 'network', name: 'Мережа та інтернет' },
  { id: 'hardware', name: 'Обладнання та ПК' },
  { id: 'software', name: 'Програмне забезпечення' }
];

export const PRIORITIES: PriorityDto[] = [
  { id: 'low', name: 'Низький' },
  { id: 'medium', name: 'Середній' },
  { id: 'high', name: 'Високий' }
];

export const STATUSES: RequestStatusDto[] = [
  { id: 'new', name: 'Нова' },
  { id: 'in_progress', name: 'В роботі' },
  { id: 'waiting', name: 'Очікує клієнта' },
  { id: 'resolved', name: 'Вирішена' }
];

export interface SeedDb {
  requests: ServiceRequestDto[];
  nextRequestId: number;
  nextCommentId: number;
  nextHistoryId: number;
}

export function buildSeedDb(): SeedDb {
  return {
    requests: [
      {
        id: 1, title: 'Не працює Wi-Fi у переговорній кімнаті',
        description: 'Ноутбуки підключаються, але відсутній доступ до інтернету.',
        categoryId: 'network', categoryName: 'Мережа та інтернет',
        priorityId: 'high', priorityName: 'Високий',
        statusId: 'in_progress', statusName: 'В роботі',
        contactName: 'Олексій Користувач', contactPhone: '+373 69 111 222', contactEmail: 'user@example.com',
        createdByUserId: 1, createdAt: '2026-12-01T09:00:00Z',
        comments: [{ id: 1, requestId: 1, authorName: 'Марія Оператор', text: 'Перевірили порт комутатора.', createdAt: '2026-12-01T10:15:00Z' }],
        history: [
          { id: 1, requestId: 1, fromStatus: null, toStatus: 'Нова', changedBy: 'Система', changedAt: '2026-12-01T09:00:00Z' },
          { id: 2, requestId: 1, fromStatus: 'Нова', toStatus: 'В роботі', changedBy: 'Марія Оператор', changedAt: '2026-12-01T09:45:00Z' }
        ]
      },
      {
        id: 2, title: 'Помилка подачі паперу на принтері HP',
        description: 'Пристрій видає застрягання на другому аркуші.',
        categoryId: 'hardware', categoryName: 'Обладнання та ПК',
        priorityId: 'medium', priorityName: 'Середній',
        statusId: 'waiting', statusName: 'Очікує клієнта',
        contactName: 'Олексій Користувач', contactPhone: '+373 69 111 222', contactEmail: 'user@example.com',
        createdByUserId: 1, createdAt: '2026-12-02T11:30:00Z',
        comments: [{ id: 2, requestId: 2, authorName: 'Марія Оператор', text: 'Замовили деталь.', createdAt: '2026-12-02T14:20:00Z' }],
        history: [{ id: 3, requestId: 2, fromStatus: null, toStatus: 'Нова', changedBy: 'Система', changedAt: '2026-12-02T11:30:00Z' }]
      },
      {
        id: 3, title: 'Потрібен доступ до корпоративного VPN',
        description: 'Налаштувати підключення для віддаленої роботи.',
        categoryId: 'software', categoryName: 'Програмне забезпечення',
        priorityId: 'low', priorityName: 'Низький',
        statusId: 'new', statusName: 'Нова',
        contactName: 'Іван Петренко', contactPhone: '+373 69 333 444', contactEmail: 'ivan@example.com',
        createdByUserId: 1, createdAt: '2026-12-03T08:10:00Z',
        comments: [],
        history: [{ id: 4, requestId: 3, fromStatus: null, toStatus: 'Нова', changedBy: 'Система', changedAt: '2026-12-03T08:10:00Z' }]
      },
      {
        id: 4, title: 'Заміна батареї в сканері штрих-кодів',
        description: 'Сканер швидко розряджається під час зміни.',
        categoryId: 'hardware', categoryName: 'Обладнання та ПК',
        priorityId: 'high', priorityName: 'Високий',
        statusId: 'resolved', statusName: 'Вирішена',
        contactName: 'Олена Сидоренко', contactPhone: '+373 69 555 666', contactEmail: 'olena@example.com',
        createdByUserId: 1, createdAt: '2026-12-04T15:00:00Z',
        comments: [],
        history: [
          { id: 5, requestId: 4, fromStatus: null, toStatus: 'Нова', changedBy: 'Система', changedAt: '2026-12-04T15:00:00Z' },
          { id: 6, requestId: 4, fromStatus: 'Нова', toStatus: 'Вирішена', changedBy: 'Марія Оператор', changedAt: '2026-12-04T16:40:00Z' }
        ]
      },
      {
        id: 5, title: 'Оновлення облікового запису бухгалтерії',
        description: 'Додати права на формування звітів за квартал.',
        categoryId: 'software', categoryName: 'Програмне забезпечення',
        priorityId: 'medium', priorityName: 'Середній',
        statusId: 'new', statusName: 'Нова',
        contactName: 'Олексій Користувач', contactPhone: '+373 69 111 222', contactEmail: 'user@example.com',
        createdByUserId: 1, createdAt: '2026-12-05T12:05:00Z',
        comments: [],
        history: [{ id: 7, requestId: 5, fromStatus: null, toStatus: 'Нова', changedBy: 'Система', changedAt: '2026-12-05T12:05:00Z' }]
      }
    ],
    nextRequestId: 6,
    nextCommentId: 3,
    nextHistoryId: 8
  };
}
