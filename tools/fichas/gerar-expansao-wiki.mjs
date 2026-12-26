import fs from 'node:fs';
import { expansion } from './expansao-elemental-spec.mjs';

const names = {
  propagacao_ignea:'Propagação Ígnea', propagacao_aerea:'Propagação Aérea',
  propagacao_eletrica:'Propagação Elétrica', modelagem_mineral:'Modelagem Mineral',
  combustao_aprimorada:'Combustão Aprimorada', pressao_incandescente:'Pressão Incandescente',
  corte_aprimorado:'Corte Aprimorado', sensibilidade_aerea:'Sensibilidade Aérea',
  penetracao_relampago:'Penetração Relâmpago', duro_como_pedra:'Duro como Pedra',
  manipulacao_correntes:'Manipulação de Correntes', criacao_de_agua:'Criação de Água',
  distribuicao_selo_mao:'Distribuição de Selos de Mão', canalizacao_micro:'Canalização Micro',
  canalizacao_fluida:'Canalização Fluida', manipulacao_refinada:'Manipulação Refinada',
  mm_3913687909:'Lâmina Aquática', ...Object.fromEntries(expansion.map(item=>[item.id,item.name]))
};
const slug = id => id === 'mm_3913687909' ? 'lamina-aquatica' : id.replaceAll('_','-');
const articles = expansion.map(item => ({
  id:slug(item.id), name:item.name,
  category:item.element === 'Geral' ? 'Skill · Fundamentos de Chakra · Especialização opcional' : `Skill · Chakra Elemental · ${item.element} · Especialização opcional`,
  status:'Aprovada', summary:item.summary,
  facts:{'Estágios':String(item.max),'Compra':`1 ponto por estágio; máximo ${item.max}`,'Requisito':`${names[item.parent] ?? item.parent} ${item.requires[0].lvl}`,'Rota ao Domínio':'Opcional'},
  sections:[
    ['Como funciona',item.summary],
    ['Estágios',item.stages.map((text,index)=>`${index+1} — ${text}`).join(' ')],
    ['Uso na mesa',item.element === 'Geral' ? 'Aplique apenas na situação indicada. A ação, o custo e a resposta seguem a técnica ou o confronto usado.' : 'Declare o Jutsu compatível antes da resolução. Custo, alcance, duração, dano e resposta vêm da ficha do Jutsu. Esta compra não ensina a técnica.'],
    ['Exemplo',item.example],
    ['Limite','Esta opção não integra os requisitos do Domínio Elemental. Não concede outro ataque, ação ou desconto de Chakra.']
  ], related:[slug(item.parent)]
}));
const metadata = Object.fromEntries(expansion.map(item=>[slug(item.id),{
  type:item.kind === 'perk' ? 'Perk opcional' : 'Skill elemental opcional',
  activation:item.element === 'Geral' ? 'Na situação indicada' : 'Durante Jutsu compatível',
  cost:item.element === 'Geral' ? 'Conforme a ação usada' : 'Conforme a ficha do Jutsu',
  prerequisites:[{id:slug(item.parent),name:names[item.parent] ?? item.parent,level:item.requires[0].lvl}]
}]));
const source = `// Gerado por tools/fichas/gerar-expansao-wiki.mjs.\nconst elementalExpansionCatalogLoaded = true;\nObject.assign(skillArticleMetadata, ${JSON.stringify(metadata,null,2)});\nconst elementalExpansionSkillArticles = ${JSON.stringify(articles,null,2)};\n`;
fs.writeFileSync('wiki-skills-elemental-expansao.js',source,'utf8');
console.log(`${articles.length} verbetes gerados.`);
