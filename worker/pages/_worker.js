export default { fetch: (req, env) => env.SRV.fetch(req, { redirect: 'manual' }) };
