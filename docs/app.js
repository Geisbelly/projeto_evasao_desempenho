(function () {
  const D = window.DADOS;
  const NS = "http://www.w3.org/2000/svg";
  const CLASSES = ["Dropout", "Enrolled", "Graduate"];
  const PT = { Dropout: "Evadiu", Enrolled: "Matriculado", Graduate: "Concluiu" };
  const COR = { Dropout: "var(--evadiu)", Enrolled: "var(--matriculado)", Graduate: "var(--concluiu)" };
  const MODELOS = { RandomForest: "Random Forest", SVM: "SVM", LogisticRegression: "Regressão Logística", DecisionTree: "Árvore de Decisão" };
  const ORDEM = ["RandomForest", "SVM", "LogisticRegression", "DecisionTree"];
  const A = "A_ingresso", B = "B_ingresso_mais_1o_semestre";
  const fmt = (v, c = 3) => v.toFixed(c).replace(".", ",");
  const sinal = v => (v >= 0 ? "+" : "−") + fmt(Math.abs(v));
  const $ = s => document.querySelector(s);
  const espera = ms => new Promise(r => setTimeout(r, ms));

  function svg(tag, attrs = {}, pai) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (pai) pai.appendChild(e);
    return e;
  }
  function texto(pai, x, y, conteudo, attrs = {}) {
    const t = svg("text", Object.assign({ x, y, "font-size": 30, fill: "var(--tinta)" }, attrs), pai);
    t.textContent = conteudo;
    return t;
  }
  function desenha(el, dur = 900, atraso = 0) {
    const L = el.getTotalLength ? el.getTotalLength() : 1000;
    el.style.strokeDasharray = L;
    el.style.strokeDashoffset = L;
    el.getBoundingClientRect();
    el.style.transition = `stroke-dashoffset ${dur}ms ease ${atraso}ms`;
    requestAnimationFrame(() => (el.style.strokeDashoffset = 0));
  }
  function surge(el, atraso = 0, dur = 450) {
    el.style.opacity = 0;
    el.style.transition = `opacity ${dur}ms ease ${atraso}ms`;
    requestAnimationFrame(() => requestAnimationFrame(() => (el.style.opacity = 1)));
  }
  function conta(el, alvo, dur = 1200, casas = 3, sufixo = "") {
    const t0 = performance.now();
    const passo = t => {
      const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = (casas === 0 ? Math.round(alvo * e).toLocaleString("pt-BR") : fmt(alvo * e, casas)) + sufixo;
      if (p < 1) requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  }
  const cv = (cen, mod) => D.cv.find(r => r.scenario === cen && r.model === mod);

  // ---------- slides ----------
  const montar = {};

  // 1. capa: só CSS
  montar.capa = () => {};

  // 2. waffle
  montar.classes = async () => {
    const w = $("#waffle"), leg = $("#legenda-classes");
    w.innerHTML = ""; leg.innerHTML = "";
    const total = D.n_alunos;
    const ordem = ["Graduate", "Dropout", "Enrolled"];
    const brutos = ordem.map(c => (D.classes[c] / total) * 100);
    const cotas = brutos.map(Math.floor);
    let falta = 100 - cotas.reduce((a, b) => a + b, 0);
    brutos.map((v, i) => [v - cotas[i], i]).sort((a, b) => b[0] - a[0]).slice(0, falta).forEach(([, i]) => cotas[i]++);
    const cores = [];
    ordem.forEach((c, i) => { for (let k = 0; k < cotas[i]; k++) cores.push(COR[c]); });
    const celulas = cores.map(() => { const i = document.createElement("i"); w.appendChild(i); return i; });
    ordem.forEach((c, i) => {
      const it = document.createElement("div"); it.className = "item";
      it.innerHTML = `<span class="num" style="color:${COR[c]}">0</span><span>${PT[c]} <span class="fraco">· ${fmt(D.classes[c] / total * 100, 1)}%</span></span>`;
      leg.appendChild(it); surge(it, 300 + i * 450);
      setTimeout(() => conta(it.querySelector(".num"), D.classes[c], 1000, 0), 300 + i * 450);
    });
    await espera(200);
    celulas.forEach((el, i) => setTimeout(() => { el.style.background = cores[i]; el.style.transform = "scale(1)"; }, i * 14));
  };

  // 3. linha do tempo
  montar.cenarios = () => {
    const s = $("#linha-tempo"); s.innerHTML = "";
    const y = 300, xs = [120, 470, 820, 1170];
    const rot = ["Matrícula", "1º semestre", "2º semestre", "Desfecho"];
    const linha = svg("path", { d: `M60 ${y} H1240`, stroke: "var(--tinta)", "stroke-width": 6, fill: "none", "stroke-linecap": "round" }, s);
    desenha(linha, 900);
    xs.forEach((x, i) => {
      const g = svg("g", {}, s);
      svg("circle", { cx: x, cy: y, r: 24, fill: i === 3 ? "var(--papel)" : "var(--tinta)", stroke: "var(--tinta)", "stroke-width": 5 }, g);
      texto(g, x, y + 72, rot[i], { "text-anchor": "middle", "font-size": 36, "font-weight": 600 });
      surge(g, 300 + i * 250);
    });
    CLASSES.forEach((c, i) => { const p = svg("circle", { cx: 1150 + i * 22, cy: y, r: 9, fill: COR[c] }, s); surge(p, 1300); });
    const chave = (x1, x2, yy, rotulo, cor, atraso) => {
      const g = svg("g", {}, s);
      const p = svg("path", { d: `M${x1} ${yy + 40} V${yy} H${x2} V${yy + 40}`, fill: "none", stroke: cor, "stroke-width": 7, "stroke-linejoin": "round", "stroke-linecap": "round" }, g);
      texto(g, x1, yy - 18, rotulo, { "font-size": 36, "font-weight": 700, fill: cor });
      surge(g, atraso); desenha(p, 700, atraso);
    };
    chave(70, 250, 200, "Cenário A · 24 atributos", "var(--tinta-2)", 1400);
    chave(70, 620, 95, "Cenário B · 30 atributos", "var(--azul)", 2000);
    const x = svg("path", { d: `M${xs[2] - 46} ${y - 46} L${xs[2] + 46} ${y + 46} M${xs[2] + 46} ${y - 46} L${xs[2] - 46} ${y + 46}`, stroke: "var(--vermelho)", "stroke-width": 10, "stroke-linecap": "round", fill: "none" }, s);
    desenha(x, 500, 2600);
    const nota = texto(s, xs[2], y + 150, "fora dos dois: chegaria tarde demais", { "text-anchor": "middle", "font-size": 36, fill: "var(--vermelho)", "font-family": "var(--mao)" });
    surge(nota, 2900);
  };

  // 4. histograma
  montar.zero = () => {
    const s = $("#histograma"); s.innerHTML = "";
    const { contagem } = D.hist_nota;
    const L = 80, R = 840, T = 30, Bt = 480, ymax = 760;
    const bw = (R - L) / contagem.length;
    [0, 200, 400, 600].forEach(v => {
      const yy = Bt - (v / ymax) * (Bt - T);
      svg("line", { x1: L, x2: R, y1: yy, y2: yy, stroke: "rgba(31,42,68,.12)", "stroke-width": 2 }, s);
      texto(s, L - 12, yy + 9, v, { "text-anchor": "end", "font-size": 24, fill: "var(--tinta-2)" });
    });
    contagem.forEach((c, i) => {
      if (!c) return;
      const h = (c / ymax) * (Bt - T);
      const r = svg("rect", { x: L + i * bw + 1.5, y: Bt - h, width: bw - 3, height: h, rx: 3, fill: i === 0 ? "var(--evadiu)" : "var(--azul)", opacity: i === 0 ? 1 : 0.75 }, s);
      r.style.transformBox = "fill-box"; r.style.transformOrigin = "bottom"; r.style.transform = "scaleY(0)";
      r.style.transition = `transform .6s cubic-bezier(.2,1.2,.4,1) ${i === 0 ? 1500 : 200 + i * 25}ms`;
      requestAnimationFrame(() => requestAnimationFrame(() => (r.style.transform = "scaleY(1)")));
    });
    svg("line", { x1: L, x2: R, y1: Bt, y2: Bt, stroke: "var(--tinta)", "stroke-width": 3 }, s);
    [0, 5, 10, 15, 20].forEach(v => texto(s, L + (v / 20) * (R - L), Bt + 36, v, { "text-anchor": "middle", "font-size": 26 }));
    texto(s, (L + R) / 2, Bt + 76, "nota média do 1º semestre (0 a 20)", { "text-anchor": "middle", "font-size": 28, fill: "var(--tinta-2)" });
    const yz = Bt - (contagem[0] / ymax) * (Bt - T);
    const anel = svg("ellipse", { cx: L + bw / 2 + 2, cy: (yz + Bt) / 2, rx: 34, ry: (Bt - yz) / 2 + 30, fill: "none", stroke: "var(--vermelho)", "stroke-width": 6, transform: `rotate(-4 ${L + bw / 2} ${(yz + Bt) / 2})` }, s);
    desenha(anel, 700, 2200);
    const seta = svg("path", { d: `M${L + 210} ${T + 60} Q ${L + 120} ${T + 40} ${L + 50} ${T + 90}`, fill: "none", stroke: "var(--vermelho)", "stroke-width": 5, "stroke-linecap": "round" }, s);
    desenha(seta, 500, 2700);
    surge(texto(s, L + 220, T + 70, "nenhuma aprovação", { "font-size": 32, fill: "var(--vermelho)", "font-family": "var(--mao)" }), 2900);
    const nz = D.nota_zero, tot = Object.values(nz).reduce((a, b) => a + b, 0);
    $("#n-zero").textContent = tot.toLocaleString("pt-BR");
    $("#pct-zero").textContent = Math.round(nz.Dropout / tot * 100) + "%";
  };

  // 5. disciplinas aprovadas
  montar.aprovadas = () => {
    const box = $("#aprovadas"); box.innerHTML = "";
    const ap = D.medias["Curricular units 1st sem (approved)"], men = D.medias["Tuition fees up to date"];
    CLASSES.forEach((c, i) => {
      const linha = document.createElement("div");
      linha.style.cssText = "display:grid; grid-template-columns:290px 600px 1fr; align-items:center; gap:26px";
      const v = ap[c];
      let quad = "";
      for (let k = 0; k < 7; k++) {
        const f = Math.max(0, Math.min(1, v - k));
        quad += `<span style="display:inline-block; width:68px; height:68px; margin-right:12px; border:4px solid ${COR[c]}; border-radius:10px; overflow:hidden; vertical-align:middle"><span class="enche-q" data-f="${f}" style="display:block; height:100%; width:0; background:${COR[c]}; transition:width .5s ease ${600 + i * 500 + k * 120}ms"></span></span>`;
      }
      linha.innerHTML = `<span style="font:700 48px var(--serif); color:${COR[c]}">${PT[c]}</span><span>${quad}</span>
        <span class="medio" style="white-space:nowrap"><b class="num" style="font-size:56px">${fmt(v, 1)}</b> aprovadas<br><span class="fraco" style="font-size:30px">mensalidade em dia: ${Math.round(men[c] * 100)}%</span></span>`;
      box.appendChild(linha); surge(linha, 200 + i * 500);
    });
    requestAnimationFrame(() => requestAnimationFrame(() => box.querySelectorAll(".enche-q").forEach(e => (e.style.width = e.dataset.f * 100 + "%"))));
  };

  // 6. checklist
  const CHECK = '<svg viewBox="0 0 46 46"><path d="M8 25 L19 35 L39 11"/></svg>';
  montar.preparacao = () => {
    const itens = document.querySelectorAll("#checklist li");
    itens.forEach((li, i) => {
      if (!li.querySelector("svg")) li.insertAdjacentHTML("afterbegin", CHECK);
      li.classList.remove("feito");
      setTimeout(() => li.classList.add("feito"), 1700 + i * 380);
    });
  };

  // 7. o cofre do teste
  function desenhaCofre(versao) {
    const s = $("#cofre"); s.innerHTML = "";
    document.querySelectorAll("[data-versao]").forEach(b => b.classList.toggle("on", +b.dataset.versao === versao));
    const chips = [];
    [A, B].forEach((cen, ci) => ORDEM.forEach((m, mi) => chips.push({ cen, m, i: ci * 4 + mi })));
    const yChip = i => 18 + i * 62;
    const vencedor = c => c.cen === D.final.scenario && c.m === D.final.model;
    chips.forEach(c => {
      const g = svg("g", {}, s);
      const ganha = versao === 2 && vencedor(c);
      svg("rect", { x: 0, y: yChip(c.i), width: 400, height: 50, rx: 10, fill: "#fffdf6", stroke: ganha ? "var(--concluiu)" : "var(--tinta)", "stroke-width": ganha ? 5 : 2.5 }, g);
      texto(g, 16, yChip(c.i) + 35, `${c.cen === A ? "A" : "B"} · ${MODELOS[c.m]}`, { "font-size": 27, "font-weight": c.cen === B ? 700 : 400 });
      surge(g, c.i * 60);
    });
    const env = svg("g", {}, s);
    svg("rect", { x: 1010, y: 160, width: 280, height: 190, rx: 12, fill: "#fffdf6", stroke: "var(--tinta)", "stroke-width": 4 }, env);
    svg("path", { d: "M1010 172 L1150 270 L1290 172", fill: "none", stroke: "var(--tinta)", "stroke-width": 4 }, env);
    texto(env, 1150, 320, "TESTE · 885 alunos", { "text-anchor": "middle", "font-size": 28, "font-weight": 700 });
    const carimbo = (txt, cor) => {
      const g = svg("g", { transform: "rotate(-10 1150 110)" }, s);
      svg("rect", { x: 1040, y: 72, width: 220, height: 70, rx: 10, fill: "none", stroke: cor, "stroke-width": 6 }, g);
      texto(g, 1150, 120, txt, { "text-anchor": "middle", "font-size": 38, "font-weight": 800, fill: cor });
      surge(g, 1600, 300);
    };
    const leg = $("#legenda-cofre");
    if (versao === 1) {
      chips.forEach(c => {
        const p = svg("path", { d: `M400 ${yChip(c.i) + 25} C 700 ${yChip(c.i) + 25}, 760 255, 1005 255`, fill: "none", stroke: "var(--vermelho)", "stroke-width": 4, opacity: 0.85 }, s);
        desenha(p, 700, 500 + c.i * 90);
      });
      carimbo("aberto 8×", "var(--vermelho)");
      leg.innerHTML = 'Os 8 modelos eram avaliados direto no teste. <span class="vermelho">Escolher olhando o teste faz dele mais uma validação, e o número final fica otimista.</span>';
    } else {
      const g = svg("g", {}, s);
      svg("rect", { x: 520, y: 90, width: 340, height: 330, rx: 16, fill: "rgba(43,76,155,.06)", stroke: "var(--azul)", "stroke-width": 4 }, g);
      texto(g, 690, 135, "validação cruzada", { "text-anchor": "middle", "font-size": 30, "font-weight": 700, fill: "var(--azul)" });
      for (let k = 0; k < 5; k++) {
        for (let j = 0; j < 5; j++) svg("rect", { x: 550 + j * 58, y: 165 + k * 46, width: 52, height: 34, rx: 6, fill: j === k ? "var(--azul)" : "rgba(43,76,155,.22)" }, g);
      }
      texto(g, 690, 405, "5 partições · só treino", { "text-anchor": "middle", "font-size": 24, fill: "var(--tinta-2)" });
      surge(g, 300);
      chips.forEach(c => {
        const p = svg("path", { d: `M400 ${yChip(c.i) + 25} C 460 ${yChip(c.i) + 25}, 470 255, 518 255`, fill: "none", stroke: "var(--azul)", "stroke-width": 3, opacity: 0.6 }, s);
        desenha(p, 500, 600 + c.i * 50);
      });
      const v = svg("path", { d: "M862 255 H1005", fill: "none", stroke: "var(--concluiu)", "stroke-width": 9, "stroke-linecap": "round" }, s);
      desenha(v, 500, 1200);
      surge(texto(s, 932, 232, MODELOS[D.final.model], { "text-anchor": "middle", "font-size": 22, "font-weight": 700, fill: "var(--concluiu)" }), 1300);
      carimbo("só o final", "var(--concluiu)");
      leg.innerHTML = 'Toda comparação acontece na validação cruzada. <span class="concluiu"><b>Nesta versão, só o modelo escolhido vê o teste.</b></span> <span class="fraco">(mesma divisão da versão 1)</span>';
    }
  }
  document.querySelectorAll("[data-versao]").forEach(b => b.addEventListener("click", () => desenhaCofre(+b.dataset.versao)));
  montar.cofre = () => desenhaCofre(1);

  // 8. halteres A -> B
  montar.halteres = () => {
    const s = $("#halteres"); s.innerHTML = "";
    const x0 = 0.45, x1 = 0.75, L = 380, R = 1250;
    const X = v => L + (v - x0) / (x1 - x0) * (R - L);
    [0.5, 0.55, 0.6, 0.65, 0.7, 0.75].forEach(v => {
      svg("line", { x1: X(v), x2: X(v), y1: 30, y2: 500, stroke: "rgba(31,42,68,.12)", "stroke-width": 2 }, s);
      texto(s, X(v), 540, fmt(v, 2), { "text-anchor": "middle", "font-size": 26, fill: "var(--tinta-2)" });
    });
    ORDEM.forEach((m, i) => {
      const y = 80 + i * 120, a = cv(A, m).cv_macro_f1_mean, b = cv(B, m).cv_macro_f1_mean;
      texto(s, 0, y + 12, MODELOS[m], { "font-size": 36, "font-weight": 600 });
      const ln = svg("line", { x1: X(a), x2: X(a), y1: y, y2: y, stroke: "var(--azul)", "stroke-width": 10, "stroke-linecap": "round", opacity: 0.45 }, s);
      ln.style.transition = `all .9s cubic-bezier(.3,1.1,.4,1) ${700 + i * 250}ms`;
      requestAnimationFrame(() => requestAnimationFrame(() => ln.setAttribute("x2", X(b))));
      const ca = svg("circle", { cx: X(a), cy: y, r: 17, fill: "var(--papel)", stroke: "var(--tinta)", "stroke-width": 5 }, s); surge(ca, 200 + i * 150);
      texto(s, X(a), y - 30, fmt(a), { "text-anchor": "middle", "font-size": 24, fill: "var(--tinta-2)" });
      const cb = svg("circle", { cx: X(b), cy: y, r: 19, fill: "var(--azul)" }, s); surge(cb, 1400 + i * 250);
      surge(texto(s, X(b), y - 32, fmt(b), { "text-anchor": "middle", "font-size": 28, "font-weight": 700, fill: "var(--azul)" }), 1400 + i * 250);
      surge(texto(s, X(b) + 40, y + 12, sinal(b - a).slice(0, 5), { "font-size": 34, fill: "var(--concluiu)", "font-family": "var(--mao)", "font-weight": 700 }), 1700 + i * 250);
    });
  };

  // 9. vinte comparações
  montar.vinte = () => {
    const s = $("#vinte"); s.innerHTML = "";
    const dobra = (cen, m, f) => D.folds.find(r => r.scenario === cen && r.model === m && r.fold === f).macro_f1;
    let menor = 1, n = 0;
    for (let f = 0; f < 5; f++) texto(s, 470 + f * 165, 34, `partição ${f + 1}`, { "text-anchor": "middle", "font-size": 26, fill: "var(--tinta-2)" });
    ORDEM.forEach((m, i) => {
      const base = 140 + i * 108;
      texto(s, 0, base - 10, MODELOS[m], { "font-size": 34, "font-weight": 600 });
      svg("line", { x1: 380, x2: 1260, y1: base, y2: base, stroke: "rgba(31,42,68,.25)", "stroke-width": 2, "stroke-dasharray": "6 6" }, s);
      for (let f = 0; f < 5; f++) {
        const g = dobra(B, m, f) - dobra(A, m, f); menor = Math.min(menor, g); n++;
        const h = g / 0.16 * 70, x = 470 + f * 165;
        const r = svg("rect", { x: x - 34, y: base - h, width: 68, height: h, rx: 6, fill: "var(--concluiu)" }, s);
        r.style.transformBox = "fill-box"; r.style.transformOrigin = "bottom"; r.style.transform = "scaleY(0)";
        r.style.transition = `transform .45s cubic-bezier(.2,1.5,.4,1) ${300 + n * 110}ms`;
        requestAnimationFrame(() => requestAnimationFrame(() => (r.style.transform = "scaleY(1)")));
        surge(texto(s, x, base + 32, "+" + fmt(g, 2), { "text-anchor": "middle", "font-size": 24, fill: "var(--tinta-2)" }), 400 + n * 110);
      }
    });
    surge(texto(s, 1260, 545, `menor ganho: +${fmt(menor)}`, { "text-anchor": "end", "font-size": 36, "font-family": "var(--mao)", fill: "var(--azul)" }), 2800);
    surge(texto(s, 0, 545, "barra = macro-F1 do B − do A, na mesma partição", { "font-size": 26, fill: "var(--tinta-2)" }), 2800);
  };

  // 10. versão 1 x versão 2
  const NOTA_V = { DecisionTree: "folha com 30+ alunos", LogisticRegression: "one-hot nos códigos", SVM: "one-hot + C e gamma", RandomForest: "quase igual" };
  function desenhaVersoes(cen) {
    const s = $("#versoes"); s.innerHTML = "";
    document.querySelectorAll("[data-cenario]").forEach(b => b.classList.toggle("on", b.dataset.cenario === cen));
    const x0 = 0.4, x1 = 0.72, L = 380, R = 880;
    const X = v => L + (v - x0) / (x1 - x0) * (R - L);
    ORDEM.forEach((m, i) => {
      const y = 30 + i * 132;
      const v1 = D.cv_v1.find(r => r.scenario === cen && r.model === m).cv_macro_f1_mean;
      const v2 = cv(cen, m).cv_macro_f1_mean;
      texto(s, 0, y + 50, MODELOS[m], { "font-size": 34, "font-weight": 600 });
      [[v1, "rgba(31,42,68,.28)", "versão 1", 0], [v2, "var(--azul)", "versão 2", 46]].forEach(([v, cor, rot, dy], k) => {
        const r = svg("rect", { x: L, y: y + dy, width: 0, height: 38, rx: 8, fill: cor }, s);
        r.style.transition = `width .7s ease ${200 + i * 200 + k * 300}ms`;
        requestAnimationFrame(() => requestAnimationFrame(() => r.setAttribute("width", X(v) - L)));
        surge(texto(s, X(v) + 12, y + dy + 30, `${fmt(v)}`, { "font-size": 26, fill: k ? "var(--azul)" : "var(--tinta-2)", "font-weight": k ? 700 : 400 }), 700 + i * 200 + k * 300);
      });
      const d = v2 - v1;
      surge(texto(s, 1000, y + 46, sinal(d).slice(0, 5), { "font-size": 40, "font-weight": 700, "font-family": "var(--mao)", fill: d > 0.02 ? "var(--concluiu)" : "var(--tinta-2)" }), 1300 + i * 200);
      surge(texto(s, 1000, y + 80, NOTA_V[m], { "font-size": 24, fill: "var(--tinta-2)" }), 1300 + i * 200);
    });
    texto(s, 0, 552, "macro-F1 na validação cruzada · mesma divisão e mesmas partições nas duas versões", { "font-size": 24, fill: "var(--tinta-2)" });
  }
  document.querySelectorAll("[data-cenario]").forEach(b => b.addEventListener("click", () => desenhaVersoes(b.dataset.cenario)));
  montar.versoes = () => desenhaVersoes(B);

  // 11. teste + matriz
  montar.teste = () => {
    const f = D.final, cm = f.confusion_matrix, lab = f.labels;
    conta($("#contador-f1"), f.test_macro_f1, 1600);
    $("#cv-final").textContent = fmt(f.cv_macro_f1_mean);
    const ev = lab.indexOf("Dropout"), totEv = cm[ev].reduce((a, b) => a + b, 0);
    $("#recall-ev").textContent = `${cm[ev][ev]} de ${totEv} (${Math.round(f.test_recall_dropout * 100)}%)`;
    const m = $("#matriz"); m.innerHTML = "";
    const add = (html, cls, st = "") => { const d = document.createElement("div"); d.className = cls; d.innerHTML = html; d.style.cssText = st; m.appendChild(d); return d; };
    add('<span class="fraco" style="font-size:24px">real ↓ · previsto →</span>', "rot topo");
    lab.forEach(c => add(PT[c], "rot topo", `color:${COR[c]}`));
    lab.forEach((real, i) => {
      add(PT[real], "rot", `color:${COR[real]}`);
      const tot = cm[i].reduce((a, b) => a + b, 0);
      lab.forEach((prev, j) => {
        const v = cm[i][j], p = v / tot;
        const fundo = i === j ? `color-mix(in srgb, ${COR[real]} ${Math.round(25 + p * 75)}%, #fffdf6)` : `rgba(192,57,43,${(0.08 + p * 0.9).toFixed(2)})`;
        const d = add(v, "cel", `background:${fundo}; color:${i === j || p > 0.25 ? "#fff" : "var(--tinta)"}; opacity:0; transition: opacity .4s ease ${1200 + (i * 3 + j) * 120}ms, transform .2s`);
        requestAnimationFrame(() => requestAnimationFrame(() => (d.style.opacity = 1)));
        d.addEventListener("mouseenter", () => {
          const pct = Math.round(p * 100);
          $("#explica-cel").innerHTML = i === j
            ? `${v} dos ${tot} que ${PT[real] === "Matriculado" ? "continuaram matriculados" : PT[real] === "Evadiu" ? "evadiram" : "concluíram"} foram reconhecidos (${pct}%).`
            : `${v} alunos que <b>${PT[real].toLowerCase()}</b> foram previstos como <b>${PT[prev].toLowerCase()}</b> (${pct}% da linha)${real === "Dropout" ? ": evasão que passaria despercebida." : prev === "Dropout" ? ": alarme falso de evasão." : "."}`;
        });
      });
    });
    $("#explica-cel").textContent = "Passe o mouse numa célula.";
  };

  // 12. inclinação com/sem financeiros
  montar.sensibilidade = () => {
    const s = $("#inclinacao"); s.innerHTML = "";
    const y0 = 0.46, y1 = 0.72, T = 50, Bt = 500, xa = 360, xb = 860;
    const Y = v => Bt - (v - y0) / (y1 - y0) * (Bt - T);
    texto(s, xa, 30, "com mensalidade e dívida", { "text-anchor": "middle", "font-size": 28, "font-weight": 700 });
    texto(s, xb, 30, "sem", { "text-anchor": "middle", "font-size": 28, "font-weight": 700 });
    [xa, xb].forEach(x => svg("line", { x1: x, x2: x, y1: T, y2: Bt, stroke: "rgba(31,42,68,.25)", "stroke-width": 3 }, s));
    [0.5, 0.55, 0.6, 0.65, 0.7].forEach(v => texto(s, xa - 30, Y(v) + 8, fmt(v, 2), { "text-anchor": "end", "font-size": 22, fill: "var(--tinta-2)" }));
    const sens = D.sensibilidade.filter(r => r.analise === "sem_financeiros");
    [A, B].forEach((cen, ci) => {
      ORDEM.forEach((m, i) => {
        const r = sens.find(q => q.scenario === cen && q.model === m);
        const cor = cen === B ? "var(--azul)" : "var(--tinta-2)";
        const p = svg("path", { d: `M${xa} ${Y(r.cv_original)} L${xb} ${Y(r.cv_macro_f1_mean)}`, stroke: cor, "stroke-width": cen === B ? 6 : 4, fill: "none", "stroke-dasharray": cen === A ? "10 8" : "", opacity: cen === B ? 0.9 : 0.55 }, s);
        if (cen === B) desenha(p, 800, 300 + i * 200); else surge(p, 1400 + i * 100);
        svg("circle", { cx: xa, cy: Y(r.cv_original), r: 8, fill: cor }, s);
        const c = svg("circle", { cx: xb, cy: Y(r.cv_macro_f1_mean), r: 8, fill: cor }, s); surge(c, 900 + ci * 600 + i * 200);
      });
      const ys = ORDEM.map(m => Y(sens.find(q => q.scenario === cen && q.model === m).cv_macro_f1_mean));
      const meio = ys.reduce((a, b) => a + b, 0) / ys.length;
      surge(texto(s, xb + 40, meio + 10, cen === B ? "B · ingresso + 1º sem." : "A · só ingresso", { "font-size": 32, "font-weight": 700, fill: cen === B ? "var(--azul)" : "var(--tinta-2)" }), 1200 + ci * 600);
    });
    const ganhos = ORDEM.map(m => sens.find(q => q.scenario === B && q.model === m).cv_macro_f1_mean - sens.find(q => q.scenario === A && q.model === m).cv_macro_f1_mean);
    const yb = Y(0.66), ya = Y(0.545);
    const chave = svg("path", { d: `M1160 ${yb} q 26 0 26 26 V${(yb + ya) / 2 - 14} q 0 14 18 14 q -18 0 -18 14 V${ya - 26} q 0 26 -26 26`, fill: "none", stroke: "var(--concluiu)", "stroke-width": 5 }, s);
    desenha(chave, 700, 2300);
    surge(texto(s, 1210, (yb + ya) / 2 + 12, `+${fmt(Math.min(...ganhos), 2)} a +${fmt(Math.max(...ganhos), 2)}`, { "font-size": 30, "font-weight": 700, fill: "var(--concluiu)", "font-family": "var(--mao)" }), 2700);
  };

  // 13. simulador
  const BASE = window.ALUNO_BASE;
  const C1 = "Curricular units 1st sem ";
  const ROT = {
    [C1 + "(approved)"]: "Disciplinas aprovadas", [C1 + "(enrolled)"]: "Disciplinas inscritas", [C1 + "(evaluations)"]: "Avaliações feitas",
    [C1 + "(grade)"]: "Nota média (1º sem.)", "Tuition fees up to date": "Mensalidade em dia", Debtor: "Devedor",
    "Scholarship holder": "Bolsista", "Age at enrollment": "Idade no ingresso", "Admission grade": "Nota de admissão", Course: "Curso",
  };
  const CONTROLES = [
    { col: "Course", tipo: "curso" },
    { col: "Age at enrollment", min: 17, max: 60, passo: 1 },
    { col: "Admission grade", min: 95, max: 190, passo: 1 },
    { col: C1 + "(enrolled)", min: 0, max: 12, passo: 1 },
    { col: C1 + "(evaluations)", min: 0, max: 25, passo: 1 },
    { col: C1 + "(approved)", min: 0, max: 12, passo: 1 },
    { col: C1 + "(grade)", min: 10, max: 20, passo: 0.1 },
  ];
  const ALTERNAS = ["Tuition fees up to date", "Debtor", "Scholarship holder"];
  const PERFIS = {
    "Aluno típico": {},
    "Começou mal": { [C1 + "(enrolled)"]: 6, [C1 + "(evaluations)"]: 6, [C1 + "(approved)"]: 0, [C1 + "(grade)"]: 0 },
    "Mensalidade atrasada": { "Tuition fees up to date": 0, Debtor: 1 },
    "1º semestre ótimo": { [C1 + "(enrolled)"]: 6, [C1 + "(evaluations)"]: 7, [C1 + "(approved)"]: 6, [C1 + "(grade)"]: 15, "Scholarship holder": 1 },
  };
  let aluno = Object.assign({}, BASE), ultimoPrev = null;
  const coluna = nome => {
    const n = nome.replace(/^num__missingindicator_/, "").replace(/^num__/, "");
    if (nome.startsWith("cat__")) return window.MODELO.categorico.map(c => c.coluna).find(c => nome.startsWith("cat__" + c + "_"));
    return n;
  };
  function montaControles() {
    const box = $("#controles");
    box.querySelectorAll(".ctl, .alternas.t").forEach(e => e.remove());
    const perfis = $("#perfis"); perfis.innerHTML = "";
    Object.keys(PERFIS).forEach(nome => {
      const b = document.createElement("button"); b.className = "alterna"; b.textContent = nome;
      b.onclick = () => { aluno = Object.assign({}, BASE, PERFIS[nome]); perfis.querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b)); montaControles(); atualiza(); };
      perfis.appendChild(b);
    });
    CONTROLES.forEach(c => {
      const d = document.createElement("label"); d.className = "ctl";
      if (c.tipo === "curso") {
        const opts = Object.entries(D.cursos).map(([k, v]) => `<option value="${k}" ${+k === aluno.Course ? "selected" : ""}>${v}</option>`).join("");
        d.innerHTML = `<span>Curso</span><select>${opts}</select>`;
        d.querySelector("select").onchange = e => { aluno.Course = +e.target.value; atualiza(); };
      } else {
        const semNota = c.col === C1 + "(grade)" && aluno[C1 + "(approved)"] === 0;
        const v = semNota ? 10 : aluno[c.col];
        d.innerHTML = `<span>${ROT[c.col]}</span><input type="range" min="${c.min}" max="${c.max}" step="${c.passo}" value="${v}" ${semNota ? "disabled" : ""}><output>${semNota ? "—" : fmt(v, c.passo < 1 ? 1 : 0)}</output>`;
        d.querySelector("input").oninput = e => {
          let val = +e.target.value;
          aluno[c.col] = val;
          const ins = aluno[C1 + "(enrolled)"], apr = aluno[C1 + "(approved)"];
          if (c.col === C1 + "(approved)" && val > ins) aluno[C1 + "(enrolled)"] = val;
          if (c.col === C1 + "(enrolled)" && apr > val) aluno[C1 + "(approved)"] = val;
          if (aluno[C1 + "(approved)"] === 0) aluno[C1 + "(grade)"] = 0;
          else if (aluno[C1 + "(grade)"] < 10) aluno[C1 + "(grade)"] = BASE[C1 + "(grade)"];
          if (c.col === C1 + "(approved)" || c.col === C1 + "(enrolled)") { montaControles(); }
          else d.querySelector("output").textContent = fmt(val, c.passo < 1 ? 1 : 0);
          atualiza();
        };
      }
      box.appendChild(d);
    });
    const alt = document.createElement("div"); alt.className = "alternas t";
    ALTERNAS.forEach(col => {
      const b = document.createElement("button"); b.className = "alterna" + (aluno[col] ? " on" : "");
      b.textContent = ROT[col];
      b.onclick = () => { aluno[col] = aluno[col] ? 0 : 1; b.classList.toggle("on", !!aluno[col]); atualiza(); };
      alt.appendChild(b);
    });
    box.appendChild(alt);
  }
  function atualiza() {
    const { proba } = window.Modelo.prever(aluno);
    const cls = window.Modelo.classes;
    const barras = $("#barras");
    if (!barras.children.length) {
      CLASSES.forEach(c => barras.insertAdjacentHTML("beforeend",
        `<div class="barra-prob" data-c="${c}"><span style="font:700 40px var(--serif); color:${COR[c]}">${PT[c]}</span><div class="trilho"><div class="enche" style="background:${COR[c]}"></div></div><span class="num">0%</span></div>`));
    }
    CLASSES.forEach(c => {
      const p = proba[cls.indexOf(c)], el = barras.querySelector(`[data-c="${c}"]`);
      el.querySelector(".enche").style.width = (p * 100).toFixed(1) + "%";
      el.querySelector(".num").textContent = Math.round(p * 100) + "%";
    });
    const k = proba.indexOf(Math.max(...proba)), prev = cls[k];
    const car = $("#carimbo");
    car.textContent = PT[prev]; car.style.color = COR[prev];
    if (prev !== ultimoPrev) { car.classList.remove("bate"); void car.offsetWidth; car.classList.add("bate"); ultimoPrev = prev; }
    const kEv = cls.indexOf("Dropout");
    const soma = {};
    window.Modelo.contribuicoes(aluno, BASE, kEv).forEach(c => { const col = coluna(c.nome); soma[col] = (soma[col] || 0) + c.valor; });
    const top = Object.entries(soma).filter(([, v]) => Math.abs(v) > 0.01).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 3);
    const ul = $("#contribs"); ul.innerHTML = "";
    if (!top.length) { ul.innerHTML = '<li class="fraco" style="display:block">Este é o aluno típico do treino. Mexa num controle ou escolha um perfil.</li>'; return; }
    const maxv = Math.max(...top.map(([, v]) => Math.abs(v)));
    top.forEach(([col, v]) => {
      const nome = ROT[col] || col;
      const valor = col === "Course" ? D.cursos[String(aluno.Course)] : col === C1 + "(grade)" && aluno[col] === 0 ? "sem nota" : ALTERNAS.includes(col) ? (aluno[col] ? "sim" : "não") : fmt(aluno[col], col === C1 + "(grade)" ? 1 : 0);
      ul.insertAdjacentHTML("beforeend", `<li><span>${nome}: <b>${valor}</b> <span class="${v > 0 ? "evadiu" : "concluiu"}" style="font-weight:700">${v > 0 ? "↑" : "↓"}</span></span>
        <span class="mini" style="width:${Math.max(8, Math.abs(v) / maxv * 130)}px; background:${v > 0 ? "var(--evadiu)" : "var(--concluiu)"}"></span></li>`);
    });
  }
  montar.simulador = () => {
    const r = window.Modelo.conferir();
    const selo = $("#selo");
    selo.textContent = r.iguais === r.total ? `✓ ${r.iguais} de ${r.total} alunos iguais ao scikit-learn` : `⚠ ${r.iguais} de ${r.total} casos conferem`;
    selo.style.color = selo.style.borderColor = r.iguais === r.total ? "var(--concluiu)" : "var(--vermelho)";
    $("#f1-demo").textContent = fmt(window.MODELO.cv_macro_f1);
    if (!$("#controles .ctl")) { montaControles(); }
    atualiza();
  };
  montar.limites = () => {};
  montar.fim = () => {};

  // ---------- base, tabela, médias, pipeline, busca, desafios ----------
  const ME = window.MODELO;
  const pct = v => Math.round(v * 100) + "%";
  const bonito = v => (v === null || v === "sem limite" ? "∞" : isNaN(+v) ? String(v) : (+v).toLocaleString("pt-BR"));
  const aparecer = linhas => requestAnimationFrame(() => requestAnimationFrame(() => linhas.forEach(l => l.classList.add("visto"))));

  montar.estrutura = () => {
    const C = D.checagens;
    $("#dim-base").textContent = `${C.linhas.toLocaleString("pt-BR")} × ${C.colunas}`;
    const ul = $("#checagens"); ul.innerHTML = "";
    [
      ["ok", `<b>${C.linhas.toLocaleString("pt-BR")}</b> linhas, uma por estudante`],
      ["ok", `<b>${C.colunas}</b> colunas + o alvo`],
      ["ok", `<b>${C.ausentes}</b> valores ausentes`],
      ["ok", `<b>${C.duplicadas}</b> linhas duplicadas`],
      ["ok", `${C.inteiras} inteiras e ${C.decimais} decimais: tudo número`],
      ["alerta", `mas <b>${Object.keys(C.codigos).length}</b> colunas são códigos`],
      ["alerta", "alvo com 3 classes desbalanceadas"],
    ].forEach(([tipo, html], i) => {
      const li = document.createElement("li"); li.className = tipo;
      li.innerHTML = `<i>${tipo === "ok" ? "✓" : "!"}</i><span>${html}</span>`;
      li.style.transitionDelay = `${0.3 + i * 0.18}s`;
      ul.appendChild(li);
    });
    aparecer([...ul.children]);
    const box = $("#blocos"); box.innerHTML = "";
    const cores = ["var(--azul)", "#8a96b8", "var(--concluiu)", "var(--vermelho)"];
    D.blocos.forEach((b, i) => {
      const bt = document.createElement("button");
      bt.className = "bloco"; bt.style.setProperty("--cor", cores[i]);
      bt.innerHTML = `<span>${b.nome}<small>${b.uso}</small></span><span class="quadros">${b.colunas.map(c => `<i class="${c.codigo ? "cod" : ""}"></i>`).join("")}</span><span class="bloco-n">${b.colunas.length}</span>`;
      bt.addEventListener("click", () => mostraBloco(i));
      box.appendChild(bt);
    });
    mostraBloco(0);
  };
  function mostraBloco(i) {
    document.querySelectorAll("#blocos .bloco").forEach((b, k) => b.classList.toggle("on", k === i));
    $("#colunas-bloco").innerHTML = D.blocos[i].colunas.map(c => `<span class="chip${c.codigo ? " codigo" : ""}">${c.nome}</span>`).join("");
  }

  montar.tabela = () => {
    const am = D.amostra, t = $("#tabela-amostra");
    const cursos = [...new Set(am.linhas.map(l => String(Math.round(l[0]))))];
    const explica = {
      0: `<b>Curso é código:</b> ${cursos.map(c => `${c} = ${D.cursos[c]}`).join(" · ")}. 9500 não é "maior" que 9238 → <b>one-hot</b>.`,
      1: "<b>Estado civil também é código</b> (1 = solteiro, 2 = casado, 4 = divorciado) → <b>one-hot</b>.",
      4: "<b>Mensalidade em dia é 0 ou 1.</b> A documentação não diz quando foi registrada → refizemos os modelos <b>sem ela</b>.",
      6: '<b>Esse 0 não é nota:</b> o aluno não aprovou nenhuma disciplina. Vira <b>ausente</b> + coluna "sem nota".',
      7: `<b>O alvo:</b> 3 classes desbalanceadas (${CLASSES.map(c => pct(D.classes[c] / D.n_alunos)).join(" / ")}) → <b>macro-F1</b> e <b>class_weight="balanced"</b>.`,
    };
    const cel = (v, j) => {
      if (j === 7) return `<td class="alvo" style="color:${COR[v]}" data-col="7">${PT[v]}</td>`;
      const zero = j === 6 && v === 0;
      const txt = j === 3 || j === 6 ? (zero ? "0" : fmt(v, 1)) : String(Math.round(v));
      return `<td data-col="${j}"${zero ? ' class="cel-zero"' : ""}>${txt}</td>`;
    };
    t.innerHTML = `<thead><tr>${am.colunas.map((c, j) => `<th data-col="${j}"${j in explica ? ' class="alerta"' : ""}>${c}${j in explica ? '<span class="alerta-ponto">!</span>' : ""}</th>`).join("")}</tr></thead>
      <tbody>${am.linhas.map(l => `<tr>${l.map(cel).join("")}</tr>`).join("")}</tbody>`;
    $("#explica-col").innerHTML = 'Clique numa coluna marcada com <span class="alerta-ponto">!</span>';
    t.querySelectorAll("[data-col]").forEach(el => el.addEventListener("click", () => {
      const j = +el.dataset.col;
      if (!(j in explica)) return;
      t.querySelectorAll("[data-col]").forEach(x => x.classList.toggle("col-on", +x.dataset.col === j));
      $("#explica-col").innerHTML = explica[j];
    }));
  };

  montar.medias = () => {
    const t = $("#tabela-medias");
    let html = `<thead><tr><th></th>${CLASSES.map(c => `<th style="color:${COR[c]}">${PT[c]}</th>`).join("")}<th class="fraco" style="font-size:24px">Evadiu − Concluiu</th></tr></thead><tbody>`;
    D.medias_tabela.forEach((r, i) => {
      const vs = CLASSES.map(c => r.valores[c]), mn = Math.min(...vs), mx = Math.max(...vs);
      const f = v => (r.proporcao ? pct(v) : fmt(v, r.casas));
      const d = r.valores.Dropout - r.valores.Graduate, s = d >= 0 ? "+" : "−";
      const dif = r.proporcao ? `${s}${Math.round(Math.abs(d) * 100)} p.p.` : `${s}${fmt(Math.abs(d), r.casas)}`;
      html += `<tr style="transition-delay:${0.3 + i * 0.15}s"><th>${r.nome}</th>${vs.map(v =>
        `<td style="background:rgba(43,76,155,${(0.05 + 0.4 * (mx === mn ? 0 : (v - mn) / (mx - mn))).toFixed(2)})">${f(v)}</td>`).join("")}<td class="dif">${dif}</td></tr>`;
    });
    t.innerHTML = html + "</tbody>";
    aparecer([...t.querySelectorAll("tbody tr")]);
  };

  montar.pipeline = () => {
    const s = $("#fluxo"); s.innerHTML = "";
    const T = ME.tamanhos, N = ME.numerico;
    const iNota = N.colunas.indexOf(ME.nota_zero_vira_ausente), iIdade = N.colunas.indexOf("Age at enrollment");
    const z = v => (v - N.media[iIdade]) / N.escala[iIdade];
    const pc = nome => T.por_codigo.find(p => p.coluna === nome);
    const ex = nome => `${nome}: ${pc(nome).codigos} → ${pc(nome).colunas}`;
    const caixas = [
      { x: 0, y: 170, w: 210, h: 110, t: `${T.entrada} colunas`, sub: "cenário B",
        ex: `Entram as ${T.entrada} colunas do cenário B: 24 do ingresso + 6 do 1º semestre. As 6 do 2º semestre já ficaram de fora.` },
      { x: 290, y: 50, w: 250, h: 120, t: "Mediana", sub: '+ coluna "sem nota"',
        ex: `Só a nota do 1º semestre tem ausente (o zero que virou "sem nota"). Recebe a mediana do treino, ${fmt(N.mediana[iNota], 1)}, e ganha a coluna "sem nota" = 1. Por isso ${T.numericas} → ${T.saida_numerica}.` },
      { x: 600, y: 50, w: 250, h: 120, t: "Padronização", sub: "(x − média) / desvio",
        ex: `Cada coluna fica com média 0 e desvio 1, usando média e desvio do treino. Idade 19 → ${fmt(z(19), 2)}; idade 40 → ${fmt(z(40), 2)}. Importa para a Logística e o SVM; para as árvores, não muda nada.` },
      { x: 290, y: 290, w: 560, h: 120, t: "One-hot", sub: 'códigos raros (< 10 alunos) → "infrequente"',
        ex: `Cada código vira colunas de 0 e 1; os que têm menos de 10 alunos no treino se juntam em "infrequente". ${ex("Curso")} · ${ex("Nacionalidade")} · ${ex("Profissão do pai")}.` },
      { x: 920, y: 170, w: 200, h: 110, t: `${T.total} colunas`, sub: "Pipeline",
        ex: `${T.saida_numerica} + ${T.saida_onehot} = ${T.total} colunas. Tudo fica num Pipeline com ColumnTransformer: em cada partição, mediana, média e categorias saem só do treino daquela partição. Nada vaza.` },
      { x: 1160, y: 170, w: 140, h: 110, t: "Modelo", sub: "os 4",
        ex: 'Os 4 modelos recebem exatamente a mesma preparação, todos com class_weight="balanced" para não ignorar Matriculado.' },
    ];
    const defs = svg("defs", {}, s), mk = svg("marker", { id: "seta", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto" }, defs);
    svg("path", { d: "M0 0 L10 5 L0 10 z", fill: "var(--tinta-2)" }, mk);
    ["M210 225 C 250 225, 250 110, 288 110", "M210 225 C 250 225, 250 350, 288 350", "M540 110 H598",
     "M850 110 C 885 110, 885 225, 918 225", "M850 350 C 885 350, 885 225, 918 225", "M1120 225 H1158"].forEach((d, i) =>
      surge(svg("path", { d, fill: "none", stroke: "var(--tinta-2)", "stroke-width": 4, "marker-end": "url(#seta)" }, s), 500 + i * 160));
    surge(texto(s, 290, 36, `${T.numericas} numéricas`, { "font-size": 26, "font-weight": 600, fill: "var(--azul)" }), 400);
    surge(texto(s, 290, 278, `${T.codigos} códigos`, { "font-size": 26, "font-weight": 600, fill: "var(--evadiu)" }), 400);
    surge(texto(s, 893, 96, String(T.saida_numerica), { "text-anchor": "middle", "font-size": 30, "font-weight": 700 }), 1100);
    surge(texto(s, 893, 392, String(T.saida_onehot), { "text-anchor": "middle", "font-size": 30, "font-weight": 700 }), 1100);
    const grupos = caixas.map((c, i) => {
      const g = svg("g", { style: "cursor:pointer" }, s);
      const r = svg("rect", { x: c.x + 2, y: c.y, width: c.w - 4, height: c.h, rx: 14, fill: "#fffdf6", stroke: "var(--tinta)", "stroke-width": 3 }, g);
      texto(g, c.x + c.w / 2, c.y + c.h / 2 - 2, c.t, { "text-anchor": "middle", "font-size": 32, "font-weight": 700 });
      texto(g, c.x + c.w / 2, c.y + c.h / 2 + 32, c.sub, { "text-anchor": "middle", "font-size": 22, fill: "var(--tinta-2)" });
      g.addEventListener("click", () => {
        grupos.forEach(([, rr]) => { rr.setAttribute("stroke", "var(--tinta)"); rr.setAttribute("stroke-width", 3); rr.setAttribute("fill", "#fffdf6"); });
        r.setAttribute("stroke", "var(--azul)"); r.setAttribute("stroke-width", 6); r.setAttribute("fill", "rgba(43,76,155,.08)");
        $("#explica-fluxo").textContent = c.ex;
      });
      surge(g, 200 + i * 160);
      return [g, r];
    });
    $("#explica-fluxo").textContent = "Clique numa caixa.";
  };

  montar.busca = () => {
    const papel = { LogisticRegression: "linear", DecisionTree: "árvore", RandomForest: "conjunto", SVM: "livre" };
    const ord = ["LogisticRegression", "DecisionTree", "RandomForest", "SVM"];
    const t = $("#tabela-busca");
    let html = "<thead><tr><th>Modelo</th><th>Grade de busca (GridSearchCV, macro-F1)</th><th>Config.</th><th>Melhor no cenário B</th><th>Macro-F1</th></tr></thead><tbody>";
    ord.forEach((m, i) => {
      const g = D.grades[m];
      const grade = Object.entries(g.grade).map(([k, vs]) => `<code>${k}</code> {${vs.map(bonito).join("; ")}}`).join(" × ");
      const best = JSON.parse(D.melhores.find(r => r.scenario === B && r.model === m).best_params);
      const melhor = Object.entries(best).map(([k, v]) => `<code>${k.replace("model__", "")}</code> = ${bonito(v)}`).join("<br>");
      html += `<tr class="${m === D.final.model ? "final" : ""}" style="transition-delay:${0.3 + i * 0.2}s"><th>${MODELOS[m]}<small>${papel[m]}</small></th><td class="grade">${grade}</td><td class="num">${g.configuracoes}</td><td class="grade melhor">${melhor}</td><td class="num">${fmt(cv(B, m).cv_macro_f1_mean)}</td></tr>`;
    });
    t.innerHTML = html + "</tbody>";
    aparecer([...t.querySelectorAll("tbody tr")]);
    const tot = ord.reduce((a, m) => a + D.grades[m].configuracoes, 0);
    conta($("#n-treinos"), tot * 5 * 2, 1600, 0);
    $("#conta-treinos").textContent = `= ${tot} configurações × 5 partições × 2 cenários`;
  };

  montar.desafios = () => {
    const C = D.checagens, pai = ME.tamanhos.por_codigo.find(p => p.coluna === "Profissão do pai");
    const v1 = (cen, m) => D.cv_v1.find(r => r.scenario === cen && r.model === m).cv_macro_f1_mean;
    const queda = D.sensibilidade.filter(r => r.analise === "sem_financeiros" && r.scenario === B).map(r => r.cv_original - r.cv_macro_f1_mean);
    const cartas = [
      ["Classes desbalanceadas", `Matriculado é só ${pct(D.classes.Enrolled / D.n_alunos)} dos alunos`, '<code>class_weight="balanced"</code> e macro-F1', "a acurácia premiaria acertar só Concluiu"],
      ["O zero que não é nota", `${C.nota_zero} alunos com nota 0, nenhum aprovado`, 'vira ausente + coluna "sem nota"', `só ${C.nota_entre_0_e_10} nota entre 0 e 10 na base inteira`],
      ["Códigos tratados como número", `${Object.keys(C.codigos).length} colunas: curso, profissão dos pais…`, "one-hot nos 9 códigos", `Logística, cenário A: ${fmt(v1(A, "LogisticRegression"))} → ${fmt(cv(A, "LogisticRegression").cv_macro_f1_mean)}`],
      ["Categorias raras", `${fmt(C.nacionalidade_topo * 100, 1)}% com a mesma nacionalidade`, 'menos de 10 alunos no treino → "infrequente"', `Profissão do pai: ${pai.codigos} códigos → ${pai.colunas} colunas`],
      ["Vazamento do futuro", "o 2º semestre deixaria tudo fácil demais", "fora dos dois cenários", "a previsão precisa chegar a tempo de ajudar"],
      ["Mensalidade de momento incerto", "pode ter sido registrada depois", "modelos refeitos sem ela, só na validação", `cai de ${fmt(Math.min(...queda), 2)} a ${fmt(Math.max(...queda), 2)} no cenário B; o ganho do 1º semestre fica`],
      ["Árvore decorando o treino", "sem limite, ela memoriza os alunos", "busca com <code>min_samples_leaf</code>", `30 alunos por folha: ${fmt(v1(B, "DecisionTree"))} → ${fmt(cv(B, "DecisionTree").cv_macro_f1_mean)}`],
      ["SVM no limite da grade", "a busca escolheu C = 3, o maior valor", "nova busca com C de 1 a 100", "continuou C = 3: a grade não limitava"],
      ["Teste já visto na versão 1", "os 8 modelos tinham sido avaliados nele", "escolha só pela validação cruzada", "ressalva escrita no relatório e no README"],
    ];
    const box = $("#cartas"); box.innerHTML = "";
    cartas.forEach(([tit, det, cont, prova], i) => {
      const el = document.createElement("div");
      el.className = "carta"; el.style.animationDelay = `${200 + i * 90}ms`;
      el.innerHTML = `<div class="face frente"><span class="n">${i + 1}</span><b>${tit}</b><span>${det}</span></div><div class="face verso"><b>${cont}</b><span>${prova}</span></div>`;
      el.addEventListener("click", () => el.classList.toggle("virada"));
      box.appendChild(el);
    });
  };
  $("#virar-todas").addEventListener("click", () => {
    const cs = [...document.querySelectorAll("#cartas .carta")], todas = cs.every(c => c.classList.contains("virada"));
    cs.forEach((c, i) => setTimeout(() => c.classList.toggle("virada", !todas), i * 70));
  });

  // ---------- diário, repositório, código, execução, requisitos ----------
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const slideDe = id => [...document.querySelectorAll(".slide")].findIndex(s => s.dataset.id === id);

  const RESUMO_DIARIO = [
    {
      tentamos: ["Temas de ML aplicados à educação", "Uma base com mais de 1.000 linhas e 6 atributos, com alvo acadêmico", "Fontes do INEP e da Plataforma Nilo Peçanha para dar contexto"],
      errado: ["As fontes do INEP não combinam com a base: outra população, outro nível de agregação", "Risco de usar informação que não existiria na hora da previsão", "Associação entre desempenho e evasão não prova causa"],
      decidimos: ["Base UCI 697, aprovada pelo professor", "Comparar o cenário A (ingresso) com o B (+ 1º semestre)", "4 famílias de modelos; macro-F1 e recall de Evadiu", "Fontes externas só para contexto"],
    },
    {
      tentamos: ["Revisar o repositório contra o enunciado", "Rodar o notebook, que nunca tinha sido executado", "Preencher o relatório com os resultados reais"],
      errado: ["O teste era usado 8 vezes, uma por modelo", "<code>Marital Status</code> com S maiúsculo: a coluna caía sem erro, e o cenário A ficava com 23 atributos", "Códigos tratados como número", "Nota 0 tratada como a nota mais baixa", "Árvore e SVM sem busca: a árvore decorava o treino (0,57)"],
      decidimos: ["Comparar só na validação cruzada; só o modelo final vai ao teste", "Corrigir o nome, one-hot nos 9 códigos, nota 0 → ausente", "Busca de hiperparâmetros nos 4 modelos", "Notebook reescrito em ordem, importando o script"],
    },
    {
      tentamos: ["Incorporar a revisão do Keven (PR #1)", "Apresentação e simulação de uso no GitHub Pages", "Conferir números, datas e nomes contra o enunciado"],
      errado: ["Bootstrap citado no relatório sem código", "Random Forest com <code>n_jobs=-1</code>: o macro-F1 mudava na 3ª casa a cada execução", "Frases de \"teste usado uma vez\" contradizendo a versão 1", "26 slides davam 18 min para 10 min"],
      decidimos: ["Script do bootstrap: IC 0,636–0,702", "<code>n_jobs=1</code> na sensibilidade; o script principal fica como está para não reavaliar o teste", "Simulação de uso com o treino e validação cruzada, sem o teste", "Versão de 10 min com 12 slides (tecla C)"],
    },
  ];
  function mostraSessao(i) {
    document.querySelectorAll("#sessoes .botao").forEach((b, k) => b.classList.toggle("on", k === i));
    const s = D.diario[i], r = RESUMO_DIARIO[i] || { tentamos: [], errado: [], decidimos: [] };
    const col = (tit, cls, itens) => `<div class="col-diario ${cls}"><h3>${tit}</h3><ul>${itens.map(t => `<li>${t}</li>`).join("")}</ul></div>`;
    $("#diario").innerHTML = `<p class="medio" style="font-size:28px; margin-bottom:16px"><b>${esc(s.titulo.split("—")[1] || s.titulo)}</b> <span class="fraco">· ${esc(s.participantes)}</span></p>
      <div class="cols-diario">${col("O que tentamos", "", r.tentamos)}${col("O que deu errado", "ruim", r.errado)}${col("O que decidimos", "bom", r.decidimos)}</div>`;
  }
  montar.diario = () => {
    const box = $("#sessoes"); box.innerHTML = "";
    D.diario.forEach((s, i) => {
      const b = document.createElement("button");
      b.className = "botao pequeno"; b.textContent = `${s.titulo.split("—")[0].trim()} · ${s.data}`;
      b.addEventListener("click", () => mostraSessao(i));
      box.appendChild(b);
    });
    mostraSessao(D.diario.length - 1);
  };

  const PEDIDO = ["README.md", "RELATORIO.md", "DIARIO.md", "notebooks/01_analise_e_modelagem.ipynb", "notebooks/02_analise_sensibilidade.ipynb"];
  function mostraArquivo(caminho) {
    document.querySelectorAll("#arvore [data-caminho]").forEach(li => li.classList.toggle("on", li.dataset.caminho === caminho));
    const a = D.arquivos.find(x => x.caminho === caminho);
    let extra = "";
    if (D.secoes_notebook[caminho]) extra = `<p class="rot-painel">Seções</p><ol class="lista-painel">${D.secoes_notebook[caminho].map(s => `<li>${esc(s.replace(/^\d+\.\s*/, "").replace(/`/g, ""))}</li>`).join("")}</ol>`;
    if (caminho === "DIARIO.md") extra = `<p class="rot-painel">Sessões</p><ol class="lista-painel">${D.diario.map(s => `<li>${s.data} · ${esc(s.titulo.split("—")[1] || s.titulo)}</li>`).join("")}</ol>`;
    $("#painel-arquivo").innerHTML = `<p class="caminho">${esc(a.caminho)}</p><p class="oque">${esc(a.oque)}</p>
      <dl><dt>Tamanho</dt><dd>${a.tamanho}</dd><dt>Origem</dt><dd>${esc(a.origem)}</dd><dt>Atende</dt><dd><span class="chip um" style="font-size:22px">${esc(a.requisito)}</span></dd></dl>${extra}`;
  }
  montar.repositorio = () => {
    const ul = $("#arvore"); ul.innerHTML = "";
    const pastas = {};
    D.arquivos.forEach(a => {
      const m = a.caminho.match(/^([^/]+)\/(.+)$/);
      const pasta = m && !(a.caminho.endsWith("/") && a.caminho.split("/").length === 2) ? m[1] : "";
      (pastas[pasta] = pastas[pasta] || []).push(a);
    });
    const item = (a, nivel) => {
      const nome = nivel ? a.caminho.slice(a.caminho.indexOf("/") + 1) : a.caminho;
      return `<li data-caminho="${esc(a.caminho)}" style="padding-left:${12 + nivel * 34}px">${a.caminho.endsWith("/") ? "📁" : "📄"} ${esc(nome)}${PEDIDO.includes(a.caminho) ? ' <span class="estrela">★</span>' : ""}</li>`;
    };
    let html = (pastas[""] || []).map(a => item(a, 0)).join("");
    Object.keys(pastas).filter(p => p).forEach(p => { html += `<li class="pasta">📁 ${p}/</li>` + pastas[p].map(a => item(a, 1)).join(""); });
    ul.innerHTML = html + '<li class="legenda-arvore"><span class="estrela">★</span> pedido no enunciado</li>';
    ul.querySelectorAll("[data-caminho]").forEach(li => li.addEventListener("click", () => mostraArquivo(li.dataset.caminho)));
    mostraArquivo("README.md");
  };

  const realce = trecho => trecho.split("\n").map(l => {
    if (l.trim().startsWith("#")) return `<span class="c">${esc(l)}</span>`;
    return esc(l).replace(/(&quot;|")([^"]*?)"/g, '<span class="s">"$2"</span>');
  }).join("\n");
  function mostraPasso(i) {
    const c = D.codigo[i];
    document.querySelectorAll("#passos .passo").forEach(b => b.classList.toggle("on", +b.dataset.i === i));
    const n = c.trecho.split("\n").length;
    $("#painel-codigo").innerHTML = `<div class="barra-codigo"><span>${esc(c.onde)}</span><span class="nb">notebook ${esc(c.notebook)}</span></div>
      <pre style="font-size:${n > 6 ? 19 : 22}px">${realce(c.trecho)}</pre><p class="porque">${esc(c.porque)}</p>`;
  }
  function mostraFase(fase) {
    document.querySelectorAll("#fases .botao").forEach(b => b.classList.toggle("on", b.textContent === fase));
    const box = $("#passos"); box.innerHTML = "";
    D.codigo.forEach((c, i) => {
      if (c.fase !== fase) return;
      const b = document.createElement("button");
      b.className = "passo"; b.dataset.i = i; b.textContent = c.titulo;
      b.addEventListener("click", () => mostraPasso(i));
      box.appendChild(b);
    });
    mostraPasso(D.codigo.findIndex(c => c.fase === fase));
  }
  montar.codigo = () => {
    const box = $("#fases"); box.innerHTML = "";
    [...new Set(D.codigo.map(c => c.fase))].forEach(f => {
      const b = document.createElement("button");
      b.className = "botao pequeno"; b.textContent = f;
      b.addEventListener("click", () => mostraFase(f));
      box.appendChild(b);
    });
    mostraFase("Preparação");
  };

  const F3 = v => v.toFixed(3);
  const PASSOS_EXEC = () => [
    { cmd: "python -m venv .venv && source .venv/bin/activate", com: "ambiente isolado", out: [] },
    { cmd: "pip install -r requirements.txt", com: "pandas, scikit-learn, ucimlrepo, jupyter…", out: [] },
    { cmd: "python src/run_experiments.py", com: "1 a 2 min; na 1ª vez baixa a base da UCI",
      out: [`Treino: ${D.n_treino} alunos | Teste (reservado): ${D.n_teste} alunos`, `Modelo final: ${D.final.scenario} / ${D.final.model}`,
            `Teste (avaliação final da versão atual): macro-F1 = ${F3(D.final.test_macro_f1)} | acurácia = ${F3(D.final.test_accuracy)} | recall Dropout = ${F3(D.final.test_recall_dropout)}`,
            "→ results/cv_comparison.csv · cv_fold_scores.csv · cv_ganho_cenario_B.csv · final_test.json · experiment_metadata.json"] },
    { cmd: "python src/analise_sensibilidade.py", com: "depois do anterior; não lê o teste", out: ["→ results/sensibilidade_cv.csv"] },
    { cmd: "python src/bootstrap_teste.py", com: "IC 95% do macro-F1 com as previsões salvas", out: ["IC 95% (bootstrap, 20000 reamostras): 0.636 a 0.702"] },
    { cmd: "jupyter notebook", com: "abrir o 01 e depois o 02, executando as células em ordem",
      out: ["notebooks/01_analise_e_modelagem.ipynb  (importa src/run_experiments.py: mesmos números)", "notebooks/02_analise_sensibilidade.ipynb"] },
    { cmd: "python src/exportar_web.py", com: "atualiza esta apresentação", out: [`→ docs/dados.js · ${ME.atributos.length} atributos no modelo do simulador`] },
  ];
  let execFeitos = 0, execTimer = null;
  function rodaPasso(instantaneo) {
    const passos = PASSOS_EXEC();
    if (execFeitos >= passos.length) return;
    const p = passos[execFeitos++], term = $("#terminal");
    term.querySelector(".cursor")?.parentElement.remove();
    const bloco = document.createElement("div"); bloco.className = "bloco-exec";
    bloco.innerHTML = `<div><span class="prompt">$</span> <span class="cmd"></span> <span class="com"># ${esc(p.com)}</span></div>`;
    term.appendChild(bloco);
    const alvo = bloco.querySelector(".cmd"), com = bloco.querySelector(".com");
    const saidas = () => {
      p.out.forEach(o => bloco.insertAdjacentHTML("beforeend", `<div class="saida">${esc(o)}</div>`));
      if (execFeitos < passos.length) term.insertAdjacentHTML("beforeend", '<div><span class="prompt">$</span> <span class="cursor">▌</span></div>');
      $("#passo-exec").disabled = execFeitos >= passos.length;
    };
    if (instantaneo) { alvo.textContent = p.cmd; saidas(); return; }
    com.style.opacity = 0;
    let k = 0;
    clearInterval(execTimer);
    execTimer = setInterval(() => {
      alvo.textContent = p.cmd.slice(0, ++k);
      if (k >= p.cmd.length) { clearInterval(execTimer); com.style.opacity = 1; setTimeout(saidas, 350); }
    }, 28);
  }
  montar.execucao = () => {
    clearInterval(execTimer); execFeitos = 0;
    $("#terminal").innerHTML = '<div><span class="prompt">$</span> <span class="cursor">▌</span></div>';
    $("#passo-exec").disabled = false;
  };
  $("#passo-exec").addEventListener("click", () => rodaPasso(false));
  $("#tudo-exec").addEventListener("click", () => {
    clearInterval(execTimer); execFeitos = 0; $("#terminal").innerHTML = "";
    PASSOS_EXEC().forEach(() => rodaPasso(true));
  });

  montar.requisitos = () => {
    const C = D.checagens;
    const linhas = [
      ["Base: 1.000+ linhas, 6+ atributos", `${C.linhas.toLocaleString("pt-BR")} linhas × ${C.colunas} atributos · UCI 697 · README e RELATORIO §3`, "estrutura", true],
      ["Base exclusiva, avisada até 26/10", "Aprovada em 22/10 (DIARIO). Falta confirmar que não foi usada em aula", "diario", false],
      ["1. Exploração", "notebook 01 §2 · RELATORIO §5.1", "medias", true],
      ["2. Preparação justificada", "notebook 01 §3 · RELATORIO §4.4 · <code>make_pipeline</code>", "pipeline", true],
      ["3. Linear, árvore, conjunto, livre", "Logística, Árvore, Random Forest e SVM · <code>model_specs</code>", "busca", true],
      ["4. Validação cruzada e métricas", "5 partições · macro-F1, recall de Evadiu, matriz de confusão", "halteres", true],
      ["4. Teste usado uma vez só", "Só o modelo final; a versão 1 já tinha usado a divisão (RELATORIO §4.6)", "cofre", false],
      ["5. Busca em 2+ modelos", `Nos 4, com GridSearchCV (${Object.values(D.grades).reduce((a, g) => a + g.configuracoes, 0) * 10} treinos)`, "busca", true],
      ["README, RELATORIO, notebooks, DIARIO", "Na raiz do repositório; notebooks 01 e 02 em ordem", "repositorio", true],
      ["DIARIO com datas e o que falhou", `${D.diario.length} sessões datadas; a 2ª lista o que deu errado`, "diario", true],
      ["Apresentação de 12/12", "Problema, decisão mais difícil e resultado: este deck", "cofre", true],
    ];
    const t = $("#tabela-req");
    t.innerHTML = `<thead><tr><th></th><th>O que o enunciado pede</th><th>Onde está</th><th>Slide</th></tr></thead><tbody>${linhas.map(([req, onde, id, ok], i) =>
      `<tr data-ir="${id}" style="transition-delay:${0.2 + i * 0.1}s"><td class="st ${ok ? "ok" : "atencao"}">${ok ? "✓" : "!"}</td><th>${req}</th><td>${onde}</td><td class="ir">${slideDe(id) + 1} →</td></tr>`).join("")}</tbody>`;
    t.querySelectorAll("tr[data-ir]").forEach(tr => tr.addEventListener("click", () => vai(slideDe(tr.dataset.ir))));
    aparecer([...t.querySelectorAll("tbody tr")]);
  };

  // ---------- navegação ----------
  const slides = [...document.querySelectorAll(".slide")];
  // Roteiro de 10 minutos (tecla C ou ?curto na URL): só os slides essenciais, com o tempo de cada um.
  // Problema, decisão mais difícil e resultado, que é o que o enunciado pede na apresentação.
  const ROTEIRO = [
    ["capa", 20], ["classes", 40], ["cenarios", 45], ["zero", 50], ["preparacao", 50], ["cofre", 90],
    ["halteres", 50], ["teste", 50], ["sensibilidade", 40], ["simulador", 90], ["limites", 40], ["fim", 20],
  ].map(([id, seg]) => ({ i: slides.findIndex(s => s.dataset.id === id), seg })).filter(r => r.i >= 0);
  const TOTAL_ROTEIRO = ROTEIRO.reduce((a, r) => a + r.seg, 0);
  const mmss = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  let curto = /[?&]curto\b/.test(location.search);
  let atual = -1;
  function rotulo() {
    const s = slides[atual];
    const k = ROTEIRO.findIndex(r => r.i === atual);
    if (!curto) {
      $("#contador").textContent = `${atual + 1} / ${slides.length}`;
      $("#progresso").style.width = ((atual + 1) / slides.length * 100) + "%";
      $("#notas").innerHTML = s.dataset.notas || "";
      return;
    }
    const ate = ROTEIRO.slice(0, k + 1).reduce((a, r) => a + r.seg, 0);
    $("#contador").textContent = k >= 0 ? `${k + 1} / ${ROTEIRO.length} · ${mmss(ate)} de ${mmss(TOTAL_ROTEIRO)}` : `fora do roteiro · ${atual + 1} / ${slides.length}`;
    $("#progresso").style.width = (k >= 0 ? ate / TOTAL_ROTEIRO * 100 : 0) + "%";
    $("#notas").innerHTML = (k >= 0 ? `<b>Roteiro de 10 min: ${ROTEIRO[k].seg} s.</b> ` : "<b>Fora do roteiro de 10 min.</b> ") + (s.dataset.notas || "");
  }
  function vai(i) {
    i = Math.max(0, Math.min(slides.length - 1, i));
    if (i === atual) return;
    if (atual >= 0) slides[atual].classList.remove("ativo");
    atual = i;
    const s = slides[i];
    s.classList.remove("ativo"); void s.offsetWidth; s.classList.add("ativo");
    try { (montar[s.dataset.id] || (() => {}))(); } catch (e) { console.error(e); }
    rotulo();
    history.replaceState(null, "", location.pathname + (curto ? "?curto" : "") + "#" + (i + 1));
  }
  const proximo = () => {
    if (!curto) return vai(atual + 1);
    const r = ROTEIRO.find(r => r.i > atual); if (r) vai(r.i);
  };
  const anterior = () => {
    if (!curto) return vai(atual - 1);
    const r = [...ROTEIRO].reverse().find(r => r.i < atual); if (r) vai(r.i);
  };
  function alternaCurto() {
    curto = !curto;
    document.body.classList.toggle("curto", curto);
    rotulo();
    history.replaceState(null, "", location.pathname + (curto ? "?curto" : "") + "#" + (atual + 1));
  }
  document.body.classList.toggle("curto", curto);
  document.addEventListener("keydown", e => {
    const t = e.target.tagName;
    if (t === "INPUT" || t === "SELECT") return;
    if (["ArrowRight", "ArrowDown", "PageDown", " "].includes(e.key)) { e.preventDefault(); proximo(); }
    else if (["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key)) { e.preventDefault(); anterior(); }
    else if (e.key === "Home") vai(curto ? ROTEIRO[0].i : 0);
    else if (e.key === "End") vai(curto ? ROTEIRO[ROTEIRO.length - 1].i : slides.length - 1);
    else if (e.key.toLowerCase() === "n") $("#notas").classList.toggle("aberto");
    else if (e.key.toLowerCase() === "c") alternaCurto();
    else if (e.key.toLowerCase() === "f") { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {}); }
  });
  $("#avanca").onclick = proximo; $("#volta").onclick = anterior;
  let toqueX = null;
  document.addEventListener("touchstart", e => (toqueX = e.touches[0].clientX), { passive: true });
  document.addEventListener("touchend", e => {
    if (toqueX === null) return;
    const dx = e.changedTouches[0].clientX - toqueX;
    if (Math.abs(dx) > 60) (dx < 0 ? proximo : anterior)();
    toqueX = null;
  });
  function escala() {
    const s = Math.min(innerWidth / 1600, innerHeight / 900);
    $("#palco").style.transform = `translate(-50%, -50%) scale(${s})`;
  }
  addEventListener("resize", escala); escala();
  const inicial = parseInt(location.hash.slice(1), 10);
  vai(Number.isFinite(inicial) ? inicial - 1 : 0);
})();
