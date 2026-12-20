const doujutsuSkillCatalogLoaded = true;

const req = (id, name, level) => ({ id, name, level });

Object.assign(skillArticleMetadata, {
  "ativacao-inicial-byakugan": { type:"Dōjutsu ativo", activation:"Ação bônus", cost:"Custo ocular geral (em revisão)", duration:"Enquanto mantido", prerequisites:[] },
  "percepcao-fluxo-basica-byakugan": { type:"Percepção ocular passiva", activation:"Com o Byakugan ativo", prerequisites:[req("ativacao-inicial-byakugan","Ativação Inicial",1)] },
  "leitura-sensorial-baixo-alcance": { type:"Percepção ocular passiva", activation:"Com o Byakugan ativo", prerequisites:[req("ativacao-inicial-byakugan","Ativação Inicial",1)] },
  "precisao-visual-byakugan": { type:"Percepção ocular passiva", activation:"Com o Byakugan ativo", prerequisites:[req("ativacao-inicial-byakugan","Ativação Inicial",1)] },
  "visao-por-debaixo-da-roupa": { type:"Passiva de humor", activation:"Com o Byakugan ativo", prerequisites:[req("precisao-visual-byakugan","Precisão Visual",3)] },
  "byakugan-aprimorado": { type:"Convergência ocular", activation:"Com o Byakugan ativo", prerequisites:[req("ativacao-inicial-byakugan","Ativação Inicial",5)] },
  "visao-chakra-avancada-byakugan": { type:"Percepção ocular passiva", activation:"Com o Byakugan ativo", prerequisites:[req("byakugan-aprimorado","Byakugan Aprimorado",1)] },
  "percepcao-fluxo-intermediaria-byakugan": { type:"Percepção ocular passiva", activation:"Com o Byakugan ativo", prerequisites:[req("visao-chakra-avancada-byakugan","Visão de Chakra Avançada",2),req("percepcao-fluxo-basica-byakugan","Percepção de Fluxo Básica",5)] },
  "leitura-sensorial-medio-alcance": { type:"Percepção ocular passiva", activation:"Com o Byakugan ativo", prerequisites:[req("leitura-sensorial-baixo-alcance","Leitura Sensorial de Baixo Alcance",5)] },
  "identificacao-pontos-chakra": { type:"Percepção de Tenketsu", activation:"Com o Byakugan ativo", prerequisites:[req("byakugan-aprimorado","Byakugan Aprimorado",1)] },
  "deteccao-microlesoes": { type:"Diagnóstico visual passivo", activation:"Com o Byakugan ativo", prerequisites:[req("byakugan-aprimorado","Byakugan Aprimorado",1)] },
  "precisao-golpe-interno": { type:"Aptidão de Jūken", activation:"Durante técnica compatível", prerequisites:[req("identificacao-pontos-chakra","Identificação de Pontos de Chakra",1)] },
  "fechamento-tenketsu-basico": { type:"Aptidão de Jūken", activation:"Após acerto de técnica de fechamento", duration:"2 turnos após o último fechamento", prerequisites:[req("identificacao-pontos-chakra","Identificação de Pontos de Chakra",3),req("precisao-golpe-interno","Precisão de Golpe Interno",2)] },
  "liberacao-chakra-tenketsu": { type:"Controle corporal de Chakra", activation:"Por técnica compatível", prerequisites:[req("precisao-golpe-interno","Precisão de Golpe Interno",1)] },
  "impulso-chakra-focal": { type:"Aptidão de Jūken", activation:"Durante técnica compatível", prerequisites:[req("identificacao-pontos-chakra","Identificação de Pontos de Chakra",1)] },
  "impulso-chakra-direto": { type:"Aptidão de Jūken à distância", activation:"Durante técnica compatível", prerequisites:[req("impulso-chakra-focal","Impulso de Chakra Focal",5),req("liberacao-chakra-tenketsu","Liberação de Chakra por Tenketsu",2)] },
  "sequencia-impulsos-palmadas": { type:"Aptidão preparatória de Jūken", activation:"Durante Jutsu sequencial compatível", prerequisites:[req("impulso-chakra-focal","Impulso de Chakra Focal",3)] },
  "byakugan-masterizado": { type:"Maestria ocular", activation:"Com o Byakugan ativo", prerequisites:[req("byakugan-aprimorado","Byakugan Aprimorado",5),req("visao-chakra-avancada-byakugan","Visão de Chakra Avançada",5),req("identificacao-pontos-chakra","Identificação de Pontos de Chakra",5)] },
  "fechamento-tenketsu-intermediario": { type:"Aptidão avançada de Jūken", activation:"Após acerto de técnica de fechamento", duration:"3 turnos após o último fechamento", prerequisites:[req("fechamento-tenketsu-basico","Fechamento de Tenketsu Básico",5),req("byakugan-masterizado","Byakugan Masterizado",1)] },
  "juuken-avancado": { type:"Maestria de Jūken", activation:"Durante técnica compatível", prerequisites:[req("precisao-golpe-interno","Precisão de Golpe Interno",5),req("byakugan-masterizado","Byakugan Masterizado",2),req("identificacao-pontos-chakra","Identificação de Pontos de Chakra",5)] },
  "liberacao-tenketsu-extrema": { type:"Controle corporal avançado", activation:"Ação principal; reação no estágio 4 uma vez por cena", cost:"10 Chakra por marcador removido", prerequisites:[req("liberacao-chakra-tenketsu","Liberação de Chakra por Tenketsu",5),req("byakugan-masterizado","Byakugan Masterizado",3)] },
  "injecao-chakra-distancia": { type:"Em definição", activation:"Em revisão", prerequisites:[req("juuken-avancado","Jūken Avançado",1)] },
  "fechamento-tenketsu-avancado": { type:"Em definição", activation:"Em revisão", prerequisites:[req("fechamento-tenketsu-intermediario","Fechamento de Tenketsu Intermediário",5)] },
  "zoom-optico-byakugan": { type:"Em definição", activation:"Em revisão", prerequisites:[req("byakugan-masterizado","Byakugan Masterizado",1)] },
  "liberacao-tenketsu-aprisionado": { type:"Em definição", activation:"Em revisão", prerequisites:[req("deteccao-microlesoes","Detecção de Microlesões",1)] }
});

