const crypto = require('node:crypto');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');

function loadEnvFile() {
  const envPath = path.join(__dirname, '..', '.env');

  if (!fs.existsSync(envPath)) {
    return;
  }

  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);

  for (const line of lines) {
    const trimmedLine = line.trim();

    if (!trimmedLine || trimmedLine.startsWith('#')) {
      continue;
    }

    const separatorIndex = trimmedLine.indexOf('=');

    if (separatorIndex === -1) {
      continue;
    }

    const key = trimmedLine.slice(0, separatorIndex).trim();
    const value = trimmedLine.slice(separatorIndex + 1).trim();

    if (key && process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

loadEnvFile();

const PORT = Number(process.env.PAYPAL_SERVER_PORT || 3001);
const PAYPAL_ENV = process.env.PAYPAL_ENV === 'live' ? 'live' : 'sandbox';
const PAYPAL_BASE_URL =
  PAYPAL_ENV === 'live' ? 'https://api-m.paypal.com' : 'https://api-m.sandbox.paypal.com';

function sendJson(res, statusCode, body) {
  res.writeHead(statusCode, {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Content-Type': 'application/json',
  });
  res.end(JSON.stringify(body));
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let rawBody = '';

    req.on('data', (chunk) => {
      rawBody += chunk;
    });

    req.on('end', () => {
      if (!rawBody) {
        resolve({});
        return;
      }

      try {
        resolve(JSON.parse(rawBody));
      } catch (error) {
        reject(new Error('El cuerpo de la solicitud no es JSON valido.'));
      }
    });
  });
}

function assertPayPalCredentials() {
  if (!process.env.PAYPAL_CLIENT_ID || !process.env.PAYPAL_CLIENT_SECRET) {
    throw new Error('Configura PAYPAL_CLIENT_ID y PAYPAL_CLIENT_SECRET antes de iniciar el servidor.');
  }
}

async function getAccessToken() {
  assertPayPalCredentials();

  const credentials = Buffer.from(
    `${process.env.PAYPAL_CLIENT_ID}:${process.env.PAYPAL_CLIENT_SECRET}`
  ).toString('base64');

  const response = await fetch(`${PAYPAL_BASE_URL}/v1/oauth2/token`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${credentials}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
  });

  const payload = await response.json();

  if (!response.ok) {
    throw new Error(payload?.error_description || 'PayPal no entrego un token de acceso.');
  }

  return payload.access_token;
}

async function requestPayPal(path, options = {}) {
  const accessToken = await getAccessToken();
  const response = await fetch(`${PAYPAL_BASE_URL}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message =
      payload?.message ||
      payload?.details?.[0]?.description ||
      'PayPal no pudo completar la operacion.';
    throw new Error(message);
  }

  return payload;
}

function toMoney(value) {
  const amount = Number(value);

  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error('El monto del pedido debe ser mayor que cero.');
  }

  return amount.toFixed(2);
}

function normalizeItems(items, currencyCode) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error('El pedido debe incluir al menos un producto.');
  }

  return items.map((item) => ({
    name: String(item.name || 'Producto JadeWok').slice(0, 127),
    quantity: String(Math.max(1, Number(item.quantity) || 1)),
    description: item.description ? String(item.description).slice(0, 127) : undefined,
    unit_amount: {
      currency_code: currencyCode,
      value: toMoney(item.unitAmount),
    },
  }));
}

function calculateItemsTotal(items) {
  const total = items.reduce((sum, item) => {
    return sum + Number(item.unit_amount.value) * Number(item.quantity);
  }, 0);

  return total.toFixed(2);
}

async function createOrder(req, res) {
  const body = await readJson(req);
  const currencyCode = String(body.currencyCode || 'USD').toUpperCase();
  const total = toMoney(body.total);
  const paypalItems = normalizeItems(body.items, currencyCode);
  const itemsTotal = calculateItemsTotal(paypalItems);

  if (itemsTotal !== total) {
    throw new Error('El total del pedido no coincide con el detalle de productos.');
  }

  if (!body.returnUrl || !body.cancelUrl) {
    throw new Error('Faltan las URL de retorno para PayPal.');
  }

  const order = await requestPayPal('/v2/checkout/orders', {
    method: 'POST',
    headers: {
      'PayPal-Request-Id': crypto.randomUUID(),
    },
    body: JSON.stringify({
      intent: 'CAPTURE',
      purchase_units: [
        {
          description: 'Pedido JadeWok',
          amount: {
            currency_code: currencyCode,
            value: total,
            breakdown: {
              item_total: {
                currency_code: currencyCode,
                value: total,
              },
            },
          },
          items: paypalItems,
        },
      ],
      payment_source: {
        paypal: {
          experience_context: {
            brand_name: 'JadeWok',
            shipping_preference: 'NO_SHIPPING',
            user_action: 'PAY_NOW',
            return_url: String(body.returnUrl),
            cancel_url: String(body.cancelUrl),
          },
        },
      },
    }),
  });

  const approveUrl = order.links?.find(
    (link) => link.rel === 'approve' || link.rel === 'payer-action'
  )?.href;

  if (!approveUrl) {
    throw new Error('PayPal no devolvio una URL para aprobar el pago.');
  }

  sendJson(res, 201, { id: order.id, approveUrl });
}

async function captureOrder(req, res, orderId) {
  const capture = await requestPayPal(`/v2/checkout/orders/${encodeURIComponent(orderId)}/capture`, {
    method: 'POST',
    headers: {
      'PayPal-Request-Id': crypto.randomUUID(),
    },
  });

  sendJson(res, 200, {
    id: capture.id,
    status: capture.status,
    payer: capture.payer,
    purchaseUnits: capture.purchase_units,
  });
}

const server = http.createServer(async (req, res) => {
  try {
    if (req.method === 'OPTIONS') {
      sendJson(res, 204, {});
      return;
    }

    if (req.method === 'POST' && req.url === '/api/paypal/orders') {
      await createOrder(req, res);
      return;
    }

    const captureMatch = req.url?.match(/^\/api\/paypal\/orders\/([^/]+)\/capture$/);

    if (req.method === 'POST' && captureMatch) {
      await captureOrder(req, res, captureMatch[1]);
      return;
    }

    sendJson(res, 404, { message: 'Ruta no encontrada.' });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Error inesperado.';
    sendJson(res, 500, { message });
  }
});

server.listen(PORT, () => {
  console.log(`PayPal server listo en http://localhost:${PORT} (${PAYPAL_ENV})`);
});
