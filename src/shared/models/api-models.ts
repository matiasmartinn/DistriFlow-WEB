export type UserRole = 'Administrator' | 'SalesRep';
export type ResourceStatus = 'Active' | 'Inactive';
export type ProductStatus = 'Active' | 'Discontinued';
export type OrderStatus = 'Draft' | 'Confirmed' | 'Cancelled';
export type TaxCondition =
  | 'FinalConsumer'
  | 'Monotributo'
  | 'RegisteredResponsible'
  | 'Exempt';
export type PriceListStatus = 'Draft' | 'Active' | 'Inactive';
export type StockPolicy = 'RequireAvailableStock' | 'AllowNegativeStock';
export type PriceFallbackPolicy = 'UseLastValidPrice' | 'RejectOrder';
export type PriceOrigin = 'PriceList' | 'LastValidPrice';
export type StockMovementType =
  | 'Entry'
  | 'Exit'
  | 'AdjustmentIncrease'
  | 'AdjustmentDecrease'
  | 'OrderCancellationReversal';

export interface LoginResponseDto {
  accessToken: string;
  expiresAtUtc: string;
  userId: string;
  distributorId: string;
  role: UserRole;
}

export interface CurrentUserDto {
  userId: string;
  distributorId: string;
  distributorName: string;
  role: UserRole;
  email: string;
  name: string;
}

export interface PaginationRequest {
  page?: number;
  pageSize?: number;
}

export interface PagedResponseDto<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

export interface ProductDto {
  id: string;
  name: string;
  sku: string | null;
  saleUnit: string;
  basePrice: number;
  status: ProductStatus;
}

export interface ProductWithStockDto {
  id: string;
  name: string;
  sku: string | null;
  saleUnit: string;
  basePrice: number;
  status: ProductStatus;
  available: number;
  stockRowVersion: number;
}

export interface StockDto {
  productId: string;
  available: number;
  saleUnit: string;
  rowVersion: number;
}

export interface CustomerDto {
  id: string;
  name: string;
  email: string;
  phone: string;
  priceListId: string | null;
  zone: string | null;
  taxCondition: TaxCondition;
  status: ResourceStatus;
  deactivatedAtUtc: string | null;
  deactivatedByUserId: string | null;
  deactivationReason: string | null;
  street: string | null;
  cityId: number | null;
  zipCode: string | null;
}

export interface ProductPriceDto {
  productId: string;
  price: number;
}

export interface PriceListDto {
  id: string;
  seriesId: string;
  name: string;
  status: PriceListStatus;
  version: number;
  validFromUtc: string | null;
  validUntilUtc: string | null;
  activatedAtUtc: string | null;
  deactivatedAtUtc: string | null;
  createdByUserId: string;
  updatedByUserId: string | null;
  rowVersion: number;
  productPrices: ProductPriceDto[];
}

export interface OrderListItemDto {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  salesRepId: string;
  salesRepName: string;
  createdAtUtc: string;
  createdByUserId: string;
  origin: string;
  confirmedAtUtc: string | null;
  confirmedByUserId: string | null;
  cancelledAtUtc: string | null;
  cancelledByUserId: string | null;
  cancellationReason: string | null;
  rowVersion: number;
  status: OrderStatus;
  total: number;
  lineCount: number;
}

export interface OrderLineDto {
  productId: string;
  productDescription: string;
  amount: number;
  saleUnit: string;
  priceListId: string | null;
  priceListVersion: number | null;
  sourceUnitPrice: number;
  appliedUnitPrice: number;
  priceOrigin: PriceOrigin;
  subtotal: number;
}

export interface OrderDto {
  id: string;
  orderNumber: string;
  customerId: string;
  salesRepId: string;
  createdAtUtc: string;
  createdByUserId: string;
  origin: string;
  confirmedAtUtc: string | null;
  confirmedByUserId: string | null;
  cancelledAtUtc: string | null;
  cancelledByUserId: string | null;
  cancellationReason: string | null;
  rowVersion: number;
  status: OrderStatus;
  total: number;
  lines: OrderLineDto[];
}

export interface OrderDetailDto extends OrderDto {
  customerName: string;
  salesRepName: string;
}

export interface UserDto {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: ResourceStatus;
  createdByUserId: string | null;
  lastLoginAtUtc: string | null;
  deactivatedAtUtc: string | null;
  deactivatedByUserId: string | null;
  deactivationReason: string | null;
}

export interface DistributorConfigurationDto {
  distributorId: string;
  stockPolicy: StockPolicy;
  priceFallbackPolicy: PriceFallbackPolicy;
  orderNumberPrefix: string | null;
  nextOrderNumber: number;
  timeZone: string;
  createdAtUtc: string;
  updatedAtUtc: string | null;
}

export interface StockMovementDto {
  id: string;
  productId: string;
  type: StockMovementType;
  quantity: number;
  previousQuantity: number;
  resultingQuantity: number;
  saleUnit: string;
  referenceType: string;
  referenceId: string | null;
  reason: string | null;
  createdAtUtc: string;
  createdByUserId: string;
}

export interface RegisterDistributorResponseDto {
  distributor: {
    id: string;
    name: string;
    email: string;
    phone: string;
    status: string;
  };
  administrator: UserDto & { distributorId: string };
}
