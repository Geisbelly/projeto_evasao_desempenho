# Diário de desenvolvimento

**Projeto:** Análise da relação entre desempenho acadêmico e evasão no ensino superior utilizando Machine Learning  
**Participantes:** Geisbelly, Maria Antonia e Keven

Este diário documenta as decisões, tentativas, dificuldades e atividades realizadas pelo grupo durante o desenvolvimento do projeto. Cada entrada corresponde a uma sessão real de trabalho e registra o progresso alcançado e os próximos passos definidos.

## Sessão 1 — Definição do problema e seleção da base de dados

**Data:** 22-10-2026

**Participantes:** Geisbelly, Maria Antonia e Keven.

### 1. Objetivo da sessão

Definir o tema do projeto, delimitar o problema a ser investigado e selecionar uma base de dados adequada à aplicação de técnicas de Machine Learning, considerando os requisitos da atividade acadêmica.

### 2. O que foi feito

O grupo discutiu possíveis aplicações de Machine Learning na área da educação e decidiu investigar a relação entre o desempenho acadêmico dos estudantes e a evasão no ensino superior.

A proposta inicial foi estruturada em torno de duas questões complementares: compreender a relação entre os indicadores de desempenho acadêmico e a situação final dos estudantes; e avaliar se modelos de Machine Learning conseguem utilizar essas informações para prever a situação acadêmica dos alunos.

Após a definição do tema, foi identificada a base **Predict Students' Dropout and Academic Success**, disponibilizada pelo repositório UCI Machine Learning Repository. A base foi selecionada como principal candidata para o desenvolvimento do projeto por apresentar dados relacionados ao contexto acadêmico e uma variável que identifica três possíveis situações dos estudantes: evasão (*Dropout*), permanência com matrícula (*Enrolled*) e conclusão do curso (*Graduate*).

No mesmo dia, a escolha da base foi comunicada pessoalmente ao docente durante a aula e aprovada. O grupo confirmou que a base era exclusiva para o projeto. Também foi feita a primeira execução dos experimentos.

Também foram identificadas fontes complementares para fundamentar a contextualização do problema, incluindo dados e indicadores educacionais disponibilizados pelo Ministério da Educação e pelo Instituto Nacional de Estudos e Pesquisas Educacionais Anísio Teixeira (INEP).

### 3. O que tentamos

- Explorar possibilidades de temas relacionados à aplicação de Machine Learning na educação.
- Identificar um problema que permitisse combinar análise exploratória de dados e construção de modelos preditivos.
- Buscar uma base com quantidade de registros e atributos compatível com os requisitos da atividade.
- Identificar fontes institucionais que pudessem auxiliar na fundamentação teórica e contextualização do problema.
- Planejar uma abordagem que permitisse comparar modelos de classificação e investigar a contribuição dos indicadores de desempenho acadêmico.

### 4. Dificuldades e pontos de atenção

Nesta etapa de planejamento, foram identificados alguns pontos que precisarão ser verificados antes do início da modelagem:

- **Disponibilidade e adequação dos dados:** será necessário consultar a documentação da base para compreender o significado das variáveis, os períodos aos quais elas se referem e sua adequação à pergunta de pesquisa.
- **Requisitos da atividade:** será necessário conferir os critérios mínimos de quantidade de registros e atributos e verificar se a base já foi utilizada nas aulas. A escolha foi comunicada ao professor, aprovada e confirmada como exclusiva para o grupo.
- **Compatibilidade entre fontes:** as fontes complementares possuem estruturas, populações e níveis de agregação que podem ser diferentes dos dados da base principal. Portanto, não será possível presumir que possam ser combinadas diretamente.
- **Definição do cenário preditivo:** será necessário distinguir as variáveis disponíveis no ingresso das informações acadêmicas observadas posteriormente, evitando utilizar informações que não estariam disponíveis no momento em que a previsão seria realizada.
- **Interpretação dos resultados:** a existência de associação entre desempenho e evasão não significa, necessariamente, que um fator cause o outro. A análise deverá considerar essa limitação.

### 5. Decisões e justificativas do grupo

**Decisão 1 — Trabalhar com evasão e desempenho acadêmico no ensino superior.**

O grupo escolheu esse tema por permitir investigar um problema educacional relevante e aplicar técnicas de análise de dados e classificação. A proposta também possibilita comparar diferentes modelos e avaliar se indicadores acadêmicos contribuem para a identificação de estudantes em diferentes situações acadêmicas.

