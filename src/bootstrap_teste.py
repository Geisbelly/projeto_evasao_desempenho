"""Intervalo de confiança do macro-F1 no teste, por bootstrap das previsões já feitas.

Não treina nem avalia nada de novo: lê a matriz de confusão salva em
results/final_test.json (885 pares de classe real e prevista) e reamostra esses
pares com reposição. O intervalo vale para esse modelo e essas previsões; não
corrige o fato de a divisão de teste já ter sido consultada na versão 1.

Execute a partir da raiz do repositório:  python src/bootstrap_teste.py
"""
import json
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parents[1]
N_REAMOSTRAS = 20_000
SEMENTE = 42


def macro_f1(cm):
    """Macro-F1 de uma ou várias matrizes de confusão (última dimensão: 3x3)."""
    vp = np.diagonal(cm, axis1=-2, axis2=-1)
    real = cm.sum(axis=-1)
    prev = cm.sum(axis=-2)
    with np.errstate(divide="ignore", invalid="ignore"):
        f1 = np.where(real + prev > 0, 2 * vp / (real + prev), 0.0)
    return f1.mean(axis=-1)


def main():
    final = json.loads((RAIZ / "results" / "final_test.json").read_text())
    cm = np.array(final["confusion_matrix"])
    k = cm.shape[0]
    n = int(cm.sum())

    # Uma linha por estudante do teste: (classe real, classe prevista).
    real, prev = np.divmod(np.repeat(np.arange(k * k), cm.ravel()), k)

    rng = np.random.default_rng(SEMENTE)
    amostras = np.empty(N_REAMOSTRAS)
    for i in range(N_REAMOSTRAS):
        idx = rng.integers(0, n, n)
        cm_b = np.bincount(real[idx] * k + prev[idx], minlength=k * k).reshape(k, k)
        amostras[i] = macro_f1(cm_b)

    ic = np.percentile(amostras, [2.5, 97.5])
    saida = {
        "aviso": "Bootstrap das previsões do modelo final; não usa o teste de novo.",
        "modelo": f"{final['model']} ({final['scenario']})",
        "n_teste": n,
        "n_reamostras": N_REAMOSTRAS,
        "semente": SEMENTE,
        "macro_f1_teste": float(macro_f1(cm)),
        "ic95_percentil": [float(ic[0]), float(ic[1])],
        "desvio_padrao_bootstrap": float(amostras.std(ddof=1)),
    }
    (RAIZ / "results" / "bootstrap_teste.json").write_text(
        json.dumps(saida, indent=2, ensure_ascii=False) + "\n")
    print(f"macro-F1 no teste: {saida['macro_f1_teste']:.3f}")
    print(f"IC 95% (bootstrap, {N_REAMOSTRAS} reamostras): {ic[0]:.3f} a {ic[1]:.3f}")


if __name__ == "__main__":
    main()
