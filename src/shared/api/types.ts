import type { components } from './generated/schema';

type Schemas = components['schemas'];
export type Size = Schemas['CartItemRequestDto']['size'];
export type Product = Schemas['ProductResponseDto'] & {
  modelId?: string;
  modelName?: string;
  measurements?: { size: Size; widthCm: number; lengthCm: number }[];
  availability?: { size: Size; available: boolean }[];
};
export type Category = Product['category'];
export type CartItem = Schemas['CartItemRequestDto'];
export type Customer = Schemas['CustomerRequestDto'];
export type CreateOrder = Schemas['CreateOrderRequestDto'];
export type OrderLine = Schemas['OrderLineResponseDto'];
export type OrderReceipt = Schemas['OrderReceiptResponseDto'];
export type NewsletterResult = Schemas['NewsletterResponseDto'];
export type StoreConfig = Schemas['StoreConfigResponseDto'];
