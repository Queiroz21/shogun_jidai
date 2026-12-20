(() => {
  import("./wiki-acervo-loader.js?v=byakugan-aprovado-01")
    .then(async ({ loadWikiCatalog, loadScript }) => {
      await loadWikiCatalog();
      await loadScript("wiki.js?v=acervo-compartilhado");
    })
    .catch(error => {
      console.error(error);
      document.getElementById("article").textContent = "Não foi possível carregar o catálogo. Recarregue a página para tentar novamente.";
    });
})();