**Decisão 2 — Utilizar a base UCI Predict Students' Dropout and Academic Success como fonte principal.**

A base foi escolhida como fonte principal por reunir informações de estudantes do ensino superior e uma variável de situação acadêmica com três categorias. A escolha foi comunicada pessoalmente ao professor em 22/10/2026 e aprovada; o grupo confirmou que a base era exclusiva para o projeto. A documentação oficial ainda deve ser consultada para conferir o significado e o momento das variáveis.

**Decisão 3 — Investigar a contribuição do desempenho do primeiro semestre.**

O grupo definiu como proposta comparar dois cenários de previsão:

- **Cenário A:** utilizar informações disponíveis no ingresso ou no início da trajetória acadêmica, conforme as variáveis efetivamente documentadas na base.
- **Cenário B:** acrescentar indicadores de desempenho do primeiro semestre, desde que a documentação confirme sua disponibilidade e sua correspondência com as variáveis selecionadas.

Essa comparação permitirá investigar se a inclusão de informações do primeiro semestre melhora o desempenho preditivo dos modelos. A análise deverá considerar que os dois cenários representam momentos diferentes da trajetória acadêmica.

**Decisão 4 — Comparar diferentes famílias de modelos.**

O planejamento prevê a avaliação de pelo menos quatro abordagens: Regressão Logística, Árvore de Decisão, um modelo de ensemble, como Random Forest, e um quarto modelo de livre escolha. A comparação permitirá analisar diferenças de desempenho entre métodos lineares, modelos baseados em árvores e outras abordagens de classificação.

**Decisão 5 — Priorizar a qualidade da avaliação, e não apenas a acurácia.**

Como as três situações acadêmicas podem apresentar quantidades diferentes de estudantes, o grupo pretende avaliar métricas como macro-F1, acurácia balanceada e recall da classe *Dropout*, além da matriz de confusão. Também está previsto o uso de validação cruzada para comparar modelos e de um conjunto de teste separado para a avaliação final.

**Decisão 6 — Manter as fontes complementares separadas da base de treinamento nesta etapa.**

Foram identificadas fontes institucionais, como a Plataforma Nilo Peçanha e os dados do Censo da Educação Superior e dos Indicadores de Fluxo do Ensino Superior do INEP. Inicialmente, essas fontes serão consideradas para contextualização e fundamentação do problema. Uma eventual integração dependerá da verificação de compatibilidade entre as variáveis, os períodos e as unidades de análise.

### 6. Próximos passos

1. Conferir os critérios técnicos da atividade e verificar se a base já foi utilizada nas aulas.
2. Consultar a documentação oficial e verificar o significado das variáveis e da variável-alvo.
3. Carregar os dados e realizar a exploração inicial.
4. Verificar dimensões, tipos de dados, valores ausentes, duplicidades e distribuição das classes.
5. Identificar quais variáveis representam informações disponíveis no ingresso e quais correspondem ao desempenho do primeiro semestre.
6. Definir a preparação dos dados e os critérios de avaliação dos modelos.
7. Implementar os experimentos, registrar os resultados reais e documentar as decisões tomadas durante a execução.

---

## Sessão 2 — Revisão da primeira versão, correção da avaliação e resultados

**Data:** 30-11-2026

**Participantes:** Geisbelly.

### 1. Objetivo da sessão

Revisar o repositório contra o enunciado antes da entrega (07/12), corrigir o que não atendia e preencher o relatório com os resultados reais.

### 2. Ponto de partida

Já existia uma primeira execução do script, feita em 22/10 e agora guardada em `results/versao_1/`: 4 modelos × 2 cenários, com o cenário B (ingresso + 1º semestre) bem acima do A. Mas o relatório ainda tinha a seção de resultados inteira em branco, e o notebook nunca tinha sido executado.

### 3. O que deu errado na primeira versão

