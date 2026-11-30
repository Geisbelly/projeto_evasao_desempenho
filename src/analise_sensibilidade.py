"""Análises de sensibilidade, feitas SÓ com validação cruzada no treino.

O conjunto de teste não é lido nem avaliado por este script. A divisão já foi
avaliada nos oito modelos da versão 1 e no modelo final da versão atual
(results/final_test.json). Estas análises respondem a dúvidas levantadas no relatório:

1. Sem atributos financeiros: quanto o desempenho cai se tirarmos
   `Tuition fees up to date` e `Debtor`, cujo momento de registro é incerto?
2. Grade maior para o SVM: na busca original o melhor `C` ficou no limite (3).

Execute a partir da raiz do repositório:  python src/analise_sensibilidade.py
"""
import json

import pandas as pd

import run_experiments as rx

FINANCEIROS = ["Tuition fees up to date", "Debtor"]


def cv_search(X_train, y_train, cv, model, grid):
    search = rx.GridSearchCV(rx.make_pipeline(X_train, model), grid, scoring="f1_macro",
                             cv=cv, n_jobs=-1, refit=False)
    search.fit(X_train, y_train)
    i = search.best_index_
    return {
        "cv_macro_f1_mean": float(search.cv_results_["mean_test_score"][i]),
        "cv_macro_f1_std": float(search.cv_results_["std_test_score"][i]),
        "best_params": json.dumps(search.best_params_, default=str),
    }


def main():
    X, y = rx.load_data()
    A, B, _, _ = rx.feature_sets(X)
    idx_train, _ = rx.split(X, y)  # o índice do teste é descartado de propósito
    y_train = y.loc[idx_train]
    cv = rx.StratifiedKFold(n_splits=5, shuffle=True, random_state=rx.RANDOM_STATE)
    base = pd.read_csv(rx.OUT / "cv_comparison.csv")

    rows = []
    # 1. Sem atributos financeiros, nos dois cenários e nos quatro modelos.
    for nome, feats in [("A_ingresso", A), ("B_ingresso_mais_1o_semestre", B)]:
        X_train = feats.drop(columns=FINANCEIROS).loc[idx_train]
        for model_name, (model, grid) in rx.model_specs().items():
            if model_name == "RandomForest":
                # Com n_jobs=-1 a floresta soma as probabilidades das árvores em paralelo,
                # em ordem variável; diferenças de 1e-16 trocam a classe em empates e o
                # macro-F1 mudava na 3ª casa entre execuções. A busca já roda em paralelo.
                model = model.set_params(n_jobs=1)
            r = cv_search(X_train, y_train, cv, model, grid)
            orig = base[(base.scenario == nome) & (base.model == model_name)].iloc[0]
            rows.append({"analise": "sem_financeiros", "scenario": nome, "model": model_name, **r,
                         "cv_original": float(orig.cv_macro_f1_mean),
                         "diferenca": r["cv_macro_f1_mean"] - float(orig.cv_macro_f1_mean)})
            print(f"sem financeiros  {nome:<30} {model_name:<20} "
                  f"{r['cv_macro_f1_mean']:.3f} (original {orig.cv_macro_f1_mean:.3f})")

    # 2. SVM com grade maior de C, no cenário B.
    grade = {"model__C": [1.0, 3.0, 10.0, 30.0, 100.0], "model__gamma": ["scale", 0.003, 0.01, 0.03]}
    svm = rx.SVC(class_weight="balanced", random_state=rx.RANDOM_STATE)
    r = cv_search(B.loc[idx_train], y_train, cv, svm, grade)
    orig = base[(base.scenario == "B_ingresso_mais_1o_semestre") & (base.model == "SVM")].iloc[0]
    rows.append({"analise": "svm_grade_maior", "scenario": "B_ingresso_mais_1o_semestre", "model": "SVM", **r,
                 "cv_original": float(orig.cv_macro_f1_mean),
                 "diferenca": r["cv_macro_f1_mean"] - float(orig.cv_macro_f1_mean)})
    print(f"SVM grade maior  {r['cv_macro_f1_mean']:.3f} (original {orig.cv_macro_f1_mean:.3f}) {r['best_params']}")

    out = pd.DataFrame(rows)
    out.to_csv(rx.OUT / "sensibilidade_cv.csv", index=False)
    print(f"\nSalvo em {rx.OUT / 'sensibilidade_cv.csv'}")


if __name__ == "__main__":
    main()
