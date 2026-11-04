import { apiClient } from 'app/api';
import { idempotentRequest } from 'app/api/idempotency';
import type {
  OrderDetailDto,
  OrderDto,
  OrderListItemDto,
  OrderStatus,
  PaginationRequest,
  PagedResponseDto,
} from 'shared/models/api-models';

export interface OrderListFilters extends PaginationRequest {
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
  rowVersion: number;
}

export interface ChangeOrderLineQuantityRequestDto {
  amount: number;
  rowVersion: number;
}

export interface ConfirmOrderRequestDto {
  rowVersion: number;
}

export interface CancelOrderRequestDto {
  cancellationReason: string;
  rowVersion: number;
}

const asDateBoundary = (value: string | undefined, endOfDay = false) =>
  value
    ? new Date(`${value}T${endOfDay ? '23:59:59.999' : '00:00:00.000'}`).toISOString()
    : undefined;

export const ordersService = {
  getPaged: ({
    page = 1,
    pageSize = 20,
    status = '',
    customerId = '',
    salesRepId = '',
    dateFrom = '',
    dateTo = '',
  }: OrderListFilters = {}) =>
    apiClient
      .get<PagedResponseDto<OrderListItemDto>>('/Orders', {
        params: {
          page,
          pageSize,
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
    idempotentRequest('/Orders', request, (config) =>
      apiClient.post<OrderDto>('/Orders', request, config).then((response) => response.data),
    ),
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
  removeLine: (id: string, productId: string, rowVersion: number) =>
    apiClient
      .delete<OrderDto>(`/Orders/${id}/lines/${productId}`, {
        params: { rowVersion },
      })
      .then((response) => response.data),
  confirm: (id: string, request: ConfirmOrderRequestDto) =>
    idempotentRequest(`/Orders/${id}/confirm`, request, (config) =>
      apiClient.patch<OrderDto>(`/Orders/${id}/confirm`, request, config).then((response) => response.data),
    ),
  cancel: (id: string, request: CancelOrderRequestDto) =>
    idempotentRequest(`/Orders/${id}/cancel`, request, (config) =>
      apiClient.patch<OrderDto>(`/Orders/${id}/cancel`, request, config).then((response) => response.data),
    ),
};
