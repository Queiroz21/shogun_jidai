(() => {
  import("./wiki-acervo-loader.js?v=rank-nivel1")
    .then(async ({ loadWikiCatalog, loadScript }) => {
      await loadWikiCatalog();
      await loadScript("wiki.js?v=origem1");
    })
    .catch(error => {
      console.error(error);
      document.getElementById("article").textContent = "Não foi possível carregar o catálogo. Recarregue a página para tentar novamente.";
    });
})();
