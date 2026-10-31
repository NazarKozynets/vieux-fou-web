import type { components } from './generated/schema';

type Schemas = components['schemas'];
export type Product = Schemas['ProductResponseDto'];
export type Category = Product['category'];
export type Size = Schemas['CartItemRequestDto']['size'];
export type CartItem = Schemas['CartItemRequestDto'];
export type Customer = Schemas['CustomerRequestDto'];
export type CreateOrder = Schemas['CreateOrderRequestDto'];
export type OrderLine = Schemas['OrderLineResponseDto'];
export type OrderReceipt = Schemas['OrderReceiptResponseDto'];
export type NewsletterResult = Schemas['NewsletterResponseDto'];
export type StoreConfig = Schemas['StoreConfigResponseDto'];
