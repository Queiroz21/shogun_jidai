# Corrida Ninja · piloto local

**Estado:** aprovada para teste; sem publicação no Firebase.

## Bloco de transferência

- **Nome / ID:** Corrida Ninja, `proposta-corrida-shinobi` (ID local de prévia; ID definitivo a conferir).
- **Texto anterior:** a prévia anterior se chamava Corrida Shinobi e saía diretamente de Condicionamento. Não substitui Jogo de Pés nem Recuperação de Fôlego.
- **Regra aprovada para teste:** uma passiva aumenta em um turno o limite de corrida consecutiva por estágio. A base sem a Skill é um turno. A distância normal do personagem determina o deslocamento: andar ×1, saltos encadeados ×2, correr ×3. Escolha um modo por turno, sem acumular multiplicadores. A corrida continua ao escalar objetos ou superfícies transitáveis e mudar de terreno: essas transições não cancelam o ritmo nem o contador e não obrigam a trocar para saltos. Obstáculos sem passagem continuam intransponíveis por esse trajeto. Na corrida máxima em combate, teste abrir mão do ataque, mantendo a reação. Ao atingir o limite, faça um turno sem correr nem usar saltos encadeados antes de retomar.
- **Cinco estágios:** 1 = 2 turnos; 2 = 3; 3 = 4; 4 = 5; 5 = 6.
- **Vínculo / dependências:** Físico → Aprimoramentos Físicos (`aprimoramento_fisico`) → Condicionamento (`proposta-condicionamento`, nó-guia local) → Caminhada Ninja → Corrida Ninja. Requisito: Caminhada Ninja no nível 3. O ID local da corrida foi mantido.
- **Custo:** sem ativação própria; mantém o custo de deslocamento do piloto. Custo de aquisição em pontos de Skill a conferir.
- **Arquivos / coleções:** `docs/mapa-arvore-skills.html` (visualização Proposta) e este documento. Arquivo e documento definitivos a conferir. Sem alterações em Firestore, GitHub ou jogo publicado.
- **Pendências:** testar o gasto de Vigor e a economia de ações, confirmar se bônus de alcance de Jogo de Pés entram na base multiplicada e definir custo de compra. Possível dificuldade de esquiva e vantagem do adversário por ângulo são hipóteses, sem bônus ou penalidade no piloto.

## Outras perks de Condicionamento

| Perk / ID local | Texto anterior | Decisão para o mapa de teste | Cinco estágios | Dependências | Custo |
| --- | --- | --- | --- | --- | --- |
| Caminhada Ninja / `proposta-caminhada-ninja` | Não havia perk separada. | Nova perk de deslocamento em ritmo de caminhada (referência ×1 no piloto). | Efeitos dos estágios 1 a 5 a definir. | Filha direta de Condicionamento. O nível 3 libera Corrida Ninja. | A conferir. |
| Saltos Encadeados / `proposta-saltos-encadeados` | Existia apenas como modo de deslocamento no piloto. | Nova perk em rota própria. Mantém a referência de teste ×2 com apoios e aterrissagem viáveis. | Efeitos dos estágios 1 a 5 a definir. | Filha direta de Condicionamento, sem exigência de Caminhada Ninja ou Corrida Ninja. | A conferir. |

**Arquivos / coleções:** `docs/mapa-arvore-skills.html` (visão Proposta) e este documento. IDs definitivos e destino no Firebase a conferir.  
**Pendências:** definir benefícios por estágio, custos e se comprar cada perk libera o modo avançado ou apenas o aprimora. O movimento básico não foi alterado no piloto.

## Casos de teste

1. **Multiplicadores:** distância normal de 4 casas resulta em 4 / 8 / 12 casas. Não combinar corrida e salto para multiplicar de novo.
2. **Troca de terreno:** no estágio 2, atravessar chão → muro escalável → telhado em 3 turnos preserva os 3 turnos de corrida e o ×3; o quarto turno é de recuperação. O teste não concede vantagem por ângulo.
3. **Reserva:** num trajeto reto de 12 casas a 2 VIG por casa, um turno custa 24 VIG; três custam 72. Com 60 VIG, apenas dois percursos completos são possíveis, ainda que o fôlego permita três. Anotar se a reserva limita antes da Skill.
