"""Exporta o modelo da demo e os números dos slides para docs/dados.js.

A página em docs/ (GitHub Pages) não roda Python, então:
- a demo usa a Regressão Logística do cenário B, treinada no mesmo treino
  (macro-F1 0,684 na validação cruzada, empatada com a Random Forest final);
  os pesos e os parâmetros da preparação vão para um JSON e a página faz a conta em JavaScript;
- os gráficos usam os arquivos de results/, sem números digitados à mão.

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


def main():
    X, y = rx.load_data()
    A, B, _, _ = rx.feature_sets(X)
    idx_train, _ = rx.split(X, y)
    modelo, conferencia, base = exportar_modelo(B, y, idx_train)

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


if __name__ == "__main__":
    main()
