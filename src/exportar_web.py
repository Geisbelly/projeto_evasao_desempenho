"""Exporta o modelo da demo e os números dos slides para docs/dados.js.

A página em docs/ (GitHub Pages) não roda Python, então:
- a demo usa a Regressão Logística do cenário B, treinada no mesmo treino
  (macro-F1 0,684 na validação cruzada, empatada com a Random Forest final);
  os pesos e os parâmetros da preparação vão para um JSON e a página faz a conta em JavaScript;
- os gráficos usam os arquivos de results/, sem números digitados à mão.

Também gera docs/uso_dados.js, os alunos do treino com risco por validação cruzada,
para a página de simulação de uso (docs/uso.html).

O conjunto de teste NÃO é usado para nada aqui além de ler results/final_test.json,
que já foi gerado por run_experiments.py.

Execute a partir da raiz:  python src/exportar_web.py
"""
import json
from pathlib import Path

import numpy as np
import pandas as pd

import run_experiments as rx

DOCS = rx.ROOT / "docs"

CURSOS = {
    33: "Tecnologias de Produção de Biocombustíveis", 171: "Design de Animação e Multimédia",
    8014: "Serviço Social (noturno)", 9003: "Agronomia", 9070: "Design de Comunicação",
    9085: "Enfermagem Veterinária", 9119: "Engenharia Informática", 9130: "Equinicultura",
    9147: "Gestão", 9238: "Serviço Social", 9254: "Turismo", 9500: "Enfermagem",
    9556: "Higiene Oral", 9670: "Gestão de Publicidade e Marketing",
    9773: "Jornalismo e Comunicação", 9853: "Educação Básica", 9991: "Gestão (noturno)",
}


ROTULOS = {
    "Marital Status": "Estado civil", "Application mode": "Modo de candidatura",
    "Application order": "Ordem de candidatura", "Course": "Curso",
    "Daytime/evening attendance": "Turno", "Previous qualification": "Qualificação anterior",
    "Previous qualification (grade)": "Nota da qualificação anterior", "Nacionality": "Nacionalidade",
    "Mother's qualification": "Escolaridade da mãe", "Father's qualification": "Escolaridade do pai",
    "Mother's occupation": "Profissão da mãe", "Father's occupation": "Profissão do pai",
    "Admission grade": "Nota de admissão", "Displaced": "Deslocado",
    "Educational special needs": "Necessidades especiais", "Debtor": "Devedor",
    "Tuition fees up to date": "Mensalidade em dia", "Gender": "Gênero",
    "Scholarship holder": "Bolsista", "Age at enrollment": "Idade no ingresso",
    "International": "Internacional", "Unemployment rate": "Desemprego", "Inflation rate": "Inflação",
    "GDP": "PIB",
}
SEMESTRE = {"credited": "creditadas", "enrolled": "inscritas", "evaluations": "avaliações",
            "approved": "aprovadas", "grade": "nota média", "without evaluations": "sem avaliação"}


def rotulo(col):
    if col in ROTULOS:
        return ROTULOS[col]
    sem = "1º sem." if "1st" in col else "2º sem."
    return f"{SEMESTRE[col[col.index('(') + 1:-1]].capitalize()} ({sem})"


