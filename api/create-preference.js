const https = require('https');

function flattenParams(obj, prefix) {
  const result = {};
  for (const key of Object.keys(obj)) {
    const fullKey = prefix ? prefix + '[' + key + ']' : key;
    const val = obj[key];
    if (Array.isArray(val)) {
      val.forEach((item, i) => {
        if (typeof item === 'object' && item !== null) {
          Object.assign(result, flattenParams(item, fullKey + '[' + i + ']'));
        } else {
          result[fullKey + '[' + i + ']'] = item;
        }
      });
    } else if (typeof val === 'object' && val !== null) {
      Object.assign(result, flattenParams(val, fullKey));
    } else {
      result[fullKey] = String(val);
    }
  }
  return result;
}

function stripeRequest(method, path, params, secretKey) {
  const flat = params ? flattenParams(params) : {};
  const encoded = Object.keys(flat).map(k => encodeURIComponent(k) + '=' + encodeURIComponent(flat[k])).join('&');
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'api.stripe.com',
      path: '/v1' + path,
      method,
      headers: {
        'Authorization': 'Bearer ' + secretKey,
        'Content-Type': 'application/x-www-form-urlencoded'
      }
    };
    if (encoded && method !== 'GET') {
      options.headers['Content-Length'] = Buffer.byteLength(encoded);
    }
    const req = https.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try { resolve({ status: res.statusCode, data: JSON.parse(body) }); }
        catch (e) { resolve({ status: res.statusCode, data: { raw: body } }); }
      });
    });
    req.on('error', reject);
    if (encoded && method !== 'GET') req.write(encoded);
    req.end();
  });
}

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) return res.status(500).json({ error: 'STRIPE_SECRET_KEY não configurado' });

  const { amount, method, recurring } = req.body;
  if (!amount || amount <= 0) return res.status(400).json({ error: 'Valor inválido' });

  const amountCents = Math.round(Number(amount) * 100);
  const siteUrl = req.headers.origin || 'https://projeto-patas-seguras.online';

  try {
    if (method === 'pix') {
      const piResp = await stripeRequest('POST', '/payment_intents', {
        amount: amountCents,
        currency: 'brl',
        automatic_payment_methods: { enabled: 'true', allow_redirects: 'never' },
        payment_method_data: { type: 'pix' },
        confirm: 'true'
      }, secretKey);

      const pi = piResp.data;

      if (pi.error) {
        return res.status(400).json({ error: pi.error.message || 'Erro ao criar pagamento Pix' });
      }

      const pixAction = pi.next_action && pi.next_action.pix_display_qr_code;
      if (pixAction) {
        return res.status(200).json({
          type: 'pix',
          qr_data: pixAction.data,
          qr_image: pixAction.image_url_png,
          expires_at: pixAction.expires_at,
          hosted_url: pixAction.hosted_instructions_url
        });
      }

      return res.status(400).json({ error: 'Erro ao gerar QR Code Pix' });
    }

    // Cartão: Stripe Checkout Session
    const isRecurring = recurring === true;
    const checkoutMode = isRecurring ? 'subscription' : 'payment';
    const priceData = {
      currency: 'brl',
      product_data: {
        name: isRecurring ? 'Apoio Mensal - Projeto Patas Seguras' : 'Doação - Projeto Patas Seguras',
        description: isRecurring
          ? 'Apoio mensal de R$ ' + Number(amount).toFixed(2) + '/mês'
          : 'Doação de R$ ' + Number(amount).toFixed(2)
      },
      unit_amount: amountCents
    };
    if (isRecurring) priceData.recurring = { interval: 'month' };

    const sessionResp = await stripeRequest('POST', '/checkout/sessions', {
      mode: checkoutMode,
      line_items: [{
        price_data: priceData,
        quantity: 1
      }],
      success_url: siteUrl + '?status=approved',
      cancel_url: siteUrl + '?status=rejected'
    }, secretKey);

    const session = sessionResp.data;

    if (session.error) {
      return res.status(400).json({ error: session.error.message || 'Erro ao criar checkout' });
    }

    if (session.url) {
      return res.status(200).json({ type: 'card', init_point: session.url });
    }

    return res.status(400).json({ error: 'Erro ao criar sessão de checkout' });
  } catch (e) {
    return res.status(500).json({ error: 'Erro de conexão: ' + e.message });
  }
};
