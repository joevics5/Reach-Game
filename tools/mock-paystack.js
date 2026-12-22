// Tiny stand-in for the Paystack API. node tools/mock-paystack.js [port]
const http = require('http');
const port = +process.argv[2] || 4020, txs = {};
const send = (res, code, o) => { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(o)); };
http.createServer((req, res) => {
  let b = ''; req.on('data', (c) => (b += c)); req.on('end', () => {
    const body = b ? JSON.parse(b) : {}, p = req.url.split('?')[0];
    if (!(req.headers.authorization || '').startsWith('Bearer sk_test')) return send(res, 401, { status: false });
    if (p === '/transaction/initialize') { const ref = 'ref_' + Math.random().toString(36).slice(2, 10); txs[ref] = body; return send(res, 200, { status: true, data: { authorization_url: 'https://checkout.paystack.test/' + ref, reference: ref } }); }
    if (p.startsWith('/transaction/verify/')) { const ref = p.split('/').pop(), t = txs[ref]; if (!t) return send(res, 404, { status: false }); return send(res, 200, { status: true, data: { status: 'success', reference: ref, amount: t.amount, currency: t.currency, metadata: t.metadata, customer: { customer_code: 'CUS_' + t.email, email: t.email }, plan: { plan_code: t.plan } } }); }
    if (p === '/subscription/disable') return send(res, 200, { status: true, message: 'Subscription disabled successfully' });
    send(res, 404, { status: false });
  });
}).listen(port, () => console.log('mock paystack on', port));
