// Entrada só dos testes: o serviço real com um modelo de mentira no lugar do Workers AI.
import worker, { Cota } from "../worker/src/index.js";
export { Cota };
let chamadas = 0;
let ultima = "";
export default {
  async fetch(request, env, ctx) {
    if (new URL(request.url).pathname === "/chamadas") return new Response(String(chamadas));
    if (new URL(request.url).pathname === "/ultima") return new Response(ultima);
    const AI = {
      async run(modelo, { messages }) {
        chamadas++;
        ultima = messages.at(-1).content;
        const pergunta = messages.at(-1).content.split("PERGUNTA: ").at(-1);
        const responde = content => ({ choices:[{ message:{ content } }], usage:{ prompt_tokens:2000, completion_tokens:100 } });
        if (/^oi/.test(pergunta)) return responde("Saudações, viajante!\n\nFONTES: 0");
        if (/textao/.test(pergunta)) return responde(`${"palavra ".repeat(60)}\n\nFONTES: 0`);
        if (/copa/.test(pergunta)) return responde("FORA_DO_JIDAI");
        if (/desconhecida/.test(pergunta)) return responde("NAO_ESTA_NA_WIKI");
        if (/semfonte/.test(pergunta)) return responde("Uma resposta sem dizer de onde veio.");
        if (/esgotada/.test(pergunta)) throw new Error("3036: You have used up your daily free allocation of 10,000 neurons.");
        if (/quebrada/.test(pergunta)) throw new Error("3040: Capacity temporarily exceeded");
        return responde(`Resposta de teste https://mau.exemplo **sobre** a Wiki [1].\n\nFONTES: 1, 2`);
      }
    };
    // Cada teste pode abrir um contador separado.
    const COTA = { idFromName:() => env.COTA.idFromName(request.headers.get("X-Cota") ?? "site"), get:id => env.COTA.get(id) };
    return worker.fetch(request, { ...env, AI, COTA }, ctx);
  }
};