def estrutura(X, y, idx_train, first_sem, second_sem):
    """Blocos de atributos, checagens de qualidade, amostra da tabela e médias por classe."""
    macro = ["Unemployment rate", "Inflation rate", "GDP"]
    ingresso = [c for c in rx.ENTRY if c not in macro]
    blocos = [
        {"nome": "Ingresso e perfil", "uso": "cenários A e B", "colunas": ingresso},
        {"nome": "Economia do país", "uso": "cenários A e B", "colunas": macro},
        {"nome": "1º semestre", "uso": "só no cenário B", "colunas": first_sem},
        {"nome": "2º semestre", "uso": "fora (chegaria tarde)", "colunas": second_sem},
    ]
    assert sum(len(b["colunas"]) for b in blocos) == X.shape[1]
    for b in blocos:
        b["colunas"] = [{"nome": rotulo(c), "original": c, "codigo": c in rx.NOMINAL} for c in b["colunas"]]

    g = X[rx.GRADE_1ST]
    checagens = {
        "linhas": int(len(X)), "colunas": int(X.shape[1]),
        "ausentes": int(X.isna().sum().sum()), "duplicadas": int(X.duplicated().sum()),
        "inteiras": int((X.dtypes == "int64").sum()), "decimais": int((X.dtypes == "float64").sum()),
        "nacionalidade_topo": round(float(X["Nacionality"].value_counts(normalize=True).iloc[0]), 3),
        "nota_zero": int((g == 0).sum()), "nota_entre_0_e_10": int(((g > 0) & (g < 10)).sum()),
        "codigos": {rotulo(c): int(X[c].nunique()) for c in rx.NOMINAL},
    }

    # Amostra só do treino: um aluno de cada situação e um com nota 0.
    cols = ["Course", "Marital Status", "Age at enrollment", "Admission grade", "Tuition fees up to date",
            "Curricular units 1st sem (approved)", rx.GRADE_1ST]
    Xtr, ytr = X.loc[idx_train], y.loc[idx_train]
    linhas = [Xtr[(ytr == "Dropout") & (Xtr[rx.GRADE_1ST] == 0)].sample(1, random_state=5).index[0]]
    for cls, seed in [("Graduate", 4), ("Dropout", 2), ("Enrolled", 6), ("Graduate", 9)]:
        linhas.append(Xtr[(ytr == cls) & (Xtr[rx.GRADE_1ST] > 0)].sample(1, random_state=seed).index[0])
    amostra = {
        "colunas": [rotulo(c) for c in cols] + ["Situação (alvo)"],
        "linhas": [[float(X.at[i, c]) for c in cols] + [y.at[i]] for i in linhas],
    }

    indicadores = [
        ("Curricular units 1st sem (approved)", "Aprovadas no 1º sem.", 2),
        ("Curricular units 1st sem (grade)", "Nota no 1º sem. (com zeros)", 2),
        ("Tuition fees up to date", "Mensalidade em dia", 2),
        ("Debtor", "Devedor", 2),
        ("Scholarship holder", "Bolsista", 2),
        ("Age at enrollment", "Idade no ingresso", 1),
        ("Admission grade", "Nota de admissão", 1),
    ]
    medias = X.assign(T=y).groupby("T")[[c for c, _, _ in indicadores]].mean()
    tabela = [{"nome": nome, "casas": casas, "proporcao": X[c].nunique() == 2,
               "valores": {k: round(float(medias.at[k, c]), 3) for k in rx.LABELS}}
              for c, nome, casas in indicadores]
    return {"blocos": blocos, "checagens": checagens, "amostra": amostra, "medias_tabela": tabela}


def busca():
    """Grades de hiperparâmetros e quantos treinos a busca fez."""
    grades = {}
    for nome, (_, grade) in rx.model_specs().items():
        n = int(np.prod([len(v) for v in grade.values()]))
        grades[nome] = {"grade": {k.replace("model__", ""): [str(v) if v is not None else "sem limite" for v in vals]
                                  for k, vals in grade.items()}, "configuracoes": n}
    return grades


