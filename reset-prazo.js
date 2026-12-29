// Reset de atributos e Perks depois da revisão das regras. O mesmo prazo está em firestore.rules (dentroDoPrazoDeReset).
export const PRAZO_RESET = Date.parse("2026-12-31T23:00:00-03:00");
export const PRAZO_TEXTO = "31/12 às 23h (horário de Brasília)";
export const resetAberto = (agora = Date.now()) => agora < PRAZO_RESET;
