# Evasão e desempenho acadêmico no ensino superior

Projeto prático de Machine Learning — 2026/2

**Apresentação (com simulador do modelo):** https://geisbelly.github.io/projeto_evasao_desempenho/  
**Simulação de uso (a coordenação usando o modelo):** https://geisbelly.github.io/projeto_evasao_desempenho/uso.html

## Pergunta de pesquisa
Qual é a relação entre o desempenho acadêmico no primeiro semestre e a situação acadêmica posterior dos estudantes, e quanto esse desempenho acrescenta à capacidade preditiva de modelos de Machine Learning?

## Base principal
**Predict Students' Dropout and Academic Success**, UCI Machine Learning Repository (ID 697). A base contém 4.424 estudantes e 36 atributos preditores, com três classes-alvo: `Dropout`, `Enrolled` e `Graduate`.

- Página oficial: https://archive.ics.uci.edu/dataset/697/predict+students+dropout+and+academic+success
- O script usa `ucimlrepo` para obter os dados. Consulte a licença e a citação exigida na página oficial antes de redistribuir a base.

## Objetivos
1. Explorar a distribuição das classes e as variáveis acadêmicas.
2. Investigar a associação entre indicadores do primeiro semestre e a situação acadêmica.
3. Comparar modelos usando apenas informações de ingresso com modelos que também usam desempenho do primeiro semestre.
4. Comparar quatro algoritmos: Regressão Logística, Árvore de Decisão, Random Forest e SVM.
5. Avaliar com validação cruzada, macro-F1, recall por classe, matriz de confusão e outras métricas.

## Estrutura
```text
.
├── README.md
├── RELATORIO.md
├── DIARIO.md
├── requirements.txt
├── notebooks/
│   ├── 01_analise_e_modelagem.ipynb     # exploração, modelos e teste final
│   └── 02_analise_sensibilidade.ipynb   # verificações depois do teste (só validação cruzada)
├── docs/                       # apresentação (GitHub Pages)
│   ├── index.html
│   ├── estilo.css, app.js, modelo.js
│   ├── dados.js                # gerado por src/exportar_web.py
│   ├── uso.html, uso.css, uso.js   # simulação de uso pela coordenação
│   └── uso_dados.js            # alunos do treino com risco por validação cruzada (gerado)
├── src/
│   ├── run_experiments.py      # preparação, modelos e avaliação (os notebooks importam daqui)
│   ├── analise_sensibilidade.py
│   ├── bootstrap_teste.py      # intervalo de 95% do macro-F1 no teste, sem treinar de novo
│   └── exportar_web.py         # exporta números e modelo da demo para docs/dados.js
└── results/
    ├── cv_comparison.csv       # validação cruzada: 4 modelos × 2 cenários
    ├── cv_fold_scores.csv      # macro-F1 de cada partição
    ├── cv_ganho_cenario_B.csv  # ganho do cenário B sobre o A, por modelo
    ├── final_test.json         # avaliação final na versão atual; consulte a ressalva histórica
    ├── bootstrap_teste.json    # intervalo de 95% do macro-F1 no teste
    ├── sensibilidade_cv.csv    # sem atributos financeiros e SVM com grade maior
    ├── experiment_metadata.json
    └── versao_1/               # primeira execução (22/10), mantida para comparação
```

## Como executar
Python 3.10 ou mais recente (testado com 3.14 e scikit-learn 1.9).

```bash
python -m venv .venv
source .venv/bin/activate        # macOS/Linux
# .venv\Scripts\activate         # Windows
pip install -r requirements.txt
python src/run_experiments.py        # modelos e teste final
python src/analise_sensibilidade.py   # depois do anterior; só validação cruzada
python src/bootstrap_teste.py         # intervalo do macro-F1 a partir de final_test.json
```

O primeiro acesso requer conexão à internet para obter a base pelo pacote `ucimlrepo`. Os resultados são gravados em `results/`. Cada script leva cerca de 1 a 2 minutos.

Para executar o notebook:
```bash
jupyter notebook
```
Abra `notebooks/01_analise_e_modelagem.ipynb` e depois `notebooks/02_analise_sensibilidade.ipynb`, executando as células em ordem.

## Apresentação
A apresentação de 12/12 fica em `docs/` e é publicada pelo GitHub Pages: https://geisbelly.github.io/projeto_evasao_desempenho/