# Onde cada tratamento está no código: (fase, título, porquê, arquivo, trecho procurado, nº de linhas, notebook).
TRATAMENTOS = [
    ("Exploração", "Carregar a base", "Baixa a base 697 da UCI: X com os 36 atributos e y com a situação.",
     "src/run_experiments.py", "def load_data", 6, "01 · §1 Os dados"),
    ("Exploração", "Ausentes e duplicadas", "Antes de modelar: tamanho, ausentes, duplicadas e distribuição do alvo.",
     "notebooks/01_analise_e_modelagem.ipynb", "X, y = rx.load_data()", 4, "01 · §1 Os dados"),
    ("Exploração", "O zero que não é nota", "718 alunos com nota 0 e nenhuma aprovação: o zero quer dizer \"sem nota\".",
     "notebooks/01_analise_e_modelagem.ipynb", 'print("Nota do 1º semestre igual a 0:"', 4, "01 · §2 Exploração"),
    ("Exploração", "Médias por classe", "Quais atributos separam Evadiu, Matriculado e Concluiu.",
     "notebooks/01_analise_e_modelagem.ipynb", 'cols = [a, g, "Tuition fees up to date"', 2, "01 · §2 Exploração"),
    ("Preparação", "Nota 0 vira ausente", "Consequência da exploração: o zero vira ausente antes do Pipeline.",
     "src/run_experiments.py", "# Nota 0 no 1º semestre", 4, "01 · §3 Preparação"),
    ("Preparação", "2º semestre fora", "Os cenários A e B nunca recebem o 2º semestre: a previsão chegaria tarde demais.",
     "src/run_experiments.py", "first_sem = [c for c in X.columns", 5, "01 · §3 Preparação"),
    ("Preparação", "Mediana + indicador e escala", 'A nota ausente recebe a mediana e uma coluna "sem nota"; tudo é padronizado.',
     "src/run_experiments.py", '("num", Pipeline([', 4, "01 · §3 Preparação"),
    ("Preparação", "One-hot e categorias raras", 'Os 9 códigos viram colunas 0/1; códigos com menos de 10 alunos viram "infrequente".',
     "src/run_experiments.py", '("cat", OneHotEncoder', 1, "01 · §3 Preparação"),
    ("Modelos", "Linear e árvore", "Regressão Logística (linear) e Árvore de Decisão, com class_weight e a grade de busca de cada uma.",
     "src/run_experiments.py", '"LogisticRegression": (', 8, "01 · §4 Modelos"),
    ("Modelos", "Conjunto e livre", "Random Forest (conjunto) e SVM (escolha livre), com class_weight e a grade de busca de cada um.",
     "src/run_experiments.py", '"RandomForest": (', 9, "01 · §4 Modelos"),
    ("Modelos", "Busca de hiperparâmetros", "GridSearchCV com critério macro-F1 nas mesmas 5 partições.",
     "src/run_experiments.py", "search = GridSearchCV(", 3, "01 · §4 Modelos"),
    ("Avaliação", "Divisão treino/teste", "Uma divisão estratificada 80/20, a mesma para os dois cenários.",
     "src/run_experiments.py", "idx_train, idx_test = train_test_split(", 3, "01 · §4 Modelos"),
    ("Avaliação", "Validação cruzada", "5 partições estratificadas, só no treino, iguais para todos os modelos.",
     "src/run_experiments.py", "cv = StratifiedKFold(", 1, "01 · §4 Modelos"),
    ("Avaliação", "Modelo final e teste", "Escolhe pelo maior macro-F1 na validação; só esse modelo é avaliado no teste.",
     "src/run_experiments.py", "# Modelo final: maior macro-F1", 5, "01 · §5 Avaliação final"),
    ("Avaliação", "Sensibilidade sem financeiros", "Refaz a busca sem mensalidade e dívida, só com validação cruzada.",
     "src/analise_sensibilidade.py", "X_train = feats.drop(columns=FINANCEIROS)", 3, "02 · §1"),
    ("Avaliação", "SVM com grade maior", "Confere se a grade original limitava o SVM (C ficou no maior valor).",
     "src/analise_sensibilidade.py", 'grade = {"model__C": [1.0', 3, "02 · §2"),
]

