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
  const montar = [];

  // 1. capa: só CSS
  montar[0] = () => {};

  // 2. waffle
  montar[1] = async () => {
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
  montar[2] = () => {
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
  montar[3] = () => {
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
  montar[4] = () => {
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
  montar[5] = () => {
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
      carimbo("aberto 1×", "var(--concluiu)");
      leg.innerHTML = 'Toda comparação acontece na validação cruzada. <span class="concluiu"><b>Só o modelo escolhido vê o teste, uma vez.</b></span>';
    }
  }
  document.querySelectorAll("[data-versao]").forEach(b => b.addEventListener("click", () => desenhaCofre(+b.dataset.versao)));
  montar[6] = () => desenhaCofre(1);

  // 8. halteres A -> B
  montar[7] = () => {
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
  montar[8] = () => {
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
  montar[9] = () => desenhaVersoes(B);

  // 11. teste + matriz
  montar[10] = () => {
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
  montar[11] = () => {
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
  montar[12] = () => {
    const r = window.Modelo.conferir();
    const selo = $("#selo");
    selo.textContent = r.iguais === r.total ? `✓ ${r.iguais} de ${r.total} alunos iguais ao scikit-learn` : `⚠ ${r.iguais} de ${r.total} casos conferem`;
    selo.style.color = selo.style.borderColor = r.iguais === r.total ? "var(--concluiu)" : "var(--vermelho)";
    $("#f1-demo").textContent = fmt(window.MODELO.cv_macro_f1);
    if (!$("#controles .ctl")) { montaControles(); }
    atualiza();
  };
  montar[13] = () => {};
  montar[14] = () => {};

  // ---------- navegação ----------
  const slides = [...document.querySelectorAll(".slide")];
  let atual = -1;
  function vai(i) {
    i = Math.max(0, Math.min(slides.length - 1, i));
    if (i === atual) return;
    if (atual >= 0) slides[atual].classList.remove("ativo");
    atual = i;
    const s = slides[i];
    s.classList.remove("ativo"); void s.offsetWidth; s.classList.add("ativo");
    try { (montar[i] || (() => {}))(); } catch (e) { console.error(e); }
    $("#contador").textContent = `${i + 1} / ${slides.length}`;
    $("#progresso").style.width = ((i + 1) / slides.length * 100) + "%";
    $("#notas").innerHTML = s.dataset.notas || "";
    history.replaceState(null, "", "#" + (i + 1));
  }
  const proximo = () => vai(atual + 1), anterior = () => vai(atual - 1);
  document.addEventListener("keydown", e => {
    const t = e.target.tagName;
    if (t === "INPUT" || t === "SELECT") return;
    if (["ArrowRight", "ArrowDown", "PageDown", " "].includes(e.key)) { e.preventDefault(); proximo(); }
    else if (["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key)) { e.preventDefault(); anterior(); }
    else if (e.key === "Home") vai(0);
    else if (e.key === "End") vai(slides.length - 1);
    else if (e.key.toLowerCase() === "n") $("#notas").classList.toggle("aberto");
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