- **O teste era usado 8 vezes.** O script avaliava os 8 modelos no conjunto de teste. O enunciado pede que o teste seja usado uma vez só. Se escolhêssemos o modelo olhando esses números, o teste viraria mais uma validação, e o resultado final ficaria otimista.
- **`Marital status` ficava de fora sem aviso.** Na base, a coluna se chama `Marital Status`, com S maiúsculo. A lista de atributos de ingresso usava o nome errado, e o filtro `if c in X.columns` descartava a coluna sem dar erro. O cenário A tinha 23 atributos em vez de 24.
- **Códigos tratados como números.** `Course`, `Application mode`, `Mother's occupation` e outros 6 atributos são códigos (o curso 9500, por exemplo), mas entravam como quantidade e eram padronizados. Para a Regressão Logística e o SVM, isso cria uma ordem que não existe.
- **Nota zero.** Explorando a nota do 1º semestre, apareceu um pico em 0 (718 alunos) e praticamente nada entre 0 e 10. Nenhum desses 718 tem disciplina aprovada, e 79% deles evadiram. O zero quer dizer "sem nota", e a primeira versão o tratava como a nota mais baixa da escala.
- **Árvore e SVM sem ajuste.** Só a Regressão Logística e a Random Forest tinham busca de hiperparâmetros. A árvore sem limite decorava o treino (macro-F1 de 0,57 no cenário B).

### 4. O que mudamos e por quê

- **Avaliação:** toda comparação (entre modelos e entre cenários) passou para a validação cruzada no treino. O modelo final é o de maior macro-F1 na validação, escolhido antes da avaliação final da versão atual; só ele foi avaliado nessa etapa no teste. Porém, a mesma divisão de teste já tinha sido consultada nos oito modelos da versão 1, então o resultado atual não é totalmente independente do histórico do projeto. Os dois cenários usam as mesmas partições, permitindo comparar A e B partição a partição.
- **Preparação:** corrigimos o nome `Marital Status`, aplicamos one-hot nos 9 atributos codificados (categorias com menos de 10 alunos agrupadas) e transformamos a nota 0 em ausente, com mediana mais indicador "sem nota".
- **Busca de hiperparâmetros nos quatro modelos.** Para a árvore, `max_depth` e `min_samples_leaf`; para o SVM, `C` e `gamma`. Tiramos `probability=True` do SVM, que só deixava o treino mais lento e não era usado.
- **Notebook:** reescrito na ordem exploração → preparação → modelos → teste, importando as funções do script para os números serem os mesmos.

### 5. Resultados

- **Validação cruzada, cenário B:** Random Forest 0,695, SVM 0,685, Regressão Logística 0,684 e Árvore 0,628 de macro-F1. As três primeiras ficam empatadas dentro do desvio (cerca de 0,02).
- **Ganho do 1º semestre:** cerca de +0,10 de macro-F1 em todos os modelos e em todas as partições (menor ganho: +0,067).
- **Comparação com a versão 1:** a Regressão Logística e o SVM ganharam cerca de +0,05 no cenário A, principalmente pelo one-hot. A árvore ganhou +0,06 no cenário B com o ajuste. A Random Forest quase não mudou.
- **Teste na versão atual:** Random Forest no cenário B, com macro-F1 de 0,670, acurácia de 0,727 e recall de *Dropout* de 0,673. Essa divisão já havia sido avaliada na versão 1. *Enrolled* é a classe mais difícil (F1 de 0,46).
- **Sensibilidade, depois do teste e só com validação cruzada** (`notebooks/02_analise_sensibilidade.ipynb`):
  - Sem `Tuition fees up to date` e `Debtor`, o macro-F1 cai de 0,02 a 0,05, mas o ganho do 1º semestre continua (+0,11 a +0,12). Não trocamos o modelo final, porque escolher de novo depois de ver o teste seria usá-lo duas vezes.
  - SVM com grade maior (C de 1 a 100): o melhor continuou sendo C=3, agora no meio da grade. A grade original não estava limitando.

### 6. Pontos em aberto

- Continuamos sem saber em que momento `Tuition fees up to date` e `Debtor` foram registrados. A análise de sensibilidade mediu o efeito (cerca de 0,03 de macro-F1), e o relatório registra isso como limitação.
- A validação cruzada usada para ajustar e escolher modelos não é aninhada; o relatório deve registrar que as médias podem estar otimistas.
- Ainda falta confirmar se essa base foi utilizada como exemplo ou conteúdo nas aulas, conforme a restrição do enunciado.

### 7. Próximos passos

1. Conferir se a base foi utilizada como exemplo ou conteúdo nas aulas e se as datas e os participantes registrados estão corretos.
2. Revisar com o grupo o relatório e as decisões desta sessão.
3. Preparar a apresentação de 12/12: o problema, a decisão mais difícil (corrigir a avaliação e explicitar a consulta histórica do teste) e os resultados.


## Sessão 3 — Revisão do grupo, apresentação e conferência final

**Data:** 30-11-2026

**Participantes:** Geisbelly e Keven.

### 1. Objetivo da sessão

Incorporar a revisão do Keven, montar a apresentação de 12/12 e conferir o repositório inteiro contra o enunciado antes da entrega de 07/12.

