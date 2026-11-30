"""Experimentos reproduzíveis para o projeto de evasão e desempenho acadêmico.

Desenho (versão atual):
- uma única divisão treino/teste estratificada, a mesma para os dois cenários;
- busca de hiperparâmetros e validação cruzada só no treino, para os quatro modelos;
- comparação entre cenários (A x B) e entre modelos feita só com a validação cruzada;
- nesta versão, o teste é avaliado só no modelo final escolhido pela validação cruzada.

Ressalva: a mesma divisão de teste já foi avaliada nos oito modelos da versão 1
(results/versao_1/). O resultado desta versão não é totalmente independente do
histórico do projeto. Não use o teste para selecionar ou ajustar modelos.

Execute a partir da raiz do repositório:  python src/run_experiments.py
"""
from pathlib import Path
import json
import time

import numpy as np
import pandas as pd
from ucimlrepo import fetch_ucirepo
from sklearn.model_selection import train_test_split, StratifiedKFold, GridSearchCV
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.impute import SimpleImputer
from sklearn.metrics import (
    accuracy_score, balanced_accuracy_score, classification_report,
    confusion_matrix, f1_score,
)
from sklearn.linear_model import LogisticRegression
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.svm import SVC

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "results"
RANDOM_STATE = 42
TEST_SIZE = 0.20
LABELS = ["Dropout", "Enrolled", "Graduate"]

# Variáveis codificadas com números, mas sem ordem entre os códigos
# (ex.: Course = 9500 não é "maior" que Course = 9147). Vão para one-hot.
NOMINAL = [
    "Marital Status", "Application mode", "Course", "Previous qualification",
    "Nacionality", "Mother's qualification", "Father's qualification",
    "Mother's occupation", "Father's occupation",
]

ENTRY = [
    "Marital Status", "Application mode", "Application order", "Course",
    "Daytime/evening attendance", "Previous qualification",
    "Previous qualification (grade)", "Nacionality",
    "Mother's qualification", "Father's qualification",
    "Mother's occupation", "Father's occupation", "Admission grade",
    "Displaced", "Educational special needs", "Debtor",
    "Tuition fees up to date", "Gender", "Scholarship holder",
    "Age at enrollment", "International",
    "Unemployment rate", "Inflation rate", "GDP",
]
FIRST_SEM_PREFIX = "Curricular units 1st sem"
SECOND_SEM_PREFIX = "Curricular units 2nd sem"
GRADE_1ST = "Curricular units 1st sem (grade)"


def load_data():
    dataset = fetch_ucirepo(id=697)
    X = dataset.data.features.copy()
    X.columns = [str(c).strip() for c in X.columns]
    y = dataset.data.targets.iloc[:, 0].astype(str).str.strip()
    return X, y


def feature_sets(X):
    missing = [c for c in ENTRY if c not in X.columns]
    if missing:
        raise ValueError(f"Colunas de ingresso não encontradas: {missing}")
    first_sem = [c for c in X.columns if c.startswith(FIRST_SEM_PREFIX)]
    second_sem = [c for c in X.columns if c.startswith(SECOND_SEM_PREFIX)]

    scenario_a = X[ENTRY].copy()
    scenario_b = X[ENTRY + first_sem].copy()
    # Nota 0 no 1º semestre significa "sem nota" (aluno sem nenhuma aprovação),
    # não uma nota real na escala 0-20. Vira ausente; o imputador cria um
    # indicador para esse caso e preenche a nota com a mediana do treino.
    scenario_b.loc[scenario_b[GRADE_1ST] == 0, GRADE_1ST] = np.nan
    return scenario_a, scenario_b, first_sem, second_sem


def make_pipeline(X, model):
    nominal = [c for c in X.columns if c in NOMINAL]
    numeric = [c for c in X.columns if c not in NOMINAL]
    prep = ColumnTransformer([
        ("num", Pipeline([
            ("imputer", SimpleImputer(strategy="median", add_indicator=True)),
            ("scaler", StandardScaler()),
        ]), numeric),
        # Categorias com menos de 10 alunos no treino são agrupadas em "infrequente".
        ("cat", OneHotEncoder(handle_unknown="infrequent_if_exist", min_frequency=10), nominal),
    ])
    return Pipeline([("prep", prep), ("model", model)])


def model_specs():
    return {
        "LogisticRegression": (
            LogisticRegression(max_iter=5000, class_weight="balanced", random_state=RANDOM_STATE),
            {"model__C": [0.01, 0.1, 1.0, 10.0]},
        ),
        "DecisionTree": (
            DecisionTreeClassifier(class_weight="balanced", random_state=RANDOM_STATE),
            {"model__max_depth": [3, 5, 8, None], "model__min_samples_leaf": [1, 10, 30]},
        ),
        "RandomForest": (
            RandomForestClassifier(class_weight="balanced", random_state=RANDOM_STATE, n_jobs=-1),
            {"model__n_estimators": [200, 400], "model__max_depth": [None, 10, 20],
             "model__min_samples_leaf": [1, 3]},
        ),
        "SVM": (
            SVC(class_weight="balanced", random_state=RANDOM_STATE),
            {"model__C": [0.3, 1.0, 3.0], "model__gamma": ["scale", 0.01]},
        ),
    }


def split(X, y):
    """Uma divisão só, compartilhada pelos dois cenários (mesmos alunos no teste)."""
    idx_train, idx_test = train_test_split(
        X.index, test_size=TEST_SIZE, stratify=y, random_state=RANDOM_STATE
    )
    return idx_train, idx_test


