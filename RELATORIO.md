# Predição da evasão no ensino superior: relação com desempenho acadêmico e modelos de Machine Learning

**Disciplina:** Projeto Prático — Machine Learning  
**Turma:** 16938  
**Período letivo:** 2026/2  
**Integrantes:** Geisbelly, Maria Antonia e Keven  
**Data:** 30-11-2026

## Resumo

Este trabalho investiga se o desempenho acadêmico no primeiro semestre acrescenta capacidade preditiva à identificação de estudantes que evadem (*Dropout*), permanecem matriculados (*Enrolled*) ou concluem o curso (*Graduate*). Foi utilizada a base *Predict Students' Dropout and Academic Success* (UCI Machine Learning Repository), com 4.424 estudantes e 36 atributos. Foram comparados dois cenários de previsão: (A) apenas informações disponíveis no ingresso e (B) ingresso acrescido dos indicadores do primeiro semestre. Quatro modelos foram treinados, todos com busca de hiperparâmetros: Regressão Logística, Árvore de Decisão, Random Forest e SVM. A comparação foi feita por validação cruzada estratificada em 5 partições, com macro-F1 como métrica principal. Na versão atual, o teste foi avaliado apenas no modelo final; entretanto, a mesma divisão já havia sido avaliada nos oito modelos da versão 1, de modo que a medida final não é totalmente independente do histórico do projeto. A inclusão do primeiro semestre aumentou o macro-F1 em cerca de 0,10 em todos os modelos e partições (de 0,59 para 0,70 no melhor modelo). O modelo final, uma Random Forest no cenário B, obteve macro-F1 de 0,670 e recall de 0,673 para a classe *Dropout* no teste. Um bootstrap das previsões já registradas estimou intervalo de 95% de 0,636 a 0,702 para o macro-F1, condicionado a esse modelo e a essas previsões. A classe mais difícil foi *Enrolled* (F1 de 0,46). Uma análise de sensibilidade, feita só com validação cruzada, mostrou que retirar os atributos financeiros de registro incerto reduz o macro-F1 em 0,02 a 0,05, mas mantém o ganho do primeiro semestre. Os resultados indicam associação forte entre o desempenho inicial e a situação posterior, mas não demonstram causalidade, e a base se refere a uma única instituição.

**Palavras-chave:** evasão acadêmica; ensino superior; desempenho acadêmico; Machine Learning; classificação.

## 1. Introdução

A evasão no ensino superior constitui um desafio para estudantes e instituições de ensino, com possíveis consequências para a trajetória acadêmica, o planejamento institucional e a continuidade da formação. Compreender os fatores associados à permanência e à conclusão dos cursos pode contribuir para o desenvolvimento de estratégias de acompanhamento e apoio aos estudantes.

Nesse contexto, técnicas de Machine Learning podem ser utilizadas para identificar padrões nos dados acadêmicos e estimar a situação de estudantes a partir de características observadas. Entretanto, a capacidade preditiva de um modelo não significa que ele compreenda integralmente a trajetória individual de cada estudante, tampouco que consiga explicar as causas da evasão.

O desempenho acadêmico inicial é uma dimensão relevante para investigação, pois pode estar associado à adaptação à vida universitária, à progressão curricular e à situação acadêmica posterior. Ainda assim, essa relação deve ser analisada considerando outros fatores disponíveis nos dados e reconhecendo que o desempenho, isoladamente, não explica todos os motivos que levam um estudante a interromper seus estudos.

Diante disso, este trabalho investiga a relação entre indicadores acadêmicos do primeiro semestre e a situação acadêmica dos estudantes, comparando modelos de classificação e avaliando se a inclusão dessas informações melhora o desempenho preditivo em relação a um cenário baseado em características disponíveis no ingresso.

## 2. Problema de pesquisa e objetivos

### 2.1 Problema de pesquisa

A identificação de padrões associados à evasão pode contribuir para compreender a trajetória acadêmica dos estudantes. Entretanto, é necessário avaliar se os indicadores de desempenho do primeiro semestre acrescentam informações úteis à previsão da situação acadêmica posterior e se essa contribuição se mantém quando diferentes modelos de Machine Learning são comparados.

### 2.2 Pergunta de pesquisa

**Qual é a relação entre o desempenho acadêmico no primeiro semestre e a situação acadêmica posterior dos estudantes do ensino superior, e até que ponto os indicadores desse período acrescentam capacidade preditiva aos modelos de Machine Learning?**

