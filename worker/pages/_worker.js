// يمرر الطلب إلى السيرفر ومعه البلد، لأن الربط الداخلي لا ينقله وحده
export default { fetch: (req, env) => { const h = new Headers(req.headers); h.set('x-cc', (req.cf && req.cf.country) || ''); return env.SRV.fetch(req, { redirect: 'manual', headers: h }); } };