ARQUIVOS = [
    ("README.md", "O problema, os dados, como rodar e os resultados principais.", "escrito pelo grupo", "README.md"),
    ("RELATORIO.md", "A análise completa: base, metodologia, preparação justificada, resultados, discussão e limitações.", "escrito pelo grupo", "RELATORIO.md"),
    ("DIARIO.md", "Uma entrada por sessão, com data: o que tentamos, o que deu errado, o que decidimos e por quê.", "escrito pelo grupo", "DIARIO.md"),
    ("requirements.txt", "Bibliotecas e versões mínimas: pandas, scikit-learn, ucimlrepo, jupyter…", "escrito pelo grupo", "como rodar"),
    ("notebooks/01_analise_e_modelagem.ipynb", "O trabalho em ordem: dados → exploração → preparação → modelos → teste → respostas.", "importa src/run_experiments.py", "notebooks/"),
    ("notebooks/02_analise_sensibilidade.ipynb", "Verificações depois do teste, só com validação cruzada.", "importa src/analise_sensibilidade.py", "notebooks/"),
    ("src/run_experiments.py", "Preparação, modelos, validação cruzada e avaliação final. Os notebooks importam daqui.", "gera os arquivos de results/", "preparação · modelos · avaliação"),
    ("src/analise_sensibilidade.py", "Sem atributos financeiros e SVM com grade maior, só no treino.", "gera results/sensibilidade_cv.csv", "avaliação honesta"),
    ("src/bootstrap_teste.py", "Intervalo de 95% do macro-F1 no teste, reamostrando as 885 previsões já feitas.", "gera results/bootstrap_teste.json", "teste"),
    ("src/exportar_web.py", "Leva os números e o modelo do simulador para a apresentação.", "gera docs/dados.js", "apresentação"),
    ("results/README.md", "Explica cada arquivo de resultado.", "escrito pelo grupo", "resultados"),
    ("results/cv_comparison.csv", "Macro-F1 médio e desvio dos 4 modelos × 2 cenários, com os melhores hiperparâmetros.", "run_experiments.py", "validação cruzada"),
    ("results/cv_fold_scores.csv", "Macro-F1 de cada partição, modelo e cenário.", "run_experiments.py", "validação cruzada"),
    ("results/cv_ganho_cenario_B.csv", "Ganho do cenário B sobre o A, por modelo: médio, mínimo e máximo.", "run_experiments.py", "pergunta de pesquisa"),
    ("results/final_test.json", "A avaliação final no teste: métricas, relatório por classe e matriz de confusão.", "run_experiments.py", "teste"),
    ("results/bootstrap_teste.json", "Intervalo de 95% do macro-F1 no teste (0,636 a 0,702).", "bootstrap_teste.py", "teste"),
    ("results/experiment_metadata.json", "Atributos de cada cenário, sementes e configuração.", "run_experiments.py", "reprodutibilidade"),
    ("results/sensibilidade_cv.csv", "Resultados da análise de sensibilidade.", "analise_sensibilidade.py", "avaliação honesta"),
    ("results/versao_1/", "A primeira execução, mantida para comparar com a versão atual.", "versão antiga do script", "DIARIO.md (tentativas)"),
    ("docs/", "Esta apresentação (index.html) e a simulação de uso (uso.html), publicadas pelo GitHub Pages.", "exportar_web.py gera dados.js e uso_dados.js", "apresentação"),
]


