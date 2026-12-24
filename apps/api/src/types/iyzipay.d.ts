/**
 * Type declarations for the iyzipay package.
 * iyzipay has no official @types package — this provides basic type safety.
 */

declare module 'iyzipay' {
  interface IyzipayOptions {
    apiKey: string;
    secretKey: string;
    uri: string;
  }

  interface IyzipayResult {
    status: 'success' | 'failure';
    errorCode?: string;
    errorMessage?: string;
    errorGroup?: string;
    locale?: string;
    systemTime?: number;
    conversationId?: string;
    [key: string]: unknown;
  }

  type IyzipayCallback<T> = (err: unknown, result: T) => void;

  interface IyzipayResource<TCreate = IyzipayResult, TRetrieve = IyzipayResult> {
    create(params: unknown, callback: IyzipayCallback<TCreate>): void;
    retrieve(params: unknown, callback: IyzipayCallback<TRetrieve>): void;
  }

  interface IyzipayCancel extends IyzipayResource {}

  class Iyzipay {
    static LOCALE: { TR: 'tr'; EN: 'en' };
    static CURRENCY: { TRY: 'TRY'; EUR: 'EUR'; USD: 'USD' };
    static PAYMENT_GROUP: { PRODUCT: 'PRODUCT'; LISTING: 'LISTING'; SUBSCRIPTION: 'SUBSCRIPTION' };
    static BASKET_ITEM_TYPE: { PHYSICAL: 'PHYSICAL'; VIRTUAL: 'VIRTUAL' };

    constructor(options: IyzipayOptions);

    checkoutFormInitialize: IyzipayResource;
    checkoutForm: IyzipayResource;
    cancel: IyzipayCancel;
  }

  export = Iyzipay;
}