- Navegação: setas ou espaço; `N` abre o roteiro de cada slide; `F` deixa em tela cheia.
- **Versão de 10 minutos** (tecla `C`, ou abrir com `?curto`: https://geisbelly.github.io/projeto_evasao_desempenho/?curto): as setas passam só por 12 slides e o contador mostra o tempo acumulado. Os outros slides ficam para as perguntas.

  | Slide | Tempo | Parte |
  |---|---|---|
  | 1 capa · 2 os dados · 5 a pergunta | 1:45 | o problema |
  | 6 o zero · 9 preparação | 1:40 | o que os dados pediram |
  | 11 não escolher pelo teste | 1:30 | a decisão mais difícil |
  | 13 validação cruzada · 16 teste · 17 sensibilidade | 2:20 | o resultado |
  | 18 simulador · 20 limitações · 26 fim | 2:30 | demo e fechamento |
- 26 slides: a base e sua estrutura (blocos de colunas, checagens, amostra da tabela), exploração com tabela de médias, tratamento dos dados (Pipeline de 30 para 127 colunas), busca de hiperparâmetros, resultados, desafios e contornos e limitações.
- No fim, um apêndice sobre o repositório: o diário sessão a sessão, onde fica cada arquivo, cada tratamento com o trecho real do código (arquivo e linha), as etapas de execução e cada item do enunciado com o slide correspondente. Esses trechos e contagens são lidos do repositório por `src/exportar_web.py`.
- Os gráficos e tabelas leem os arquivos de `results/` e a base, sem números digitados à mão.
- O slide 18 é um simulador: mexendo nos controles, a página calcula a probabilidade de cada situação no navegador. O modelo da demo é a Regressão Logística do cenário B (macro-F1 de 0,684 na validação cruzada), não a Random Forest final, porque os pesos de uma regressão cabem num arquivo pequeno e a conta é fácil de refazer em JavaScript. Ao abrir o slide, a página confere 25 alunos do treino contra as probabilidades do scikit-learn.
- **Simulação de uso** (`docs/uso.html`, link no slide 18 e no último): a coordenação no início do 2º semestre escolhe o curso e quantos alunos consegue atender, e o modelo ordena a turma pelo risco de evasão. Cada aluno tem uma ficha com encaminhamento sugerido e um "e se" (mais aprovações, mensalidade em dia). O botão "Revelar o que aconteceu" mostra quantas evasões a fila encontrou, comparado a chamar por sorteio. São os 3.539 alunos do treino com risco calculado por validação cruzada, então cada aluno foi previsto por um modelo que não o viu; o teste não aparece.
- Funciona sem internet: basta abrir `docs/index.html` no navegador.

Para regenerar `docs/dados.js` depois de rodar os experimentos:
```bash
python src/exportar_web.py
```

## Desenho metodológico
- Alvo multiclasse: `Dropout` (evadiu), `Enrolled` (matriculado) e `Graduate` (concluiu).
- Dois cenários: (A) só ingresso, 24 atributos; (B) ingresso + 1º semestre, 30 atributos. O 2º semestre fica fora dos dois, para a previsão ser feita cedo.
- Preparação dentro de `Pipeline`: one-hot nos 9 atributos codificados (curso, profissão dos pais etc.), padronização dos numéricos, nota 0 do 1º semestre tratada como "sem nota".
- Quatro modelos, todos com busca de hiperparâmetros: Regressão Logística (linear), Árvore de Decisão, Random Forest (conjunto) e SVM (livre).
- Uma divisão estratificada treino/teste (80/20), a mesma para os dois cenários. Toda a comparação usa validação cruzada estratificada de 5 partições, só no treino.
- Na versão atual, o teste foi avaliado apenas no modelo final. Porém, a mesma divisão já havia sido avaliada em oito modelos na versão 1; portanto, o conjunto não é uma avaliação totalmente independente ao longo de todo o projeto.
- A validação cruzada de 5 partições também foi usada para escolher hiperparâmetros e o melhor cenário/modelo. Como não é aninhada, suas médias podem estar otimistas.

## Resultados principais
| | Macro-F1 |
|---|---|
| Melhor modelo só com ingresso (validação cruzada) | 0,593 |
| Melhor modelo com 1º semestre (validação cruzada) | 0,695 |
| **Modelo final no teste** (Random Forest, cenário B) | **0,670** |

O 1º semestre acrescenta cerca de +0,10 de macro-F1 em todos os modelos. No teste, o modelo final encontrou 67% dos estudantes que evadiram. A análise completa está em [`RELATORIO.md`](RELATORIO.md), e o processo, em [`DIARIO.md`](DIARIO.md).

## Limitações
A base é de uma instituição de Portugal e não representa automaticamente estudantes de todas as instituições ou do Brasil. Associações não demonstram causalidade. O uso de atributos sensíveis ou socioeconômicos exige cuidado, e a previsão não deve ser usada como rótulo definitivo de um estudante.
