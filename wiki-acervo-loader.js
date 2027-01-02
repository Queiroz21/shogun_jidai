const catalogFiles = [
  ["wiki-fuinjutsu.js", () => typeof fuinjutsuArticles !== "undefined"],
  ["wiki-kekkai.js", () => typeof kekkaiArticles !== "undefined"],
  ["wiki-acervo.js?v=dosekidake-v2", () => typeof archiveJutsu !== "undefined"],
  ["wiki-nomes.js?v=1", () => typeof jutsuNomes !== "undefined"],
  ["wiki-origem.js?v=origem1", () => typeof jutsuOrigem !== "undefined"],
  ["wiki-jutsus-teste.js?v=revisao1", () => typeof jutsuDrafts !== "undefined"],
  ["wiki-estilos.js?v=guias-de-mesa", () => typeof styleGuides !== "undefined"],
  ["wiki-skills-fisico.js?v=fisico-requisitos", () => typeof physicalSkillArticles !== "undefined"]
];
const cacheName = "shogun-jidai-catalogo";
const ttl = 60 * 60 * 1000;
const expiresHeader = "X-Shogun-Catalog-Expires";
const activeScripts = new Map();

export function loadScript(src) {
  const url = new URL(src, import.meta.url).href;
  if (!activeScripts.has(url)) {
    const loading = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = url;
      script.onload = resolve;
      script.onerror = () => {
        script.remove();
        reject(new Error(`Não foi possível carregar ${src}.`));
      };
      document.head.append(script);
    }).catch(error => {
      activeScripts.delete(url);
      throw error;
    });
    activeScripts.set(url, loading);
  }
  return activeScripts.get(url);
}

async function loadCatalogFile(file, isLoaded, cache) {
  if (isLoaded()) return;
  if (cache) {
    let blobUrl;
    try {
      const url = new URL(file, import.meta.url).href;
      let response = await cache.match(url);
      if (!response || Number(response.headers.get(expiresHeader)) <= Date.now()) {
        const fresh = await fetch(url, { cache:"reload" });
        if (!fresh.ok) throw new Error(`Catálogo indisponível (${fresh.status}).`);
        const headers = new Headers(fresh.headers);
        headers.set(expiresHeader, String(Date.now() + ttl));
        response = new Response(fresh.body, { headers });
        await cache.put(url, response.clone()).catch(() => {});
      }
      if (isLoaded()) return;
      blobUrl = URL.createObjectURL(await response.blob());
      await loadScript(blobUrl);
      if (isLoaded()) return;
    } catch {
      // Uma falha no cache ainda permite carregar a URL normal.
    } finally {
      if (blobUrl) {
        URL.revokeObjectURL(blobUrl);
        activeScripts.delete(blobUrl);
      }
    }
  }
  if (!isLoaded()) await loadScript(file);
  if (!isLoaded()) throw new Error(`Acervo incompleto em ${file}.`);
}

// Jutsus criados pelos jogadores e aprovados pela ADM. Se o banco demorar, a Wiki abre sem eles.
async function addCreatedJutsus() {
  if (location.protocol === "file:") return;
  const limit = new Promise(resolve => setTimeout(resolve, 4000, []));
  const created = await Promise.race([import("./wiki-ranks.js?v=revisao1").then(({ listCreatedJutsus }) => listCreatedJutsus()), limit])
    .catch(error => { console.warn("Não foi possível carregar os jutsus criados no RPG", error); return []; });
  for (const entry of created) {
    if (articles.some(article => article.id === entry.id)) continue;
    articles.push({
      id: entry.id, name: entry.nome, criado: true, styles: ["Criado no RPG"], elements: entry.naturezas ?? [], media: [],
      category: "Jutsu · Criado no RPG", status: "Aprovada", summary: entry.descricao, related: [],
      facts: { "Origem": "Criado em cena no Shogun Jidai", "Afinidade": entry.naturezas?.join(", ") || "Não informada" }, sections: []
    });
  }
}

let catalog;
export function loadWikiCatalog() {
  catalog ??= (async () => {
    const cache = location.protocol !== "file:" && "caches" in window
      ? await window.caches.open(cacheName).catch(() => undefined) : undefined;
    const results = await Promise.allSettled(catalogFiles.map(([file, isLoaded]) => loadCatalogFile(file, isLoaded, cache)));
    const failure = results.find(result => result.status === "rejected");
    if (failure) throw failure.reason;
    if (typeof physicalSkillComplementLoaded === "undefined") {
      await loadScript("wiki-skills-fisico-complemento.js?v=fisico-requisitos");
    }
    if (typeof chakraSkillCatalogLoaded === "undefined") {
      await loadScript("wiki-skills-chakra.js?v=molde-intermediario1");
    }
    if (typeof elementalSkillCatalogLoaded === "undefined") {
      await loadScript("wiki-skills-elemental.js?v=pressao-aquatica-2");
    }
    if (typeof elementalExpansionCatalogLoaded === "undefined") {
      await loadScript("wiki-skills-elemental-expansao.js?v=elemental-expansao1");
    }
    if (typeof doujutsuSkillCatalogLoaded === "undefined") {
      await loadScript("wiki-skills-doujutsu.js?v=revisao1");
    }
    if (typeof mentalSkillCatalogLoaded === "undefined") {
      await loadScript("wiki-skills-mental.js?v=revisao1");
    }
    if (typeof huntingSensorySkills === "undefined") await loadScript("wiki-skills-caca-sensorial.js?v=revisao1");
    if (typeof jutsuPerks === "undefined") await loadScript("wiki-perks.js?v=pacote3");
    if (typeof articles === "undefined" || !Array.isArray(articles)) await loadScript("wiki-artigos.js?v=chamar1");
    if (typeof lotePerksRevisado === "undefined") await loadScript("wiki-skills-lote-revisado.js?v=fisico-requisitos");
    if (!Array.isArray(articles)) throw new Error("Não foi possível inicializar os artigos da Wiki.");
    await addCreatedJutsus();
    return { articles, styleGuides };
  })().catch(error => {
    catalog = null;
    throw error;
  });
  return catalog;
}
