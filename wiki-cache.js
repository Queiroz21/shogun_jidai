(() => {
  const catalogFiles = [
    "wiki-fuinjutsu.js", "wiki-kekkai.js", "wiki-acervo.js?v=afinidades",
    "wiki-jutsus-teste.js?v=peic-v5-import", "wiki-estilos.js?v=guias-de-mesa",
    "wiki-skills-fisico.js?v=defesa-01"
  ];
  const cacheName = "shogun-jidai-catalogo";
  const ttl = 60 * 60 * 1000;
  const expiresHeader = "X-Shogun-Catalog-Expires";

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = src;
      script.onload = resolve;
      script.onerror = () => reject(new Error("Falha ao carregar o catálogo"));
      document.head.append(script);
    });
  }

  async function catalogScript(file, cache) {
    if (!cache) return { src: file };
    const url = new URL(file, location.href).href;
    try {
      let response = await cache.match(url);
      if (!response || Number(response.headers.get(expiresHeader)) <= Date.now()) {
        const fresh = await fetch(url, { cache: "reload" });
        if (!fresh.ok) throw new Error("Arquivo indisponível");
        const headers = new Headers(fresh.headers);
        headers.set(expiresHeader, String(Date.now() + ttl));
        response = new Response(fresh.body, { headers });
        await cache.put(url, response.clone()).catch(() => {});
      }
      const src = URL.createObjectURL(await response.blob());
      return { src, revoke: () => URL.revokeObjectURL(src) };
    } catch {
      return { src: file };
    }
  }

  async function start() {
    let cache;
    if (location.protocol !== "file:" && "caches" in window) {
      cache = await window.caches.open(cacheName).catch(() => undefined);
    }
    const sources = await Promise.all(catalogFiles.map(file => catalogScript(file, cache)));
    try {
      await Promise.all(sources.map(({ src }, index) =>
        loadScript(src).catch(error => {
          if (src === catalogFiles[index]) throw error;
          return loadScript(catalogFiles[index]);
        })
      ));
    } finally {
      sources.forEach(({ revoke }) => revoke?.());
    }
    await loadScript("wiki-artigos.js?v=1");
    await loadScript("wiki.js?v=acervo-compartilhado");
  }

  start().catch(error => {
    console.error(error);
    document.getElementById("article").textContent = "Não foi possível carregar o catálogo. Recarregue a página para tentar novamente.";
  });
})();
