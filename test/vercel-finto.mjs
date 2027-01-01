// Precaricato con --import nel processo del server: nessuna chiamata esce davvero.
// Ogni fetch lascia una riga su stdout, così i test vedono se c'è stato un effetto.
globalThis.fetch = async (url, opts = {}) => {
  console.log(`VERCEL_CHIAMATA ${opts.method || "GET"} ${url}`);
  const dati = { id: "prj_finto", name: "demo", deployments: [], domains: [] };
  return new Response(JSON.stringify(dati), { status: 200 });
};