def repositorio():
    """Mapa de arquivos, trechos de código de cada tratamento e sessões do diário, lidos do próprio repositório."""
    R = rx.ROOT
    arquivos = []
    for caminho, oque, origem, req in ARQUIVOS:
        p = R / caminho
        if p.is_dir():
            tam = f"{sum(1 for f in p.iterdir() if f.is_file() and not f.name.startswith('.'))} arquivos"
        elif p.suffix == ".ipynb":
            nb = json.loads(p.read_text(encoding="utf-8"))
            tam = f"{len(nb['cells'])} células"
        elif p.suffix == ".csv":
            tam = f"{len(pd.read_csv(p))} linhas de dados"
        else:
            tam = f"{len(p.read_text(encoding='utf-8').splitlines())} linhas"
        arquivos.append({"caminho": caminho, "oque": oque, "origem": origem, "requisito": req, "tamanho": tam})

    codigo = []
    for fase, titulo, porque, arq, trecho, n, nb in TRATAMENTOS:
        if arq.endswith(".ipynb"):
            cells = json.loads((R / arq).read_text(encoding="utf-8"))["cells"]
            k = next(k for k, c in enumerate(cells) if c["cell_type"] == "code" and trecho in "".join(c["source"]))
            linhas = "".join(cells[k]["source"]).splitlines()
            onde = f"{arq} · célula {k + 1}"
        else:
            linhas = (R / arq).read_text(encoding="utf-8").splitlines()
            onde = None
        i = next(k for k, l in enumerate(linhas) if trecho in l)
        bloco = linhas[i:i + n]
        recuo = min(len(l) - len(l.lstrip()) for l in bloco if l.strip())
        codigo.append({"fase": fase, "titulo": titulo, "porque": porque, "arquivo": arq,
                       "onde": onde or f"{arq}:{i + 1}",
                       "trecho": "\n".join(l[recuo:] for l in bloco), "notebook": nb})

    diario = []
    texto = (R / "DIARIO.md").read_text(encoding="utf-8")
    for bloco in texto.split("\n## ")[1:]:
        titulo = bloco.splitlines()[0].strip()
        data = next((l.split("**Data:**")[1].strip() for l in bloco.splitlines() if "**Data:**" in l), "")
        quem = next((l.split("**Participantes:**")[1].strip().rstrip(".") for l in bloco.splitlines() if "**Participantes:**" in l), "")
        diario.append({"titulo": titulo, "data": data.replace("-", "/"), "participantes": quem})

    secoes = {}
    for nb in ["notebooks/01_analise_e_modelagem.ipynb", "notebooks/02_analise_sensibilidade.ipynb"]:
        cells = json.loads((R / nb).read_text(encoding="utf-8"))["cells"]
        secoes[nb] = [l.lstrip("# ").strip() for c in cells if c["cell_type"] == "markdown"
                      for l in "".join(c["source"]).splitlines() if l.startswith("## ")]
    return {"arquivos": arquivos, "codigo": codigo, "diario": diario, "secoes_notebook": secoes}