### 2. O que foi feito

- **Revisão do Keven (PR #1):** o relatório e o diário passaram a dizer com clareza que a divisão de teste já tinha sido consultada na versão 1 e que a validação cruzada não é aninhada. Também entraram a data em que a base foi apresentada ao professor (22/10) e um intervalo por bootstrap para o macro-F1 do teste.
- **Apresentação** em `docs/`, publicada no GitHub Pages. Tem 26 slides, com os dados, o tratamento, a decisão sobre o teste, os resultados, os desafios e um apêndice sobre o repositório. O slide 18 é um simulador que calcula a previsão no navegador.
- **Simulação de uso** (`docs/uso.html`): a coordenação escolhe o curso e quantos alunos consegue atender, chama os de maior risco e depois confere quantos evadiram de fato.
- **Conferência final:** revisamos números, datas e nomes em todos os arquivos e corrigimos o que estava diferente.

### 3. O que tentamos e o que deu errado

- **O envio da apresentação foi recusado.** O PR de revisão tinha sido juntado ao `main` enquanto a apresentação era feita. Refizemos os commits sobre a versão nova e geramos os números de novo, para a apresentação mostrar o texto revisado.
- **O bootstrap não tinha código.** O relatório citava o intervalo de 0,636 a 0,701, mas nada no repositório fazia essa conta. Escrevemos `src/bootstrap_teste.py`, que reamostra as 885 previsões já salvas. O resultado foi 0,636 a 0,702, e o relatório foi corrigido.
- **A Random Forest não repetia o resultado.** O notebook 02 mostrava 0,663 e o CSV mostrava 0,662. Rodando de novo, mudava também o cenário A. Com `n_jobs=-1`, a floresta soma as probabilidades das árvores em paralelo, numa ordem que varia. A diferença é de 1e-16, mas troca a classe quando há empate. Com `n_jobs=1`, duas execuções seguidas deram o mesmo arquivo.
- **Sobraram frases dizendo que o teste foi usado uma vez só**, o que contradizia a ressalva da versão 1. Estavam no relatório, no aviso do `final_test.json` e no notebook 02.
- **Nome e data diferentes entre os arquivos.** Aparecia "Kevin" em alguns lugares e "Keven" em outros. A primeira execução aparecia como 22/10 em uns arquivos e 26/10 em outros. O 26/10 era só a data do primeiro commit.
- **O download da base na UCI caiu no meio** (`IncompleteRead`) ao gerar os dados da apresentação. Não era erro de código: bastou rodar de novo.
- **A apresentação não cabia em 10 minutos.** Somando o tempo de cada slide, só até o slide 20 já dava 18 minutos. Vários slides também estouravam o espaço (títulos em duas linhas, tabelas e o terminal) e foram ajustados um a um.

### 4. Decisões e justificativas

- **Random Forest com `n_jobs=1` só na análise de sensibilidade.** No `run_experiments.py` não mexemos, porque mudar o modelo final obrigaria a avaliar no teste de novo. O relatório (§4.6) avisa que, rodando o script principal outra vez, o macro-F1 da floresta pode variar na terceira casa decimal.
- **Demo com a Regressão Logística, não com a Random Forest.** Os pesos de uma regressão cabem num arquivo pequeno e a conta é fácil de refazer em JavaScript. As duas empataram na validação (0,684 contra 0,695). A página confere 25 alunos contra o scikit-learn.
- **Simulação de uso sem o teste.** A página usa os alunos do treino, com o risco calculado por validação cruzada, para que "o que aconteceu" não fique inflado nem consulte o teste de novo. Comparamos com uma regra simples, chamar quem não aprovou nenhuma disciplina: com o mesmo número de chamados (582), a regra encontra 460 evadidos e o modelo, 554 (RELATORIO §6).
- **Versão de 10 minutos dentro da apresentação** (tecla C ou `?curto` no endereço): 12 slides com o problema, a decisão mais difícil e o resultado, somando 9min45. Os outros slides continuam lá para as perguntas.

### 5. Pontos em aberto

- Ainda falta confirmar que a base não foi usada como exemplo ou conteúdo nas aulas.
- Falta a Maria Antonia revisar o relatório e a apresentação.

### 6. Próximos passos

1. Confirmar com o professor que a base não foi usada em aula.
2. Ensaiar a versão de 10 minutos com o grupo e dividir quem fala cada parte.
3. Entregar o link do repositório no Canvas até 07/12.