### 2.3 Objetivo geral

Desenvolver e comparar modelos de classificação para analisar a situação acadêmica dos estudantes do ensino superior e avaliar a contribuição preditiva dos indicadores de desempenho do primeiro semestre.

### 2.4 Objetivos específicos

- Examinar a estrutura, a qualidade e a distribuição dos dados disponíveis.
- Descrever a distribuição das categorias de situação acadêmica.
- Investigar diferenças descritivas nos indicadores de desempenho do primeiro semestre entre estudantes que evadiram, permaneceram matriculados ou concluíram o curso.
- Comparar um cenário de previsão baseado em informações disponíveis no ingresso com outro que também utiliza indicadores acadêmicos do primeiro semestre.
- Treinar e comparar quatro modelos de classificação.
- Ajustar os hiperparâmetros dos modelos.
- Avaliar os modelos por meio de validação cruzada e de um conjunto de teste reservado.
- Discutir os resultados, as limitações metodológicas e os riscos associados ao uso de previsões no contexto educacional.

## 3. Base de dados

### 3.1 Fonte principal

Foi utilizada a base *Predict Students' Dropout and Academic Success*, do UCI Machine Learning Repository (ID 697), obtida pelo pacote `ucimlrepo`.

A base contém **4.424 estudantes e 36 atributos preditores**, todos numéricos, além da variável-alvo com três categorias:

| Classe | Estudantes | Proporção |
|---|---|---|
| Graduate (concluiu) | 2.209 | 49,9% |
| Dropout (evadiu) | 1.421 | 32,1% |
| Enrolled (continua matriculado) | 794 | 17,9% |

Os atributos se dividem em: características do ingresso e socioeconômicas (curso, modo e ordem de candidatura, qualificação anterior, nota de admissão, idade, estado civil, nacionalidade, qualificação e profissão dos pais, bolsa, dívida, mensalidade em dia), indicadores macroeconômicos (desemprego, inflação, PIB) e desempenho curricular no 1º e no 2º semestre (disciplinas creditadas, inscritas, avaliadas, aprovadas, nota média e sem avaliação).