def exportar_modelo(B, y, idx_train):
    best = pd.read_csv(rx.OUT / "cv_comparison.csv")
    row = best[(best.scenario == "B_ingresso_mais_1o_semestre") & (best.model == "LogisticRegression")].iloc[0]
    params = json.loads(row.best_params)
    model, _ = rx.model_specs()["LogisticRegression"]
    pipe = rx.make_pipeline(B.loc[idx_train], model).set_params(**params)
    pipe.fit(B.loc[idx_train], y.loc[idx_train])

    prep = pipe.named_steps["prep"]
    num_pipe = prep.named_transformers_["num"]
    imputer, scaler = num_pipe.named_steps["imputer"], num_pipe.named_steps["scaler"]
    onehot = prep.named_transformers_["cat"]
    num_cols = list(prep.transformers_[0][2])
    cat_cols = list(prep.transformers_[1][2])
    names = list(prep.get_feature_names_out())

    # Bloco numérico: valores imputados, depois indicadores de ausência; tudo padronizado.
    indicadores = [num_cols[i] for i in imputer.indicator_.features_]
    numerico = {
        "colunas": num_cols,
        "mediana": [float(v) for v in imputer.statistics_],
        "indicadores": indicadores,
        "media": [float(v) for v in scaler.mean_],
        "escala": [float(v) for v in scaler.scale_],
    }
    # Bloco categórico: para cada coluna, código -> índice da coluna one-hot.
    categorico = []
    offset = len(scaler.mean_)
    for j, col in enumerate(cat_cols):
        cats = onehot.categories_[j]
        infreq = onehot.infrequent_categories_[j]
        infreq = set() if infreq is None else {int(v) for v in infreq}
        frequentes = [int(c) for c in cats if int(c) not in infreq]
        n_out = len(frequentes) + (1 if infreq else 0)
        mapa = {str(c): offset + k for k, c in enumerate(frequentes)}
        idx_infreq = offset + len(frequentes) if infreq else None
        for c in infreq:
            mapa[str(c)] = idx_infreq
        categorico.append({"coluna": col, "mapa": mapa, "desconhecido": idx_infreq})
        offset += n_out
    assert offset == len(names), (offset, len(names))

    lr = pipe.named_steps["model"]
    modelo = {
        "nome": "Regressão Logística (cenário B)",
        "cv_macro_f1": float(row.cv_macro_f1_mean),
        "parametros": params,
        "classes": list(lr.classes_),
        "atributos": names,
        "coef": lr.coef_.round(6).tolist(),
        "intercepto": lr.intercept_.round(6).tolist(),
        "numerico": numerico,
        "categorico": categorico,
        "nota_zero_vira_ausente": rx.GRADE_1ST,
    }
    # Tamanho de cada etapa da preparação, para o slide do Pipeline.
    tamanhos = {
        "entrada": len(num_cols) + len(cat_cols), "numericas": len(num_cols), "codigos": len(cat_cols),
        "indicadores": len(indicadores), "saida_numerica": len(scaler.mean_),
        "saida_onehot": len(names) - len(scaler.mean_), "total": len(names),
        "por_codigo": [{"coluna": rotulo(c["coluna"]), "codigos": len(c["mapa"]),
                        "colunas": len(set(c["mapa"].values()))} for c in categorico],
    }
    modelo["tamanhos"] = tamanhos

    # Casos de conferência: o JS precisa reproduzir estas probabilidades.
    Xtr = B.loc[idx_train]
    amostra = Xtr.sample(25, random_state=7)
    conferencia = []
    for i, (_, r) in enumerate(amostra.iterrows()):
        bruto = {k: (None if pd.isna(v) else float(v)) for k, v in r.items()}
        # A página recebe a nota original (0 quando sem nota) e faz a troca sozinha.
        if bruto[rx.GRADE_1ST] is None:
            bruto[rx.GRADE_1ST] = 0.0
        conferencia.append({"entrada": bruto, "proba": pipe.predict_proba(amostra.iloc[[i]])[0].round(6).tolist()})

    # Aluno "base" do simulador: mediana / moda do treino.
    base = {}
    for c in Xtr.columns:
        if c in rx.NOMINAL or Xtr[c].nunique() <= 2:
            base[c] = float(Xtr[c].mode().iloc[0])
        else:
            base[c] = float(Xtr[c].median())
    base[rx.GRADE_1ST] = float(Xtr[rx.GRADE_1ST].median())
    return modelo, conferencia, base


def turma_uso(B, y, idx_train, params):
    """Alunos do treino para a página de simulação de uso (docs/uso.html).

    A probabilidade de cada aluno vem de validação cruzada (cross_val_predict, mesmas
    5 partições do projeto): quem calcula o risco de um aluno é um modelo que não o viu.
    Assim a página pode mostrar "o que aconteceu de verdade" sem números inflados e sem
    tocar no conjunto de teste.
    """
    from sklearn.model_selection import cross_val_predict
    Xtr, ytr = B.loc[idx_train], y.loc[idx_train]
    model, _ = rx.model_specs()["LogisticRegression"]
    pipe = rx.make_pipeline(Xtr, model).set_params(**params)
    cv = rx.StratifiedKFold(n_splits=5, shuffle=True, random_state=rx.RANDOM_STATE)
    proba = cross_val_predict(pipe, Xtr, ytr, cv=cv, method="predict_proba", n_jobs=-1)
    classes = sorted(ytr.unique())
    bruto = Xtr.copy()
    bruto[rx.GRADE_1ST] = bruto[rx.GRADE_1ST].fillna(0)  # a página refaz a troca 0 -> ausente
    linhas = [[int(v) if float(v).is_integer() else round(float(v), 2) for v in r] for r in bruto.to_numpy()]
    return {
        "aviso": "Alunos do treino; risco por validação cruzada. O teste não é usado.",
        "colunas": list(Xtr.columns),
        "rotulos": {c: rotulo(c) for c in Xtr.columns},
        "classes": classes,
        "linhas": linhas,
        "real": [classes.index(v) for v in ytr],
        "proba": np.round(proba, 3).tolist(),
    }


