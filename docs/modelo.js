// Reproduz em JavaScript o Pipeline do scikit-learn exportado por src/exportar_web.py:
// imputação (mediana + indicador) -> padronização -> one-hot -> regressão logística multinomial (softmax).
(function () {
  const M = window.MODELO;
  const N = M.atributos.length;
  const nNum = M.numerico.colunas.length;

  function vetor(aluno) {
    const x = new Array(N).fill(0);
    const brutos = M.numerico.colunas.map((col, i) => {
      let v = aluno[col];
      if (col === M.nota_zero_vira_ausente && v === 0) v = NaN;
      return v;
    });
    const imputados = brutos.map((v, i) => (Number.isNaN(v) || v == null ? M.numerico.mediana[i] : v));
    const indicadores = M.numerico.indicadores.map(col => {
      const v = brutos[M.numerico.colunas.indexOf(col)];
      return Number.isNaN(v) || v == null ? 1 : 0;
    });
    const bloco = imputados.concat(indicadores);
    bloco.forEach((v, i) => { x[i] = (v - M.numerico.media[i]) / M.numerico.escala[i]; });
    M.categorico.forEach(c => {
      const chave = String(Math.round(aluno[c.coluna]));
      const idx = chave in c.mapa ? c.mapa[chave] : c.desconhecido;
      if (idx !== null && idx !== undefined) x[idx] = 1;
    });
    return x;
  }

  function prever(aluno) {
    const x = vetor(aluno);
    const logits = M.coef.map((w, k) => M.intercepto[k] + w.reduce((s, wj, j) => s + wj * x[j], 0));
    const m = Math.max(...logits);
    const e = logits.map(l => Math.exp(l - m));
    const soma = e.reduce((a, b) => a + b, 0);
    return { proba: e.map(v => v / soma), x };
  }

  // Quanto cada atributo empurra a classe k, em relação a um aluno de referência.
  function contribuicoes(aluno, referencia, k) {
    const x = vetor(aluno), r = vetor(referencia);
    return M.atributos.map((nome, j) => ({ nome, valor: M.coef[k][j] * (x[j] - r[j]) }))
      .filter(c => Math.abs(c.valor) > 1e-9);
  }

  function conferir() {
    let iguais = 0, maiorErro = 0;
    window.CONFERENCIA.forEach(caso => {
      const p = prever(caso.entrada).proba;
      const erro = Math.max(...p.map((v, i) => Math.abs(v - caso.proba[i])));
      maiorErro = Math.max(maiorErro, erro);
      if (erro < 1e-4) iguais++;
    });
    return { iguais, total: window.CONFERENCIA.length, maiorErro };
  }

  window.Modelo = { prever, contribuicoes, conferir, classes: M.classes, nNum };
})();
