import Constants from 'expo-constants';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';

export type PayPalCheckoutItem = {
  name: string;
  quantity: number;
  unitAmount: number;
  description?: string;
};

type CreatePayPalOrderResponse = {
  id: string;
  approveUrl: string;
};

type CapturePayPalOrderResponse = {
  id: string;
  status: string;
};

type StartPayPalCheckoutOptions = {
  total: number;
  currencyCode?: string;
  items: PayPalCheckoutItem[];
};

const DEFAULT_PAYPAL_API_BASE_URL = 'http://localhost:3001';

function getPayPalApiBaseUrl() {
  const configuredUrl = Constants.expoConfig?.extra?.paypalApiBaseUrl;

  if (typeof configuredUrl === 'string' && configuredUrl.trim().length > 0) {
    return configuredUrl.replace(/\/$/, '');
  }

  return DEFAULT_PAYPAL_API_BASE_URL;
}

async function postJson<TResponse>(path: string, body: unknown): Promise<TResponse> {
  const response = await fetch(`${getPayPalApiBaseUrl()}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message =
      typeof payload?.message === 'string'
        ? payload.message
        : 'No se pudo completar la solicitud con PayPal.';
    throw new Error(message);
  }

  return payload as TResponse;
}

export async function createPayPalOrder({
  total,
  currencyCode = 'USD',
  items,
}: StartPayPalCheckoutOptions) {
  const redirectUrl = Linking.createURL('paypal-result');

  return postJson<CreatePayPalOrderResponse>('/api/paypal/orders', {
    total,
    currencyCode,
    items,
    returnUrl: `${redirectUrl}?status=approved`,
    cancelUrl: `${redirectUrl}?status=cancelled`,
  });
}

export function capturePayPalOrder(orderId: string) {
  return postJson<CapturePayPalOrderResponse>(`/api/paypal/orders/${orderId}/capture`, {});
}

export async function startPayPalCheckout(options: StartPayPalCheckoutOptions) {
  const order = await createPayPalOrder(options);
  const redirectUrl = Linking.createURL('paypal-result');

  const result = await WebBrowser.openAuthSessionAsync(order.approveUrl, redirectUrl);

  if (result.type !== 'success') {
    throw new Error('El pago fue cancelado antes de aprobarse.');
  }

  const parsedUrl = Linking.parse(result.url);
  const status = parsedUrl.queryParams?.status;

  if (status === 'cancelled') {
    throw new Error('El pago fue cancelado.');
  }

  return capturePayPalOrder(order.id);
}
