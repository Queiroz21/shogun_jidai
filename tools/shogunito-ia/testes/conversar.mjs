// Conversa local com o Shogunito, sem publicar. Abre http://localhost:8123/guia.html
// O chat novo e o serviço rodam neste PC, o modelo vem da Cloudflare e o resto das páginas vem do site no ar.
// Precisa de "npx wrangler login" antes. Para encerrar: Ctrl+C.
import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const aqui = path.dirname(fileURLToPath(import.meta.url));
const pasta = path.resolve(aqui, "../worker");
const raiz = path.resolve(aqui, "../../..");
const site = "https://queiroz21.github.io/shogun_jidai";
const servico = "http://127.0.0.1:8797";
const locais = { "/guia.js":"text/javascript", "/guia-ia.js":"text/javascript", "/guia-consultas.js":"text/javascript", "/guia-jutsus.js":"text/javascript", "/guia-avisos.js":"text/javascript", "/guia.css":"text/css",
  "/admin.html":"text/html", "/admin-shogunito.js":"text/javascript" };

const estado = path.join(os.tmpdir(), "shogunito-conversa");
fs.mkdirSync(estado, { recursive:true });
const config = JSON.parse(fs.readFileSync(path.join(pasta, "wrangler.jsonc"), "utf8").replace(/^\s*\/\/.*$/gm, ""));
delete config.$schema;
config.main = path.join(pasta, "src/index.js");
config.ai.remote = true;
Object.assign(config.vars, { INTERVALO_MS:"0", POR_PESSOA:"300" });
const arquivo = path.join(estado, "wrangler.json");
fs.writeFileSync(arquivo, JSON.stringify(config));
const processo = spawn(process.execPath, [path.join(pasta, "node_modules/wrangler/bin/wrangler.js"), "dev", "--config", arquivo, "--port", "8797", "--persist-to", estado],
  { cwd:pasta, stdio:"inherit", env:{ ...process.env, WRANGLER_SEND_METRICS:"false" } });
for (const sinal of ["SIGINT", "SIGTERM"]) process.on(sinal, () => { processo.kill(); process.exit(0); });
processo.on("exit", codigo => process.exit(codigo ?? 1));

const servidor = http.createServer(async (pedido, resposta) => {
  const url = new URL(pedido.url, "http://localhost");
  const enviar = (status, tipo, corpo) => { resposta.writeHead(status, { "Content-Type":tipo, "Cache-Control":"no-store" }); resposta.end(corpo); };
  try {
    if (url.pathname === "/ia" && pedido.method === "POST") {
      const partes = [];
      for await (const parte of pedido) partes.push(parte);
      const r = await fetch(servico, { method:"POST", headers:{ "Content-Type":"application/json", Origin:config.vars.ORIGENS }, body:Buffer.concat(partes) });
      return enviar(r.status, "application/json; charset=utf-8", await r.text());
    }
    if (pedido.method !== "GET") return enviar(405, "text/plain", "");
    if (url.pathname === "/") { resposta.writeHead(302, { Location:"/guia.html" }); return resposta.end(); }
    if (Object.hasOwn(locais, url.pathname)) {
      let corpo = fs.readFileSync(path.join(raiz, url.pathname), "utf8");
      if (url.pathname === "/guia-ia.js") corpo = corpo.replace(/const endpoint = "[^"]*";/, 'const endpoint = "/ia";').replace("waitLimit = 15000", "waitLimit = 40000");
      return enviar(200, `${locais[url.pathname]}; charset=utf-8`, corpo);
    }
    const r = await fetch(site + url.pathname + url.search);
    enviar(r.status, r.headers.get("content-type") ?? "application/octet-stream", Buffer.from(await r.arrayBuffer()));
  } catch (erro) {
    console.error(erro.message);
    enviar(502, "text/plain; charset=utf-8", "Página indisponível no teste local.");
  }
});
servidor.listen(8123, "localhost", () => console.log("Shogunito local: http://localhost:8123/guia.html"));
