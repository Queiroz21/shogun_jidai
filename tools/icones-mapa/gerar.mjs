// Gera assets/map-icons/locais/*.png a partir de desenhos.mjs.
// Uso: node tools/icones-mapa/gerar.mjs (usa o Playwright de tools/testes; CHROMIUM=caminho para outro navegador).
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { ICONES } from "./desenhos.mjs";

const raiz = path.resolve(import.meta.dirname, "../..");
const { chromium } = createRequire(path.join(raiz, "tools/testes/package.json"))("playwright");
const saida = path.join(raiz, "assets/map-icons/locais");
const LARGURA = 176;  // o maior tamanho em tela é 84 px: sobra para tela de celular
fs.mkdirSync(saida, { recursive:true });
const navegador = await chromium.launch({ executablePath:process.env.CHROMIUM });
const pagina = await navegador.newPage({ viewport:{ width:LARGURA, height:135 } });
for (const [nome, desenho] of Object.entries(ICONES)) {
  await pagina.setContent(`<style>*{margin:0}svg{display:block}</style><svg xmlns="http://www.w3.org/2000/svg" width="${LARGURA}" height="135" viewBox="0 0 300 230">${desenho}</svg>`);
  await pagina.screenshot({ path:path.join(saida, `${nome}.png`), omitBackground:true });
}
await navegador.close();
console.log(`${Object.keys(ICONES).length} ícones em assets/map-icons/locais`);
