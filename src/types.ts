export type UserRole = 'user' | 'operator';

export interface UserDto {
  id: number;
  email: string;
  name: string;
  role: UserRole;
}

export interface LoginResponseDto {
  accessToken: string;
  user: UserDto;
}

export interface CategoryDto { id: string; name: string; }
export interface PriorityDto { id: string; name: string; }
export interface RequestStatusDto { id: string; name: string; }

export interface CommentDto {
  id: number;
  requestId: number;
  authorName: string;
  text: string;
  createdAt: string;
}

export interface StatusHistoryDto {
  id: number;
  requestId: number;
  fromStatus: string | null;
  toStatus: string;
  changedBy: string;
  changedAt: string;
}

export interface ServiceRequestDto {
  id: number;
  title: string;
  description: string;
  categoryId: string;
  categoryName: string;
  priorityId: string;
  priorityName: string;
  statusId: string;
  statusName: string;
  contactName: string;
  contactPhone: string;
  contactEmail: string;
  createdByUserId: number;
  createdAt: string;
  comments: CommentDto[];
  history: StatusHistoryDto[];
}

export interface CreateRequestPayload {
  title: string;
  description: string;
  categoryId: string;
  priorityId: string;
  contactName: string;
  contactPhone: string;
  contactEmail: string;
}
