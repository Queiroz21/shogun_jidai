// Entrada só do teste real: o serviço de verdade, contando tempo e consumo de cada chamada ao modelo.
import worker, { Cota } from "../worker/src/index.js";
export { Cota };
export default {
  async fetch(request, env, ctx) {
    if (new URL(request.url).pathname === "/pronto") return new Response("ok");
    let medida = null;
    const AI = {
      async run(modelo, pedido) {
        const inicio = Date.now();
        try {
          const saida = await env.AI.run(modelo, pedido);
          medida = { ms:Date.now() - inicio, uso:saida?.usage, bruto:String(saida?.choices?.[0]?.message?.content ?? saida?.response ?? JSON.stringify(saida)).slice(0, 600) };
          return saida;
        } catch (erro) {
          medida = { ms:Date.now() - inicio, erro:String(erro?.message ?? erro).slice(0, 300) };
          throw erro;
        }
      }
    };
    const resposta = await worker.fetch(request, { ...env, AI }, ctx);
    return Response.json({ status:resposta.status, corpo:await resposta.json(), medida });
  }
};
