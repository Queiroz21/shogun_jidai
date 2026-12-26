// Curva de XP das fichas. Única fonte da fórmula no site e nos scripts;
// a mesma conta está em xpParaNivel() no firestore.rules (mudar os dois juntos).
export const nivelDaCurva = 20;   // até aqui o custo de cada nível sobe 100 XP
export const acrescimo = 100;     // daqui em diante sobe 100 + acrescimo

// XP acumulado para alcançar o nível.
export function xpParaNivel(nivel) {
  const base = 50 * nivel * (nivel - 1);
  const alem = Math.max(0, nivel - nivelDaCurva);
  return base + acrescimo * alem * (alem + 1) / 2;
}