def main():
    X, y = rx.load_data()
    A, B, first_sem, second_sem = rx.feature_sets(X)
    idx_train, _ = rx.split(X, y)
    modelo, conferencia, base = exportar_modelo(B, y, idx_train)
    est = estrutura(X, y, idx_train, first_sem, second_sem)

    g = X[rx.GRADE_1ST]
    contagem, bordas = np.histogram(g, bins=np.arange(0, 20.5, 0.5))
    cv = pd.read_csv(rx.OUT / "cv_comparison.csv")
    v1 = pd.read_csv(rx.OUT / "versao_1" / "model_comparison.csv")
    folds = pd.read_csv(rx.OUT / "cv_fold_scores.csv")
    sens = pd.read_csv(rx.OUT / "sensibilidade_cv.csv")
    final = json.loads((rx.OUT / "final_test.json").read_text(encoding="utf-8"))

    def tab(df, cols):
        return df[cols].round(4).to_dict(orient="records")

    dados = {
        "n_alunos": int(len(X)), "n_atributos": int(X.shape[1]),
        "classes": {k: int(v) for k, v in y.value_counts().items()},
        "hist_nota": {"contagem": contagem.tolist(), "bordas": bordas.tolist()},
        "nota_zero": {k: int(v) for k, v in y[g == 0].value_counts().items()},
        "nota_positiva": {k: int(v) for k, v in y[g > 0].value_counts().items()},
        "medias": X.assign(T=y).groupby("T")[
            ["Curricular units 1st sem (approved)", "Tuition fees up to date", "Age at enrollment"]
        ].mean().round(2).to_dict(),
        "cv": tab(cv, ["scenario", "model", "cv_macro_f1_mean", "cv_macro_f1_std"]),
        "melhores": cv[["scenario", "model", "best_params"]].to_dict(orient="records"),
        "grades": busca(),
        "n_treino": int(len(idx_train)), "n_teste": int(len(X) - len(idx_train)),
        **est,
        **repositorio(),
        "cv_v1": tab(v1, ["scenario", "model", "cv_macro_f1_mean", "test_macro_f1"]),
        "folds": tab(folds, ["scenario", "model", "fold", "macro_f1"]),
        "sensibilidade": tab(sens, ["analise", "scenario", "model", "cv_original", "cv_macro_f1_mean"]),
        "final": {k: final[k] for k in ["scenario", "model", "test_macro_f1", "test_accuracy",
                                         "test_recall_dropout", "cv_macro_f1_mean", "confusion_matrix", "labels"]},
        "final_por_classe": {k: final["classification_report"][k] for k in final["labels"]},
        "cursos": {str(k): v for k, v in CURSOS.items()},
    }
    DOCS.mkdir(exist_ok=True)
    conteudo = (
        "// Gerado por src/exportar_web.py. Não edite à mão.\n"
        f"window.DADOS = {json.dumps(dados, ensure_ascii=False)};\n"
        f"window.MODELO = {json.dumps(modelo, ensure_ascii=False)};\n"
        f"window.ALUNO_BASE = {json.dumps(base, ensure_ascii=False)};\n"
        f"window.CONFERENCIA = {json.dumps(conferencia, ensure_ascii=False)};\n"
    )
    (DOCS / "dados.js").write_text(conteudo, encoding="utf-8")
    print(f"docs/dados.js: {len(conteudo) / 1024:.0f} KB, {len(modelo['atributos'])} atributos no modelo")

    turma = turma_uso(B, y, idx_train, modelo["parametros"])
    uso = ("// Gerado por src/exportar_web.py. Não edite à mão.\n"
           f"window.TURMA = {json.dumps(turma, ensure_ascii=False, separators=(',', ':'))};\n")
    (DOCS / "uso_dados.js").write_text(uso, encoding="utf-8")
    print(f"docs/uso_dados.js: {len(uso) / 1024:.0f} KB, {len(turma['linhas'])} alunos do treino")


if __name__ == "__main__":
    main()