def search_models(name, X_train, y_train, cv):
    rows, folds, fitted = [], [], {}
    for model_name, (model, grid) in model_specs().items():
        t0 = time.time()
        search = GridSearchCV(
            make_pipeline(X_train, model), grid, scoring="f1_macro", cv=cv,
            n_jobs=-1, refit=True,
        )
        search.fit(X_train, y_train)
        res, i = search.cv_results_, search.best_index_
        fold_scores = [float(res[f"split{k}_test_score"][i]) for k in range(cv.get_n_splits())]
        rows.append({
            "scenario": name, "model": model_name,
            "cv_macro_f1_mean": float(res["mean_test_score"][i]),
            "cv_macro_f1_std": float(res["std_test_score"][i]),
            "n_configs_testadas": len(res["params"]),
            "best_params": json.dumps(search.best_params_, default=str),
            "segundos": round(time.time() - t0, 1),
        })
        for k, s in enumerate(fold_scores):
            folds.append({"scenario": name, "model": model_name, "fold": k, "macro_f1": s})
        fitted[model_name] = search.best_estimator_
        print(f"  {name:<30} {model_name:<20} CV macro-F1 = {rows[-1]['cv_macro_f1_mean']:.3f} "
              f"(± {rows[-1]['cv_macro_f1_std']:.3f})  {search.best_params_}")
    return rows, folds, fitted


def main():
    OUT.mkdir(exist_ok=True)
    X, y = load_data()
    scenario_a, scenario_b, first_sem, second_sem = feature_sets(X)
    idx_train, idx_test = split(X, y)
    y_train, y_test = y.loc[idx_train], y.loc[idx_test]
    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=RANDOM_STATE)

    print(f"Treino: {len(idx_train)} alunos | Teste (reservado): {len(idx_test)} alunos\n")
    rows, folds, fitted = [], [], {}
    for name, features in [("A_ingresso", scenario_a), ("B_ingresso_mais_1o_semestre", scenario_b)]:
        r, f, m = search_models(name, features.loc[idx_train], y_train, cv)
        rows += r
        folds += f
        fitted[name] = m

    cv_table = pd.DataFrame(rows).sort_values("cv_macro_f1_mean", ascending=False)
    cv_table.to_csv(OUT / "cv_comparison.csv", index=False)
    fold_table = pd.DataFrame(folds)
    fold_table.to_csv(OUT / "cv_fold_scores.csv", index=False)

    # Diferença B - A por modelo, partição a partição (mesmas partições nos dois cenários).
    wide = fold_table.pivot_table(index=["model", "fold"], columns="scenario", values="macro_f1")
    gain = (wide["B_ingresso_mais_1o_semestre"] - wide["A_ingresso"]).groupby("model")
    gain_table = pd.DataFrame({"ganho_medio_B_menos_A": gain.mean(),
                               "ganho_min": gain.min(), "ganho_max": gain.max()})
    gain_table.to_csv(OUT / "cv_ganho_cenario_B.csv")

    # Modelo final: maior macro-F1 médio na validação cruzada. Só ele vê o teste.
    best = cv_table.iloc[0]
    final_model = fitted[best["scenario"]][best["model"]]
    X_test = (scenario_a if best["scenario"] == "A_ingresso" else scenario_b).loc[idx_test]
    pred = final_model.predict(X_test)
    report = classification_report(y_test, pred, labels=LABELS, output_dict=True, zero_division=0)
    final = {
        "aviso": "Avaliação do modelo final no teste. A mesma divisão já foi consultada na versão 1 (results/versao_1/). Não rodar de novo para escolher modelo.",
        "scenario": best["scenario"], "model": best["model"],
        "best_params": json.loads(best["best_params"]),
        "cv_macro_f1_mean": float(best["cv_macro_f1_mean"]),
        "test_macro_f1": float(f1_score(y_test, pred, average="macro")),
        "test_accuracy": float(accuracy_score(y_test, pred)),
        "test_balanced_accuracy": float(balanced_accuracy_score(y_test, pred)),
        "test_recall_dropout": float(report["Dropout"]["recall"]),
        "classification_report": report,
        "labels": LABELS,
        "confusion_matrix": confusion_matrix(y_test, pred, labels=LABELS).tolist(),
        "n_test": int(len(y_test)),
    }
    with open(OUT / "final_test.json", "w", encoding="utf-8") as fh:
        json.dump(final, fh, ensure_ascii=False, indent=2)

    metadata = {
        "dataset_id": 697, "n_rows": int(X.shape[0]), "n_predictors": int(X.shape[1]),
        "target_distribution": {k: int(v) for k, v in y.value_counts().items()},
        "scenario_A_features": ENTRY,
        "first_semester_features": first_sem,
        "excluded_second_semester_features": second_sem,
        "nominal_one_hot": NOMINAL,
        "grade_zero_as_missing": GRADE_1ST,
        "n_train": int(len(idx_train)), "n_test": int(len(idx_test)),
        "random_state": RANDOM_STATE, "test_size": TEST_SIZE,
        "cv": "StratifiedKFold(n_splits=5, shuffle=True, random_state=42)",
        "primary_metric": "f1_macro",
    }
    with open(OUT / "experiment_metadata.json", "w", encoding="utf-8") as fh:
        json.dump(metadata, fh, ensure_ascii=False, indent=2)

    print("\nValidação cruzada (treino):")
    print(cv_table[["scenario", "model", "cv_macro_f1_mean", "cv_macro_f1_std"]].to_string(index=False))
    print("\nGanho do cenário B sobre o A (macro-F1, por partição):")
    print(gain_table.round(3).to_string())
    print(f"\nModelo final: {best['scenario']} / {best['model']}")
    print(f"Teste (avaliação final da versão atual): macro-F1 = {final['test_macro_f1']:.3f} | "
          f"acurácia = {final['test_accuracy']:.3f} | recall Dropout = {final['test_recall_dropout']:.3f}")
    print(f"Arquivos em {OUT}")


if __name__ == "__main__":
    main()
