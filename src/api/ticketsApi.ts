import { http } from './http';
import {
  CategoryDto, CommentDto, CreateRequestPayload, LoginResponseDto,
  PriorityDto, RequestStatusDto, ServiceRequestDto, UserDto
} from '../types';

export async function signInApi(email: string, password: string): Promise<LoginResponseDto> {
  const { data } = await http.post<LoginResponseDto>('/auth/login', { email, password });
  return data;
}
export async function meApi(): Promise<UserDto> {
  const { data } = await http.get<UserDto>('/auth/me');
  return data;
}
export async function categoriesApi(): Promise<CategoryDto[]> {
  const { data } = await http.get<CategoryDto[]>('/categories');
  return data;
}
export async function prioritiesApi(): Promise<PriorityDto[]> {
  const { data } = await http.get<PriorityDto[]>('/priorities');
  return data;
}
export async function statusesApi(): Promise<RequestStatusDto[]> {
  const { data } = await http.get<RequestStatusDto[]>('/request-statuses');
  return data;
}
export async function myTicketsApi(status?: string): Promise<ServiceRequestDto[]> {
  const { data } = await http.get<ServiceRequestDto[]>('/requests/my', {
    params: status && status !== 'all' ? { status } : undefined
  });
  return data;
}
export async function allTicketsApi(status?: string, simulate?: string): Promise<ServiceRequestDto[]> {
  const params: Record<string, string> = {};
  if (status && status !== 'all') params.status = status;
  if (simulate) params.simulate = simulate;
  const { data } = await http.get<ServiceRequestDto[]>('/requests', { params });
  return data;
}
export async function ticketByIdApi(id: number): Promise<ServiceRequestDto> {
  const { data } = await http.get<ServiceRequestDto>(`/requests/${id}`);
  return data;
}
export async function createTicketApi(payload: CreateRequestPayload): Promise<ServiceRequestDto> {
  const { data } = await http.post<ServiceRequestDto>('/requests', payload);
  return data;
}
export async function patchTicketStatusApi(id: number, statusId: string): Promise<ServiceRequestDto> {
  const { data } = await http.patch<ServiceRequestDto>(`/requests/${id}/status`, { statusId });
  return data;
}
export async function postTicketCommentApi(id: number, text: string): Promise<CommentDto> {
  const { data } = await http.post<CommentDto>(`/requests/${id}/comments`, { text });
  return data;
}