const doujutsuSkillArticles = [
  { id:"ativacao-inicial-byakugan", name:"Ativação Inicial", category:"Skill · Dōjutsu · Byakugan", status:"Aprovada", summary:"Ativa o Byakugan e desenvolve seu campo visual sem eliminar o ponto cego característico.", facts:{Estágios:"5",Acesso:"Clã Hyūga; começa no estágio 1",Campo:"Frontal → aproximadamente 270° → quase circular"}, sections:[
    ["Estágios","Nível 1 ativa o olho e a visão geral da rede de Chakra. Nível 2 alcança aproximadamente 270 graus. Nível 3 chega à visão quase circular com ponto cego. Nível 4 permite alternar entre visão comum, Chakra e ampliação sem perder o entorno. Nível 5 reduz o ponto cego ao mínimo narrativamente possível, sem removê-lo."],
    ["Exemplo","Um inimigo que conheça a anatomia do Byakugan ainda pode preparar um ataque pelo ponto cego. Ativação 5 dificulta a aproximação, mas não concede imunidade a emboscadas."],
    ["Limites","Distância, precisão anatômica e profundidade pertencem às especializações seguintes. Ativar não identifica Jutsus, atributos ou reservas exatas."]], related:["percepcao-fluxo-basica-byakugan","leitura-sensorial-baixo-alcance","precisao-visual-byakugan"] },
  { id:"percepcao-fluxo-basica-byakugan", name:"Percepção de Fluxo Básica", category:"Skill · Dōjutsu · Byakugan · Percepção", status:"Aprovada", summary:"Lê a circulação geral e a concentração de Chakra sem nomear automaticamente a técnica.", facts:{Estágios:"5",Revela:"Estado, concentração, bloqueio e alteração de fluxo","Não revela":"Nome, Rank ou reserva exata"}, sections:[
    ["Estágios","Nível 1 percebe circulação. Nível 2 distingue fluxo normal, enfraquecido ou desordenado. Nível 3 localiza concentração. Nível 4 reconhece bloqueios e vazamentos. Nível 5 acompanha alterações durante combate."],
    ["Exemplo","Chakra se acumula no braço do alvo. O Hyūga percebe a preparação, mas não sabe se será revestimento, Raikiri ou um selo."],
    ["Limites","Não concede reação gratuita, previsão de ação ou diagnóstico médico."]], related:["visao-chakra-avancada-byakugan","percepcao-fluxo-intermediaria-byakugan"] },
  { id:"leitura-sensorial-baixo-alcance", name:"Leitura Sensorial de Baixo Alcance", category:"Skill · Dōjutsu · Byakugan · Alcance", status:"Aprovada", summary:"Define a distância da leitura detalhada de Chakra, anatomia e Tenketsu.", facts:{Estágios:"5",Casas:"5 / 10 / 15 / 20 / 25"}, sections:[
    ["Estágios","A leitura detalhada alcança 5, 10, 15, 20 ou 25 casas."],
    ["Exemplo","No estágio 2, um corpo a oito casas pode ter seu fluxo analisado; a quinze casas, o usuário pode localizá-lo por outra visão, mas não ler detalhes."],
    ["Limites","Alcance não substitui linha de visão, precisão ou confronto contra barreira e ocultação especializada."]], related:["leitura-sensorial-medio-alcance","precisao-visual-byakugan"] },
  { id:"precisao-visual-byakugan", name:"Precisão Visual", category:"Skill · Dōjutsu · Byakugan · Precisão", status:"Aprovada", summary:"Acompanha detalhes progressivamente menores sem conceder bônus genérico de acerto.", facts:{Estágios:"5",Aplicação:"Gestos, objetos pequenos, mecanismos e anatomia"}, sections:[
    ["Estágios","Nível 1 lê mãos, olhos e respiração. Nível 2 acompanha fios, armas discretas e pequenos objetos. Nível 3 diferencia selos e mecanismos semelhantes. Nível 4 acompanha pontos anatômicos pequenos em movimento. Nível 5 mantém essa precisão durante deslocamentos."],
    ["Exemplo","Ver um Tenketsu em movimento o torna elegível para uma técnica adequada; não transforma o ataque em acerto automático."],
    ["Limites","Não substitui TEC, não ignora esquiva e não acrescenta dano."]], related:["visao-por-debaixo-da-roupa","identificacao-pontos-chakra","precisao-golpe-interno"] },
  { id:"visao-por-debaixo-da-roupa", name:"Visão por Debaixo da Roupa", category:"Skill · Dōjutsu · Byakugan · Humor", status:"Aprovada", summary:"Piada oficial do grupo: trata roupas e armaduras como transparentes para observação externa simples.", facts:{Estágios:"1",Requisito:"Precisão Visual 3",Combate:"Nenhum bônus"}, sections:[
    ["Efeito","Mostra armas carregadas por baixo e machucados externos simples como se a pessoa estivesse sem roupa ou armadura."],
    ["Exemplo","É possível notar uma kunai presa sob o casaco ou um hematoma coberto. A Skill não informa veneno na lâmina nem a causa do ferimento."],
    ["Limites","Não revela propriedades, conteúdo de selos, órgãos, doenças, atributos ou ficha. Não concede acerto, diagnóstico ou vantagem de combate."]], related:["precisao-visual-byakugan","deteccao-microlesoes"] },
  { id:"byakugan-aprimorado", name:"Byakugan Aprimorado", category:"Skill · Dōjutsu · Byakugan · Convergência", status:"Aprovada", summary:"Integra as leituras básicas e abre os ramos avançados no nível 10.", facts:{Estágios:"5","Nível mínimo":"10","Investimento adicional":"10 pontos entre fluxo básico, baixo alcance e precisão"}, sections:[
    ["Requisitos","Ativação Inicial 5, personagem nível 10 e dez pontos distribuídos entre Percepção de Fluxo Básica, Leitura Sensorial de Baixo Alcance e Precisão Visual."],
    ["Estágios","Nível 1 combina duas leituras. Nível 2 diferencia Chakra próprio, estrangeiro e implantado. Nível 3 reconhece assinaturas observadas. Nível 4 disputa ocultação especializada. Nível 5 abre visão avançada, Tenketsu, diagnóstico e Jūken."],
    ["Exemplo","Reconhecer uma assinatura permite dizer que é a mesma energia observada antes; não revela a identidade de um desconhecido."],
    ["Limites","Não remove requisitos dos ramos liberados nem concede seus efeitos."]], related:["visao-chakra-avancada-byakugan","identificacao-pontos-chakra","deteccao-microlesoes"] },
  { id:"visao-chakra-avancada-byakugan", name:"Visão de Chakra Avançada", category:"Skill · Dōjutsu · Byakugan · Percepção", status:"Aprovada", summary:"Aprofunda a informação energética sem aumentar o alcance do olho.", facts:{Estágios:"5",Progressão:"Densidade → caminho recente"}, sections:[
    ["Estágios","Nível 1 compara densidade. Nível 2 separa circulação natural de canalização. Nível 3 reconhece assinaturas elementais ou Yin/Yang estudadas. Nível 4 identifica Chakra estrangeiro, implantado ou parasitário. Nível 5 reconstrói seu caminho recente no corpo."],
    ["Exemplo","Chakra estrangeiro aparece no pescoço do alvo; isso não informa automaticamente qual selo o colocou nem como removê-lo."],
    ["Limites","Não aumenta distância e não concede conhecimento que o personagem nunca estudou."]], related:["percepcao-fluxo-intermediaria-byakugan","deteccao-microlesoes"] },
  { id:"percepcao-fluxo-intermediaria-byakugan", name:"Percepção de Fluxo Intermediária", category:"Skill · Dōjutsu · Byakugan · Percepção", status:"Aprovada", summary:"Lê direção, preparação e sustentação do Chakra sem prever automaticamente a técnica.", facts:{Estágios:"5",Requisitos:"Visão Avançada 2 e Fluxo Básico 5"}, sections:[
    ["Estágios","Nível 1 acompanha direção. Nível 2 percebe o início da preparação. Nível 3 identifica regiões que sustentam a técnica. Nível 4 compara padrões conhecidos. Nível 5 percebe para onde o Chakra será conduzido."],
    ["Exemplo","Chakra corre do tórax para a boca; pode ser uma técnica expelida, mas o elemento e o Jutsu continuam desconhecidos."],
    ["Limites","Não concede reação, interrupção ou esquiva gratuita."]], related:["percepcao-fluxo-basica-byakugan","visao-chakra-avancada-byakugan"] },
  { id:"leitura-sensorial-medio-alcance", name:"Leitura Sensorial de Médio Alcance", category:"Skill · Dōjutsu · Byakugan · Alcance", status:"Aprovada", summary:"Estende a localização de redes e concentrações sem transformar distância em detalhe anatômico.", facts:{Estágios:"5",Casas:"50 / 75 / 100 / 150 / 200"}, sections:[
    ["Estágios","A leitura alcança 50, 75, 100, 150 ou 200 casas."],
    ["Exemplo","A cem casas, é possível localizar uma rede ativa; examinar um Tenketsu pequeno ainda depende da precisão e das condições visuais."],
    ["Limites","Materiais densos, barreiras e ocultação especializada podem exigir confronto."]], related:["leitura-sensorial-baixo-alcance","byakugan-masterizado"] },
  { id:"identificacao-pontos-chakra", name:"Identificação de Pontos de Chakra", category:"Skill · Dōjutsu · Byakugan · Tenketsu", status:"Aprovada", summary:"Mapeia Tenketsu progressivamente, mas não permite atingi-los ou fechá-los sem aptidão própria.", facts:{Estágios:"5",Aplicação:"Centros principais → pontos em movimento"}, sections:[
    ["Estágios","Nível 1 identifica centros principais. Nível 2 encontra pontos periféricos. Nível 3 diferencia pontos abertos, obstruídos ou irregulares. Nível 4 acompanha-os durante combate. Nível 5 mantém o mapa apesar de mudanças de postura e rotação."],
    ["Exemplo","Ver um ponto fechado explica a falha de circulação; reabri-lo exige outra técnica."],
    ["Limites","Identificar não concede golpe, fechamento, tratamento ou dano."]], related:["precisao-golpe-interno","fechamento-tenketsu-basico","impulso-chakra-focal"] },
  { id:"deteccao-microlesoes", name:"Detecção de Microlesões", category:"Skill · Dōjutsu · Byakugan · Diagnóstico", status:"Aprovada", summary:"Mapeia lesões físicas visíveis sem substituir conhecimento médico.", facts:{Estágios:"5",Progressão:"Pele → mapa físico completo"}, sections:[
    ["Estágios","Nível 1 vê cortes, hematomas e inflamação superficial. Nível 2, músculos e tendões. Nível 3, fissuras, fraturas e deslocamentos. Nível 4, hemorragias e órgãos lesionados. Nível 5 produz mapa geral das lesões físicas."],
    ["Exemplo","O olho localiza uma hemorragia interna, mas o personagem ainda precisa de Medicina para tratá-la."],
    ["Limites","Não identifica automaticamente veneno, doença, maldição, causa sobrenatural ou tratamento."]], related:["visao-por-debaixo-da-roupa","visao-chakra-avancada-byakugan"] },
  { id:"precisao-golpe-interno", name:"Precisão de Golpe Interno", category:"Skill · Dōjutsu · Byakugan · Jūken", status:"Aprovada", summary:"Torna estruturas internas e Tenketsu alvos válidos para técnicas compatíveis.", facts:{Estágios:"5",Resolução:"Confronto normal da técnica"}, sections:[
    ["Estágios","Nível 1 mira centros grandes em alvo controlado. Nível 2 permite fazê-lo no combate comum. Nível 3 mira pontos periféricos. Nível 4 conserva precisão após deslocamento. Nível 5 alterna Tenketsu numa sequência compatível."],
    ["Exemplo","Identificar um ponto no braço não basta; esta aptidão permite que o Jūken tente atingi-lo."],
    ["Limites","Não causa dano, não substitui TEC e não acerta automaticamente."]], related:["fechamento-tenketsu-basico","liberacao-chakra-tenketsu","juuken-avancado"] },
  { id:"fechamento-tenketsu-basico", name:"Fechamento de Tenketsu Básico", category:"Skill · Dōjutsu · Byakugan · Jūken", status:"Aprovada", summary:"Aplica até cinco marcadores que encarecem o Chakra do alvo.", facts:{Estágios:"5",Marcadores:"1 / 2 / 3 / 4 / 5",Penalidade:"+5% de custo por marcador"}, sections:[
    ["Regra","Somente técnica que declare fechamento aplica marcador. O limite simultâneo é 1–5. Cada marcador aumenta o custo em 5%, arredondado para cima, por dois turnos após o último fechamento."],
    ["Exemplo","Três marcadores elevam um custo de 40 para 46 Chakra."],
    ["Limites","Não drena reserva, não fecha vários pontos com ataque comum e não se acumula acima do limite atual."]], related:["fechamento-tenketsu-intermediario","sequencia-impulsos-palmadas"] },
  { id:"liberacao-chakra-tenketsu", name:"Liberação de Chakra por Tenketsu", category:"Skill · Dōjutsu · Byakugan · Controle", status:"Aprovada", summary:"Expulsa Chakra por regiões progressivamente maiores do próprio corpo.", facts:{Estágios:"5",Progressão:"Ponto local → corpo em movimento curto"}, sections:[
    ["Estágios","Nível 1 libera por um ponto. Nível 2 por mão, pé ou membro. Nível 3 por região ampla. Nível 4 pelo corpo parado. Nível 5 pelo corpo durante movimento curto autorizado."],
    ["Exemplo","Uma técnica pode usar emissão nos contatos para tentar romper fios; a aptidão não garante a ruptura."],
    ["Limites","Não causa dano, não repele alvos e não cria Kaiten sem Jutsu."]], related:["impulso-chakra-direto","liberacao-tenketsu-extrema"] },
  { id:"impulso-chakra-focal", name:"Impulso de Chakra Focal", category:"Skill · Dōjutsu · Byakugan · Jūken", status:"Aprovada", summary:"Concentra uma descarga curta na palma ou nos dedos sem definir seu efeito final.", facts:{Estágios:"5",Aplicação:"Contato controlado → Tenketsu identificado"}, sections:[
    ["Estágios","Nível 1 aplica em alvo imóvel. Nível 2 em combate comum. Nível 3 concentra numa região pequena. Nível 4 atravessa proteção superficial após vencer confronto compatível. Nível 5 aplica sobre Tenketsu identificado."],
    ["Exemplo","A aptidão posiciona o impulso; dano, drenagem, interrupção e deslocamento vêm da técnica."],
    ["Limites","Não é ataque autônomo e não ignora proteção que bloqueie Chakra."]], related:["impulso-chakra-direto","sequencia-impulsos-palmadas"] },
  { id:"impulso-chakra-direto", name:"Impulso de Chakra Direto", category:"Skill · Dōjutsu · Byakugan · Jūken", status:"Aprovada", summary:"Projeta o impulso em linha reta por até cinco casas.", facts:{Estágios:"5",Casas:"1 / 2 / 3 / 4 / 5"}, sections:[
    ["Estágios","O alcance máximo é uma, duas, três, quatro ou cinco casas."],
    ["Exemplo","Palma Aérea compatível com estágio 3 alcança três casas; custo, dano e deslocamento pertencem ao Jutsu."],
    ["Limites","Não contorna cobertura e não fecha Tenketsu à distância. Essa função pertence a uma evolução posterior."]], related:["impulso-chakra-focal","sequencia-impulsos-palmadas"] },
  { id:"sequencia-impulsos-palmadas", name:"Sequência de Impulsos — Palmadas", category:"Skill · Dōjutsu · Byakugan · Jūken", status:"Aprovada", summary:"Aptidão preparatória rumo a Jutsus sequenciais; não é o Oito Trigramas de Neji.", facts:{Estágios:"5","Golpes compatíveis":"2 / 4 / 8 / 16 / 32","Marcadores máximos":"1 / 1 / 2 / 3 / 4"}, sections:[
    ["Natureza da Skill","Esta aptidão ensina coordenação, ritmo e transição entre golpes. Oito Trigramas e técnicas equivalentes continuam sendo Jutsus separados, com ficha, custo, dano e número próprios."],
    ["Estágios","Autoriza Jutsus compatíveis de até 2, 4, 8, 16 ou 32 golpes. Uma técnica de fechamento pode aplicar no máximo 1, 1, 2, 3 ou 4 marcadores."],
    ["Exemplo","Uma técnica de oito golpes causa 30 de dano total e até dois marcadores; não causa oito vezes 30."],
    ["Limites","Não cria ataques ou ações extras e não ensina automaticamente Oito Trigramas."]], related:["impulso-chakra-focal","fechamento-tenketsu-basico"] },
  { id:"byakugan-masterizado", name:"Byakugan Masterizado", category:"Skill · Dōjutsu · Byakugan · Maestria", status:"Aprovada", summary:"Integra a percepção avançada e abre as especializações finais a partir do nível 25.", facts:{Estágios:"5","Nível mínimo":"25",Requisitos:"Aprimorado 5, Visão Avançada 5 e Identificação 5"}, sections:[
    ["Estágios","Nível 1 mantém todas as leituras compradas. Nível 2 acompanha três assinaturas conhecidas. Nível 3 percebe alterações abruptas. Nível 4 recebe +1 situacional apenas contra ocultação visual ou de Chakra, sem acumular. Nível 5 abre as especializações finais."],
    ["Exemplo","Notar uma alteração abrupta avisa que algo mudou; não concede esquiva ou reação gratuita."],
    ["Limites","Não remove o ponto cego nem substitui os requisitos das especializações."]], related:["fechamento-tenketsu-intermediario","juuken-avancado","liberacao-tenketsu-extrema"] },
  { id:"fechamento-tenketsu-intermediario", name:"Fechamento de Tenketsu Intermediário", category:"Skill · Dōjutsu · Byakugan · Jūken", status:"Aprovada", summary:"Amplia o limite para dez marcadores e até 50% de aumento de custo.", facts:{Estágios:"5",Marcadores:"6 / 7 / 8 / 9 / 10","Penalidade máxima":"30% / 35% / 40% / 45% / 50%"}, sections:[
    ["Regra","Mantém 5% por marcador, arredondamento para cima e dura três turnos após o último fechamento. O limite progride de seis a dez."],
    ["Exemplo","Sete marcadores elevam um custo de 40 para 54 Chakra."],
    ["Limites","A execução só aplica a quantidade declarada pelo Jutsu e pela aptidão sequencial; um golpe comum não aplica dez marcadores."]], related:["fechamento-tenketsu-basico","liberacao-tenketsu-extrema"] },
  { id:"juuken-avancado", name:"Jūken Avançado", category:"Skill · Dōjutsu · Byakugan · Jūken", status:"Aprovada", summary:"Libera níveis 1–5 de Penetração Interna para técnicas que declarem essa propriedade.", facts:{Estágios:"5","Penetração máxima":"1 / 2 / 3 / 4 / 5","Dano genérico":"Nenhum"}, sections:[
    ["Regra","Cada estágio libera o nível equivalente de Penetração Interna. A ficha da técnica informa o nível exigido e a consequência interna."],
    ["Exemplo","Uma técnica exige Penetração 3 para provocar choque num órgão protegido. Com estágio 2, ainda causa seu efeito normal, mas não o choque."],
    ["Defesa","Armadura protege do impacto e participa do confronto. Após o acerto, o efeito interno pode atravessar proteção que não bloqueie Chakra."],
    ["Limites","Não acrescenta dano diretamente, não ignora defesa e não cria lesão sem técnica."]], related:["precisao-golpe-interno","byakugan-masterizado"] },
  { id:"liberacao-tenketsu-extrema", name:"Liberação de Chakra por Tenketsu Extrema", category:"Skill · Dōjutsu · Byakugan · Controle", status:"Aprovada", summary:"Usa emissão corporal avançada para remover fechamentos recebidos.", facts:{Estágios:"5",Remoção:"1 / 2 / 3 / reação até 3 / até 5",Custo:"10 Chakra por marcador"}, sections:[
    ["Estágios","Nível 1 remove um marcador com ação principal; nível 2 remove dois; nível 3 remove três e permite movimento autorizado; nível 4 permite reação uma vez por cena para remover até três novos; nível 5 remove até cinco com ação principal e emissão corporal completa."],
    ["Exemplo","Com quatro marcadores e estágio 3, pague 30 Chakra para remover três; um permanece."],
    ["Limites","Não desfaz Fūinjutsu, veneno, dano permanente ou destruição física da rede."]], related:["liberacao-chakra-tenketsu","fechamento-tenketsu-intermediario"] },
  { id:"injecao-chakra-distancia", name:"Injeção de Chakra à Distância", category:"Skill · Dōjutsu · Byakugan · Jūken", status:"Em revisão", summary:"Evolução planejada para aplicar Chakra sobre alvos sem contato; alcance, confronto e interação com Tenketsu ainda serão definidos.", facts:{Estado:"Em revisão",Compra:"Bloqueada"}, sections:[
    ["Pendente","Definir distância, custo, defesa aplicável e se a Skill apenas prepara ou também permite fechamento remoto."],
    ["Limite atual","Não pode ser comprada ou usada até a publicação da ficha aprovada."],
    ["Exemplo","O exemplo final será escrito junto da regra de confronto para impedir interpretação como acerto remoto automático."]], related:["juuken-avancado","impulso-chakra-direto"] },
  { id:"fechamento-tenketsu-avancado", name:"Fechamento de Tenketsu Avançado", category:"Skill · Dōjutsu · Byakugan · Jūken", status:"Em revisão", summary:"Culminação planejada do fechamento de Chakra; quantidade, duração e formas de saída permanecem bloqueadas para balanceamento.", facts:{Estado:"Em revisão",Compra:"Bloqueada"}, sections:[
    ["Pendente","Definir teto de marcadores, penalidade máxima, duração e proteção contra bloqueio absoluto de personagem."],
    ["Limite atual","Não amplia os dez marcadores do estágio intermediário enquanto estiver em revisão."],
    ["Exemplo","A ficha final deverá mostrar custo de Jutsu antes e depois da penalidade e uma forma concreta de recuperação."]], related:["fechamento-tenketsu-intermediario","liberacao-tenketsu-extrema"] },
  { id:"zoom-optico-byakugan", name:"Zoom Óptico", category:"Skill · Dōjutsu · Byakugan · Percepção", status:"Em revisão", summary:"Especialização de longa distância preservada do cadastro antigo; sua escala de vinte níveis será substituída por uma progressão compatível com a árvore atual.", facts:{Estado:"Em revisão","Problema atual":"Cadastro antigo possui 20 estágios",Compra:"Bloqueada"}, sections:[
    ["Pendente","Definir cinco estágios, distância, perda de detalhe e interação com Leitura Sensorial de Médio Alcance."],
    ["Limite atual","Não concede alcance adicional enquanto a nova escala não for aprovada."],
    ["Exemplo","A versão final diferenciará enxergar uma silhueta distante de analisar Chakra ou anatomia nessa distância."]], related:["leitura-sensorial-medio-alcance","byakugan-masterizado"] },
  { id:"liberacao-tenketsu-aprisionado", name:"Liberação de Tenketsu Aprisionado Inicial", category:"Skill · Dōjutsu · Byakugan · Controle", status:"Em revisão", summary:"Ramo médico planejado para reabrir pontos bloqueados em outra pessoa; custo, risco e requisitos médicos ainda serão definidos.", facts:{Estado:"Em revisão",Compra:"Bloqueada"}, sections:[
    ["Pendente","Definir ação, confronto, risco de dano, alcance por toque e dependência de conhecimento médico."],
    ["Limite atual","Detecção de Microlesões identifica o problema, mas não autoriza tratá-lo com esta Skill ainda."],
    ["Exemplo","A ficha final mostrará uma tentativa assistida de reabrir um ponto sem transformar diagnóstico em cura automática."]], related:["deteccao-microlesoes","liberacao-chakra-tenketsu"] }
];
