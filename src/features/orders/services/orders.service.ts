import { apiClient } from 'app/api';
import type {
  OrderDetailDto,
  OrderDto,
  OrderListItemDto,
  OrderStatus,
  PagedResponseDto,
} from 'shared/models/api-models';

export interface OrderListFilters {
  status?: '' | OrderStatus;
  customerId?: string;
  salesRepId?: string;
  dateFrom?: string;
  dateTo?: string;
}

export interface StartOrderRequestDto {
  customerId: string;
}

export interface OrderLineRequestDto {
  productId: string;
  amount: number;
}

export interface ChangeOrderLineQuantityRequestDto {
  amount: number;
}

const asDateBoundary = (value: string | undefined, endOfDay = false) =>
  value
    ? new Date(`${value}T${endOfDay ? '23:59:59.999' : '00:00:00.000'}`).toISOString()
    : undefined;

export const ordersService = {
  getPaged: ({
    status = '',
    customerId = '',
    salesRepId = '',
    dateFrom = '',
    dateTo = '',
  }: OrderListFilters = {}) =>
    apiClient
      .get<PagedResponseDto<OrderListItemDto>>('/Orders', {
        params: {
          page: 1,
          pageSize: 100,
          status: status || undefined,
          customerId: customerId || undefined,
          salesRepId: salesRepId || undefined,
          dateFrom: asDateBoundary(dateFrom),
          dateTo: asDateBoundary(dateTo, true),
        },
      })
      .then((response) => response.data),
  getById: (id: string) =>
    apiClient.get<OrderDetailDto>(`/Orders/${id}`).then((response) => response.data),
  start: (request: StartOrderRequestDto) =>
    apiClient.post<OrderDto>('/Orders', request).then((response) => response.data),
  addLine: (id: string, request: OrderLineRequestDto) =>
    apiClient.post<OrderDto>(`/Orders/${id}/lines`, request).then((response) => response.data),
  changeLineQuantity: (
    id: string,
    productId: string,
    request: ChangeOrderLineQuantityRequestDto,
  ) =>
    apiClient
      .put<OrderDto>(`/Orders/${id}/lines/${productId}`, request)
      .then((response) => response.data),
  removeLine: (id: string, productId: string) =>
    apiClient
      .delete<OrderDto>(`/Orders/${id}/lines/${productId}`)
      .then((response) => response.data),
  confirm: (id: string) =>
    apiClient.patch<OrderDto>(`/Orders/${id}/confirm`).then((response) => response.data),
  cancel: (id: string) =>
    apiClient.patch<OrderDto>(`/Orders/${id}/cancel`).then((response) => response.data),
};
