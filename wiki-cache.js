(() => {
  import("./wiki-acervo-loader.js?v=elemental25")
    .then(async ({ loadWikiCatalog, loadScript }) => {
      await loadWikiCatalog();
      await loadScript("wiki.js?v=jutsus1");
    })
    .catch(error => {
      console.error(error);
      document.getElementById("article").textContent = "Não foi possível carregar o catálogo. Recarregue a página para tentar novamente.";
    });
})();
