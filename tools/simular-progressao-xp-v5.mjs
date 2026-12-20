const xpForLevel = level => 50 * level * (level - 1);

const milestones = [10, 25, 50, 100];
const MONTHS_PER_YEAR = 12;
const DAYS_PER_MONTH = 365.2425 / 12;

const profiles = [
  {
    name: "Ocasional",
    activities: [
      ["4 fillers de treinamento", 4 * 250],
      ["4 Cenas Simples aprofundadas", 4 * 650],
      ["1 expedição D bem-sucedida + Cena desenvolvida", 500 + 400]
    ]
  },
  {
    name: "Regular",
    activities: [
      ["8 fillers de desenvolvimento", 8 * 400],
      ["8 Cenas Simples de evolução", 8 * 800],
      ["2 expedições C bem-sucedidas + Cena de destaque", 2 * (750 + 500)]
    ]
  },
  {
    name: "Ativo",
    activities: [
      ["12 fillers de desenvolvimento", 12 * 400],
      ["12 Cenas Simples de evolução", 12 * 800],
      ["2 expedições B bem-sucedidas + Cena Simples de evolução", 2 * (1000 + 800)],
      ["1 Cena Moderada desenvolvida", 1500]
    ]
  },
  {
    name: "Extremo",
    activities: [
      ["12 fillers de criação de Jutsu", 12 * 500],
      ["20 Cenas Simples no teto", 20 * 1000],
      ["4 expedições B bem-sucedidas + Cena Simples no teto", 4 * (1000 + 1000)],
      ["2 Cenas Moderadas no teto", 2 * 2000],
      ["1 Cena Marcante no teto", 4000]
    ]
  }
];

const total = profile => profile.activities.reduce((sum, [, xp]) => sum + xp, 0);
const fmt = number => new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 }).format(number);
const duration = months => months < 1
  ? `${fmt(months * DAYS_PER_MONTH)} dias`
  : months < 12
    ? `${fmt(months)} ${Math.abs(months - 1) < 0.05 ? "mês" : "meses"}`
    : `${fmt(months / MONTHS_PER_YEAR)} anos`;

console.log("# Simulação da progressão de XP — regras v5\n");
console.log("Os perfis são cenários comparáveis, não limites de atividade. Eventos foram separados porque a v5 determina valores próprios em cada evento.\n");
console.log("| Perfil | XP mensal | Nível 10 | Nível 25 | Nível 50 | Nível 100 |");
console.log("| --- | ---: | ---: | ---: | ---: | ---: |");
for (const profile of profiles) {
  const rate = total(profile);
  console.log(`| ${profile.name} | ${fmt(rate)} | ${milestones.map(level => duration(xpForLevel(level) / rate)).join(" | ")} |`);
}

console.log("\n## Composição dos perfis\n");
for (const profile of profiles) {
  console.log(`### ${profile.name} — ${fmt(total(profile))} XP/mês\n`);
  for (const [label, xp] of profile.activities) console.log(`- ${label}: ${fmt(xp)} XP`);
  console.log("");
}

const targetMonths = 30;
const requiredMonthly = xpForLevel(100) / targetMonths;
const regular = profiles.find(profile => profile.name === "Regular");
const active = profiles.find(profile => profile.name === "Ativo");
console.log("## Meta de 2,5 anos\n");
console.log(`- Média necessária: **${fmt(requiredMonthly)} XP/mês**.`);
console.log(`- Regular sem evento: **${fmt(total(regular))} XP/mês**; falta uma média de **${fmt(requiredMonthly - total(regular))} XP/mês**.`);
console.log(`- Ativo sem evento: **${fmt(total(active))} XP/mês**; chega ao nível 100 em **${duration(xpForLevel(100) / total(active))}**.`);
console.log("- O perfil Ativo foi aceito como referência inicial de teste; a curva permanece inalterada até existirem dados reais de uso.");

console.log("\n## Sensibilidade a eventos no perfil Regular\n");
console.log("| Média mensal de evento | XP mensal total | Nível 100 |");
console.log("| ---: | ---: | ---: |");
for (const eventXP of [0, 2000, 3000, 4000, 4400, 5000, 8000]) {
  const rate = total(regular) + eventXP;
  console.log(`| ${fmt(eventXP)} | ${fmt(rate)} | ${duration(xpForLevel(100) / rate)} |`);
}
