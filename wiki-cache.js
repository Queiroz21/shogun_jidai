(() => {
  import("./wiki-acervo-loader.js?v=perks77")
    .then(async ({ loadWikiCatalog, loadScript }) => {
      await loadWikiCatalog();
      await loadScript("wiki.js?v=familias1");
    })
    .catch(error => {
      console.error(error);
      document.getElementById("article").textContent = "Não foi possível carregar o catálogo. Recarregue a página para tentar novamente.";
    });
})();
