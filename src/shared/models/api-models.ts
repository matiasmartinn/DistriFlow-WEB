export type UserRole = 'Administrator' | 'SalesRep';
export type OrderStatus = 'Draft' | 'Confirmed' | 'Cancelled';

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
  status: 'Active' | 'Discontinued';
}

export interface ProductWithStockDto {
  id: string;
  name: string;
  sku: string | null;
  saleUnit: string;
  basePrice: number;
  status: 'Active' | 'Discontinued';
  available: number;
}

export interface StockDto {
  productId: string;
  available: number;
  saleUnit: string;
}

export interface CustomerDto {
  id: string;
  name: string;
  email: string;
  phone: string;
  priceListId: string | null;
  status: 'Active' | 'Inactive';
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
  name: string;
  productPrices: ProductPriceDto[];
}

export interface OrderListItemDto {
  id: string;
  customerId: string;
  customerName: string;
  salesRepId: string;
  salesRepName: string;
  startedAtUtc: string;
  status: OrderStatus;
  total: number;
  lineCount: number;
}

export interface OrderLineDto {
  productId: string;
  productDescription: string;
  amount: number;
  saleUnit: string;
  unitPrice: number;
  subtotal: number;
}

export interface OrderDto {
  id: string;
  customerId: string;
  salesRepId: string;
  startedAtUtc: string;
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
  status: 'Active' | 'Inactive';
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