**Fonte oficial:** [UCI Machine Learning Repository — Predict Students' Dropout and Academic Success](https://archive.ics.uci.edu/dataset/697/predict+students+dropout+and+academic+success).

### 3.2 Justificativa da escolha

A base atende aos requisitos quantitativos informados: tem mais de 1.000 linhas (4.424) e mais de 6 atributos (36). Ela também tem relação direta com o problema de pesquisa, porque traz informações de estudantes do ensino superior, uma variável-alvo com três categorias e indicadores acadêmicos separados por semestre. Essa separação é o que permite comparar o que se sabe no ingresso com o que se sabe depois do primeiro semestre. Conforme o registro do grupo, a escolha foi comunicada pessoalmente ao docente em 22/10/2026, aprovada, e a exclusividade da base foi confirmada. Ainda é necessário verificar se essa base já havia sido utilizada como exemplo ou conteúdo nas aulas, conforme a restrição do enunciado.

### 3.3 Limitações da fonte

Os dados referem-se a uma instituição de ensino superior de Portugal. Portanto, os padrões encontrados podem refletir características específicas dessa instituição, de seus estudantes e de seu contexto educacional.

Os resultados não devem ser generalizados automaticamente para instituições brasileiras ou para outras populações. A aplicação em contextos diferentes exigiria avaliação com dados representativos desses contextos.

### 3.4 Fontes complementares para contextualização

Como apoio à contextualização do problema, foram identificadas fontes institucionais brasileiras:

- **INEP — Indicadores de Fluxo da Educação Superior:** informações relacionadas à trajetória dos estudantes no ensino superior.
- **INEP — Censo da Educação Superior:** dados sobre instituições, cursos, matrículas e outras dimensões do ensino superior brasileiro.
- **Plataforma Nilo Peçanha:** indicadores relacionados à Rede Federal de Educação Profissional, Científica e Tecnológica.

Essas fontes servem apenas para contextualização e não foram usadas no treinamento, porque as variáveis, as populações e as unidades de análise não são compatíveis com a base principal.

## 4. Metodologia

### 4.1 Abordagem geral

Estudo quantitativo de classificação supervisionada multiclasse, com alvo `Dropout`, `Enrolled` ou `Graduate`. As etapas foram: exploração, preparação, definição dos cenários, divisão treino/teste, busca de hiperparâmetros com validação cruzada, escolha do modelo final, avaliação desse modelo no teste e interpretação.

O trabalho está em `notebooks/01_analise_e_modelagem.ipynb` (exploração, modelagem e teste final) e `notebooks/02_analise_sensibilidade.ipynb` (verificações feitas depois do teste, só com validação cruzada). As funções de preparação e de modelagem ficam em `src/run_experiments.py`, que o notebook importa, então os dois produzem os mesmos números. As tabelas geradas ficam em `results/`.

### 4.2 Análise exploratória

A exploração verificou tipos, ausentes, duplicatas, distribuição do alvo e diferenças descritivas entre as classes. Os principais achados estão na seção 5.1 e orientaram as decisões de preparação. Conforme o notebook, essa exploração descritiva foi feita antes da divisão e incluiu a base completa, inclusive os registros que depois ficaram no teste. Portanto, o teste não permaneceu completamente intocado para análise descritiva, embora as métricas de teste não tenham orientado a seleção na versão atual.

### 4.3 Definição dos cenários de previsão

**Cenário A — ingresso (24 atributos):** características conhecidas na matrícula, mais os três indicadores macroeconômicos.

**Cenário B — ingresso + primeiro semestre (30 atributos):** os 24 do cenário A mais os 6 indicadores curriculares do 1º semestre.

**Controle de vazamento:** os 6 atributos do **2º semestre foram excluídos dos dois cenários**. O objetivo é prever cedo o bastante para que um eventual apoio ao estudante ainda faça diferença. Com o 2º semestre, a previsão chegaria tarde e ficaria artificialmente fácil.

Há um atributo de risco que foi mantido: **`Tuition fees up to date`** (mensalidade em dia). A documentação não informa em que momento ele foi registrado. Se foi registrado no fim do curso, carrega informação do futuro. Ele foi mantido por ser plausível como informação de matrícula, e essa incerteza está registrada nas limitações.

### 4.4 Preparação dos dados

| Decisão | Justificativa |
|---|---|
| Nenhuma imputação de ausentes reais | A base não tem valores ausentes (verificado). |
| Nota 0 do 1º semestre tratada como ausente, preenchida com a mediana do treino e acompanhada de uma coluna indicadora "sem nota" | Os 718 estudantes com nota 0 não têm nenhuma disciplina aprovada, e quase não existem notas entre 0 e 10 (apenas 1 caso). O zero significa "sem nota", não uma nota baixa na escala 0–20. Mantido como número, ele distorceria os modelos lineares. |
| 9 atributos codificados (estado civil, modo de candidatura, curso, qualificação anterior, nacionalidade, qualificação e profissão dos pais) convertidos com **one-hot** | São códigos sem ordem nem distância (o curso 9500 não é "maior" que o 9147). Tratados como número, induziriam relações falsas na Regressão Logística e no SVM. |
| Categorias com menos de 10 estudantes no treino agrupadas como "infrequente" | 97,5% dos estudantes têm a mesma nacionalidade, e vários códigos de profissão têm poucos casos. O agrupamento evita colunas quase vazias. |
| Padronização (média 0, desvio 1) dos atributos numéricos | A Regressão Logística e o SVM são sensíveis à escala. As árvores não são afetadas. |
| `class_weight="balanced"` em todos os modelos | Compensa o desbalanceamento das classes, para que *Enrolled* (18%) não seja ignorada. |
| Toda a preparação dentro de `Pipeline` + `ColumnTransformer` | Medianas, médias, desvios e categorias são calculados só com a parte de treino de cada partição, sem vazamento para a validação nem para o teste. |

### 4.5 Modelos e busca de hiperparâmetros

Foram avaliados quatro modelos, **todos com busca de hiperparâmetros** (`GridSearchCV`, critério macro-F1):

| Modelo | Papel exigido | Grade de busca | Configurações |
|---|---|---|---|
| Regressão Logística | linear | `C` ∈ {0,01; 0,1; 1; 10} | 4 |
| Árvore de Decisão | árvore | `max_depth` ∈ {3, 5, 8, sem limite} × `min_samples_leaf` ∈ {1, 10, 30} | 12 |
| Random Forest | conjunto | `n_estimators` ∈ {200, 400} × `max_depth` ∈ {sem limite, 10, 20} × `min_samples_leaf` ∈ {1, 3} | 12 |
| SVM (kernel RBF) | escolha livre | `C` ∈ {0,3; 1; 3} × `gamma` ∈ {scale; 0,01} | 6 |

### 4.6 Divisão dos dados e validação

- **Divisão única** treino/teste estratificada, 80/20 (3.539 / 885 estudantes), `random_state=42`. É a mesma divisão para os dois cenários, então os estudantes do teste são os mesmos.
- **Validação cruzada** estratificada em 5 partições, embaralhadas com semente fixa, só no treino. As partições são as mesmas para todos os modelos e cenários, o que permite comparar A e B partição a partição.
- **Escolha do modelo final:** maior macro-F1 médio na validação cruzada, antes da avaliação final do teste nesta versão. A mesma divisão já havia sido avaliada na versão 1, conforme a ressalva abaixo.
- **Avaliação final na versão atual:** só o modelo final foi avaliado no teste, após o reajuste com todo o treino. Contudo, a mesma divisão de teste já havia sido avaliada nos oito modelos da versão 1; a métrica atual não deve ser apresentada como inteiramente independente.

**Reprodutibilidade da Random Forest.** Mesmo com `random_state=42`, a Random Forest com `n_jobs=-1` soma as probabilidades das árvores em paralelo, em ordem que muda entre execuções. As diferenças são da ordem de 1e-16, mas trocam a classe prevista quando duas classes empatam, e o macro-F1 pode variar na terceira casa decimal ao rodar `src/run_experiments.py` de novo. Os números deste relatório são os salvos em `results/`. Na análise de sensibilidade (`src/analise_sensibilidade.py`) a floresta usa `n_jobs=1`, e duas execuções seguidas produzem o mesmo arquivo.

**Validação cruzada não aninhada.** As mesmas cinco partições são usadas tanto para escolher os hiperparâmetros (`GridSearchCV`) quanto para apresentar as médias de macro-F1 e escolher entre modelos/cenários. Como não há uma camada externa independente, essas médias podem estar otimistas devido à seleção. A comparação entre A e B usa partições pareadas e é consistente entre os modelos, mas não elimina esse viés.

**Histórico do teste.** Na primeira execução (22/10, resultados guardados em `results/versao_1/`), os 8 modelos (4 modelos × 2 cenários) foram avaliados na mesma divisão de teste, e só dois tinham busca de hiperparâmetros. Na versão atual, as comparações passaram para a validação cruzada e apenas o modelo final foi novamente avaliado no teste. Assim, houve uma avaliação final na versão atual, mas o conjunto de teste já havia sido observado anteriormente e não pode ser tratado como totalmente independente ao longo do projeto. A comparação entre versões está na seção 5.3.

### 4.7 Métricas de avaliação

- **Macro-F1 (métrica principal):** média do F1 das três classes, todas com o mesmo peso. Foi escolhida porque as classes são desbalanceadas, e a acurácia poderia ficar alta acertando só *Graduate*.
- **Recall de `Dropout`:** proporção dos evadidos que o modelo encontra. É a classe de maior interesse para uma ação de apoio.
- **Precisão e recall por classe, acurácia, acurácia balanceada e matriz de confusão** no teste.

## 5. Resultados e análise

### 5.1 Resultados da análise exploratória

- 4.424 estudantes, 36 atributos numéricos, **sem valores ausentes e sem linhas duplicadas**.
- Classes desbalanceadas: 49,9% Graduate, 32,1% Dropout e 17,9% Enrolled.
- **Nota zero:** 718 estudantes têm nota 0 no 1º semestre, e nenhum deles tem disciplina aprovada. Desses, 570 (79%) evadiram. Entre os 3.706 com nota maior que zero, só 23% evadiram.
- **Médias por classe:**

| Indicador | Dropout | Enrolled | Graduate |
|---|---|---|---|
| Disciplinas aprovadas no 1º sem. | 2,55 | 4,32 | 6,23 |
| Nota média no 1º sem. (com zeros) | 7,26 | 11,13 | 12,64 |
| Mensalidade em dia (proporção) | 0,68 | 0,95 | 0,99 |
| Devedor (proporção) | 0,22 | 0,11 | 0,05 |
| Bolsista (proporção) | 0,09 | 0,16 | 0,38 |
| Idade no ingresso (anos) | 26,1 | 22,4 | 21,8 |
| Nota de admissão | 125,0 | 125,5 | 128,8 |

- O desempenho no 1º semestre separa bem as classes. A nota de admissão quase não separa (125 contra 129).
- A idade é assimétrica (mediana de 20 anos, máximo de 70), e quem evade entra mais velho.
- *Enrolled* fica entre as outras duas classes em quase todos os indicadores, o que já indicava que seria a mais difícil de prever.

### 5.2 Comparação dos modelos (validação cruzada, só treino)

| Cenário | Modelo | Macro-F1 (média ± desvio, 5 partições) | Melhores hiperparâmetros |
|---|---|---|---|
| B — ingresso + 1º sem. | **Random Forest** | **0,695 ± 0,015** | `n_estimators=400`, `max_depth=20`, `min_samples_leaf=1` |
| B — ingresso + 1º sem. | SVM | 0,685 ± 0,020 | `C=3`, `gamma=scale` |
| B — ingresso + 1º sem. | Regressão Logística | 0,684 ± 0,020 | `C=0,1` |
| B — ingresso + 1º sem. | Árvore de Decisão | 0,628 ± 0,009 | `max_depth=8`, `min_samples_leaf=30` |
| A — ingresso | Random Forest | 0,593 ± 0,012 | `n_estimators=400`, `max_depth=20`, `min_samples_leaf=3` |
| A — ingresso | SVM | 0,582 ± 0,022 | `C=3`, `gamma=0,01` |
| A — ingresso | Regressão Logística | 0,573 ± 0,020 | `C=0,1` |
| A — ingresso | Árvore de Decisão | 0,522 ± 0,028 | `max_depth` sem limite, `min_samples_leaf=30` |

No cenário B, Random Forest, SVM e Regressão Logística ficaram praticamente empatados: a diferença entre eles (até 0,011) é menor que o desvio entre partições (cerca de 0,02). A Árvore de Decisão isolada ficou claramente abaixo dos outros três nos dois cenários.

### 5.3 Ajuste de hiperparâmetros

Todos os quatro modelos passaram por busca em grade com validação cruzada de 5 partições e critério macro-F1 (grades na seção 4.5). A tabela abaixo compara com a primeira versão (22/10), que usava a mesma divisão e as mesmas partições, mas tratava os códigos como números e não ajustava a árvore nem o SVM:

| Modelo | Versão 1, cenário A | Versão 2, cenário A | Versão 1, cenário B | Versão 2, cenário B |
|---|---|---|---|---|
| Regressão Logística | 0,525 | 0,573 | 0,667 | 0,684 |
| Árvore de Decisão | 0,475 | 0,522 | 0,570 | 0,628 |
| Random Forest | 0,586 | 0,593 | 0,691 | 0,695 |
| SVM | 0,538 | 0,582 | 0,659 | 0,685 |

- A **Árvore de Decisão** foi a que mais ganhou com o ajuste. Sem restrição, ela decorava o treino. Com `min_samples_leaf=30`, que exige ao menos 30 estudantes por folha, passou de 0,570 para 0,628 no cenário B.
- A **Regressão Logística e o SVM** ganharam principalmente com o one-hot dos códigos: +0,05 no cenário A, onde estão os atributos codificados.
- A **Random Forest** quase não mudou, porque árvores conseguem separar códigos mesmo tratados como número.
- Para o SVM, a busca escolheu `C=3`, o maior valor da grade. Para conferir se a grade estava limitando o modelo, repetimos a busca com `C` de 1 a 100 e quatro valores de `gamma` (20 configurações). O melhor continuou sendo `C=3` e `gamma=scale` (0,685), agora no meio da grade (seção 5.7).

### 5.4 Contribuição do primeiro semestre

Como as partições de validação são as mesmas nos dois cenários, foi possível medir o ganho do cenário B sobre o A em cada partição:

| Modelo | Ganho médio de macro-F1 (B − A) | Menor ganho | Maior ganho |
|---|---|---|---|
| Regressão Logística | +0,111 | +0,081 | +0,137 |
| Árvore de Decisão | +0,106 | +0,067 | +0,156 |
| SVM | +0,103 | +0,093 | +0,125 |
| Random Forest | +0,102 | +0,090 | +0,110 |

1. **O macro-F1 aumentou** em cerca de 0,10, de 0,59 para 0,70 no melhor modelo.
2. **O ganho foi consistente:** apareceu nos quatro modelos e em todas as 20 comparações (4 modelos × 5 partições), e o menor ganho foi de +0,067.
3. Na importância de atributos da Random Forest final, os três primeiros são do 1º semestre: disciplinas aprovadas (0,109), nota (0,072) e avaliações (0,058). Depois vêm a nota de admissão (0,048), a idade (0,045) e a mensalidade em dia (0,044). O indicador "sem nota" criado na preparação aparece em 8º (0,030).
4. Mesmo só com dados de ingresso, o modelo fica bem acima do acaso (macro-F1 de 0,59). Ainda assim, o primeiro semestre é a informação que mais ajuda.

Essa melhora mostra que os indicadores do 1º semestre ajudam a **prever** a situação final. Ela não mostra que o desempenho **causa** a evasão: um estudante que já pretende sair pode simplesmente deixar de fazer as avaliações.

### 5.5 Avaliação final no teste

Modelo final: **Random Forest, cenário B** (`n_estimators=400`, `max_depth=20`, `min_samples_leaf=1`), reajustado com todo o treino e avaliado nos 885 estudantes reservados.

| Métrica | Valor no teste |
|---|---|
| Macro-F1 | **0,670** (validação cruzada: 0,695) |
| Acurácia | 0,727 |
| Acurácia balanceada | 0,668 |
| Recall de `Dropout` | 0,673 |

| Classe | Precisão | Recall | F1 | Estudantes |
|---|---|---|---|---|
| Dropout | 0,776 | 0,673 | 0,721 | 284 |
| Enrolled | 0,435 | 0,484 | 0,458 | 159 |
| Graduate | 0,812 | 0,848 | 0,830 | 442 |

**Matriz de confusão (linhas = classe real, colunas = previsão):**

| Real \ Previsto | Dropout | Enrolled | Graduate |
|---|---|---|---|
| Dropout | **191** | 52 | 41 |
| Enrolled | 36 | **77** | 46 |
| Graduate | 19 | 48 | **375** |

O macro-F1 no teste ficou 0,025 abaixo da média de validação cruzada. Essa diferença, por si só, não demonstra que a validação cruzada seja confiável: os hiperparâmetros e o modelo foram escolhidos nas mesmas partições usadas para calcular a média, o que pode produzir otimismo.

Como medida descritiva da incerteza amostral do teste, foi feito bootstrap pareado das 885 combinações já registradas de classe real e prevista, usando a matriz de confusão, 20.000 reamostragens e intervalo percentil de 95% (semente 42). O intervalo estimado para o macro-F1 é **0,636–0,702** (`src/bootstrap_teste.py`, resultado em `results/bootstrap_teste.json`). Esse intervalo é condicionado ao modelo treinado e às previsões existentes; não corrige a consulta histórica do conjunto de teste, o viés de seleção nem a incerteza de treinamento.

### 5.6 Erros de classificação

- **Evadidos não encontrados:** 93 dos 284 (33%). Desses, 52 foram previstos como *Enrolled* e 41 como *Graduate*. São os erros mais caros num uso de apoio, porque o estudante em risco não seria contatado.
- **Falsos alarmes de evasão:** 55 estudantes (36 *Enrolled* e 19 *Graduate*) foram previstos como *Dropout*. A precisão de 0,776 significa que pouco mais de 1 em cada 5 alertas de evasão seria para alguém que não evadiu.
- ***Enrolled* é a classe mais difícil:** 77 dos 159 estudantes dessa classe foram classificados corretamente (recall de 0,484), com erros divididos entre as outras duas classes. Faz sentido, porque "ainda matriculado" não é um desfecho final: parte desses estudantes vai concluir e parte vai evadir depois do período observado.

### 5.7 Análise de sensibilidade (só validação cruzada)

Depois do teste final, verificamos duas dúvidas sem usar o teste de novo (`notebooks/02_analise_sensibilidade.ipynb`, `results/sensibilidade_cv.csv`). Usamos o mesmo treino e as mesmas partições, então a comparação é direta.

**Sem `Tuition fees up to date` e `Debtor`:**

| Modelo | A com | A sem | B com | B sem | Ganho B − A sem financeiros |
|---|---|---|---|---|---|
| Regressão Logística | 0,573 | 0,538 | 0,684 | 0,655 | +0,118 |
| Árvore de Decisão | 0,522 | 0,487 | 0,628 | 0,609 | +0,123 |
| Random Forest | 0,593 | 0,552 | 0,695 | 0,663 | +0,112 |
| SVM | 0,582 | 0,537 | 0,685 | 0,658 | +0,121 |

- Sem os dois atributos, o macro-F1 cai de 0,02 a 0,05, mais no cenário A do que no B.
- O ganho do 1º semestre se mantém e até aumenta um pouco (+0,11 a +0,12). A conclusão principal não depende desses atributos.
- Se eles forem mesmo informação posterior ao 1º semestre, a estimativa do teste (0,670) está otimista em cerca de 0,03, e o valor honesto ficaria perto de 0,64.
- O modelo final **não** foi trocado. Escolher de novo depois de ver o teste seria usá-lo duas vezes.

**SVM com grade maior:** com 20 configurações (`C` ∈ {1, 3, 10, 30, 100} × `gamma` ∈ {scale; 0,003; 0,01; 0,03}), o melhor resultado continuou em `C=3`, `gamma=scale`, com macro-F1 de 0,685. A grade original não estava limitando o SVM.

## 6. Discussão

O desempenho no primeiro semestre tem associação forte com a situação acadêmica posterior. Estudantes que evadem aprovam em média menos da metade das disciplinas dos que concluem. Incluir esses indicadores aumentou o macro-F1 em cerca de 0,10 em todos os modelos testados, de forma estável. A resposta à pergunta de pesquisa é, portanto, que o primeiro semestre acrescenta capacidade preditiva relevante e consistente em relação ao que se sabe no ingresso.

Entre as famílias de modelos, a diferença foi pequena. Random Forest, SVM e Regressão Logística ficaram dentro de um desvio-padrão uns dos outros no cenário B. Isso sugere que boa parte do sinal é capturada por relações quase lineares (mais aprovações, menos evasão), e que um modelo simples e interpretável como a Regressão Logística seria uma alternativa razoável à Random Forest, perdendo apenas 0,011 de macro-F1 na validação. A Árvore de Decisão isolada foi a mais fraca, mesmo com ajuste, o que é coerente com sua variância maior.

A decisão mais difícil do trabalho foi a avaliação. A primeira versão comparava os oito modelos diretamente no teste. A versão atual moveu as comparações para a validação cruzada e reservou a avaliação no teste ao modelo final; ainda assim, como a mesma divisão já fora consultada na versão 1, o macro-F1 de 0,670 deve ser interpretado com ressalva, não como estimativa totalmente independente. Além disso, a validação cruzada não aninhada pode superestimar o desempenho selecionado.

Também se mostrou importante olhar os dados antes de modelar. Tratar a nota 0 como "sem nota" e converter os códigos em categorias trouxe ganhos de até +0,05 nos modelos lineares. Nenhuma dessas decisões teria aparecido só olhando as métricas.

Por fim, um bom desempenho agregado esconde erros relevantes: um terço dos evadidos não foi encontrado, e a classe *Enrolled* continua mal resolvida. Qualquer uso prático precisaria escolher, junto com a instituição, o equilíbrio entre deixar de encontrar estudantes em risco e gerar alertas falsos.

**Simulação de uso.** Para ilustrar esse equilíbrio, a página `docs/uso.html` simula a coordenação no início do 2º semestre: ela ordena os 3.539 estudantes do treino pela probabilidade de evasão e chama os primeiros da fila. A probabilidade vem da Regressão Logística do cenário B calculada por validação cruzada (`cross_val_predict`, mesmas 5 partições), então cada estudante é previsto por um modelo que não o viu, e o teste não é usado. Os números abaixo são os mesmos da página (`src/exportar_web.py`, função `turma_uso`):

| Equipe atende | Chamados | Evadiram entre os chamados | Evadidos encontrados (de 1.137) | Por sorteio |
|---|---|---|---|---|
| 10% da turma | 354 | 343 (97%) | 30% | ~114 |
| 20% da turma | 708 | 646 (91%) | 57% | ~228 |
| 30% da turma | 1.062 | 842 (79%) | 74% | ~341 |

O começo da fila é formado sobretudo por estudantes sem nenhuma aprovação no 1º semestre (76% dos 354 primeiros), um caso que a coordenação identificaria sem modelo. Por isso comparamos com essa regra simples: chamar os 582 estudantes sem aprovação encontra 460 evadidos, enquanto os 582 primeiros da fila do modelo incluem 554. O ganho do modelo está em ordenar os casos menos óbvios. Como os hiperparâmetros foram escolhidos nas mesmas partições, esses números podem estar um pouco otimistas.

## 7. Limitações e uso responsável

**Origem dos dados:** a base corresponde a uma única instituição de Portugal. Os resultados não representam necessariamente a realidade de outras instituições ou países.

**Momento das variáveis:** a documentação não informa quando `Tuition fees up to date` e `Debtor` foram registrados. A análise de sensibilidade (seção 5.7) mostra que, sem eles, o macro-F1 cai cerca de 0,03 e o ganho do primeiro semestre se mantém. Se forem posteriores ao primeiro semestre, o resultado do teste está otimista nessa medida.

**Seleção e teste:** a validação cruzada não é aninhada, pois as mesmas partições foram usadas para ajustar hiperparâmetros, comparar modelos/cenários e calcular as médias reportadas. Além disso, a mesma divisão de teste foi avaliada nos oito modelos da versão 1 e no modelo final da versão atual. O bootstrap reportado na seção 5.5 expressa apenas a incerteza amostral das previsões já obtidas; não remove esses efeitos.

**Classe *Enrolled*:** representa estudantes sem desfecho final no momento da coleta, o que torna essa classe ambígua por natureza e limita o desempenho possível.

**Natureza observacional dos dados:** os padrões encontrados não demonstram que uma variável cause a evasão. Outros fatores não registrados na base podem influenciar a trajetória acadêmica.

**Busca de hiperparâmetros:** as grades foram pequenas. No SVM, ampliar a grade não mudou o resultado (seção 5.7), mas outros modelos, como o boosting, não foram explorados.

**Generalização:** o desempenho medido na base utilizada não garante resultados equivalentes em novos contextos. Uma aplicação prática exigiria validação adicional com dados representativos da população de interesse.

**Risco de estigmatização:** previsões de evasão não devem ser utilizadas para rotular estudantes, restringir oportunidades ou substituir a avaliação humana. Caso sejam utilizadas para apoiar ações de acompanhamento, deverão servir como instrumento complementar para oferecer apoio, respeitando a privacidade e as particularidades de cada estudante.

**Interpretabilidade:** a importância de uma variável para a previsão não significa que ela seja a causa do resultado acadêmico.

## 8. Conclusão

Os indicadores de desempenho do primeiro semestre acrescentam capacidade preditiva relevante à previsão da situação acadêmica. O macro-F1 subiu de 0,59 (só ingresso) para cerca de 0,70 (ingresso + 1º semestre) na validação cruzada, de forma consistente nos quatro modelos e em todas as partições, embora a estimativa possa estar otimista por não usar validação aninhada. O modelo final, uma Random Forest no cenário B, obteve macro-F1 de 0,670 na avaliação final do teste e identificou 67% dos estudantes que evadiram. A mesma divisão de teste já havia sido consultada na versão 1, então o resultado deve ser tratado com essa ressalva. A Regressão Logística ficou muito próxima, o que a torna uma alternativa interpretável. A classe *Enrolled* foi a mais difícil (F1 de 0,46), por representar uma situação ainda sem desfecho.

As principais limitações são a origem em uma única instituição, a incerteza sobre o momento de registro de atributos financeiros (que, se retirados, custam cerca de 0,03 de macro-F1 sem mudar a conclusão), a validação cruzada não aninhada, a consulta histórica do teste e a natureza observacional dos dados. Como continuidade, sugere-se avaliar com dados de outras instituições e estudar o limiar de decisão para equilibrar evadidos não encontrados e alertas falsos.

## Referências

UCI MACHINE LEARNING REPOSITORY. *Predict Students' Dropout and Academic Success*. Disponível em: https://archive.ics.uci.edu/dataset/697/predict+students+dropout+and+academic+success. Acesso em: 30 nov. 2026.

BRASIL. INSTITUTO NACIONAL DE ESTUDOS E PESQUISAS EDUCACIONAIS ANÍSIO TEIXEIRA (INEP). *Indicadores de Fluxo da Educação Superior*. Disponível em: https://www.gov.br/inep/pt-br/acesso-a-informacao/dados-abertos/indicadores-educacionais/indicadores-de-fluxo-da-educacao-superior. Acesso em: 26 out. 2026.

BRASIL. INSTITUTO NACIONAL DE ESTUDOS E PESQUISAS EDUCACIONAIS ANÍSIO TEIXEIRA (INEP). *Censo da Educação Superior*. Disponível em: https://www.gov.br/inep/pt-br/areas-de-atuacao/pesquisas-estatisticas-e-indicadores/censo-da-educacao-superior. Acesso em: 30 nov. 2026.

BRASIL. MINISTÉRIO DA EDUCAÇÃO (MEC). *Plataforma Nilo Peçanha*. Disponível em: https://www.gov.br/mec/pt-br/pnp. Acesso em: 30 nov. 2026.

PEDREGOSA, F. et al. Scikit-learn: Machine Learning in Python. *Journal of Machine Learning Research*, v. 12, p. 2825–2830, 2011.
