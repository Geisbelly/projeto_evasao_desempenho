// Simulação de uso: a coordenação ordena a turma pelo risco de evasão e chama os primeiros.
// Dados: docs/uso_dados.js (alunos do treino, risco por validação cruzada), gerado por src/exportar_web.py.
(function () {
  const T = window.TURMA, D = window.DADOS, BASE = window.ALUNO_BASE, M = window.Modelo;
  const $ = s => document.querySelector(s);
  const iCol = Object.fromEntries(T.colunas.map((c, i) => [c, i]));
  const kEv = T.classes.indexOf("Dropout");
  const kEvModelo = M.classes.indexOf("Dropout");
  const PT = { Dropout: "Evadiu", Enrolled: "Matriculado", Graduate: "Concluiu" };
  const COR = { Dropout: "var(--evadiu)", Enrolled: "var(--matriculado)", Graduate: "var(--concluiu)" };
  const C1 = "Curricular units 1st sem ";
  const AP = C1 + "(approved)", IN = C1 + "(enrolled)", AV = C1 + "(evaluations)", NT = C1 + "(grade)";
  const CURTO = {
    [AP]: "aprovadas", [IN]: "inscritas", [AV]: "avaliações", [NT]: "nota 1º sem.", [C1 + "(credited)"]: "creditadas",
    [C1 + "(without evaluations)"]: "sem avaliação", "Tuition fees up to date": "mensalidade", Debtor: "devedor",
    "Scholarship holder": "bolsa", "Age at enrollment": "idade", "Admission grade": "nota de admissão", Course: "curso",
    "Application mode": "modo de candidatura", "Previous qualification (grade)": "nota anterior", Gender: "gênero",
  };
  const rot = c => CURTO[c] || (T.rotulos[c] || c).toLowerCase();
  const pct = v => Math.round(v * 100) + "%";
  const fmt = (v, c = 0) => v.toLocaleString("pt-BR", { minimumFractionDigits: c, maximumFractionDigits: c });
  const curso = cod => (D.cursos[String(cod)] || "Curso " + cod);

  const aluno = i => Object.fromEntries(T.colunas.map((c, j) => [c, T.linhas[i][j]]));
  const val = (i, c) => T.linhas[i][iCol[c]];
  const coluna = nome => {
    if (nome.startsWith("cat__")) return window.MODELO.categorico.map(c => c.coluna).find(c => nome.startsWith("cat__" + c + "_"));
    return nome.replace(/^num__missingindicator_/, "").replace(/^num__/, "");
  };
  function motivos(a, n) {
    const soma = {};
    M.contribuicoes(a, BASE, kEvModelo).forEach(c => { const col = coluna(c.nome); soma[col] = (soma[col] || 0) + c.valor; });
    return Object.entries(soma).filter(([, v]) => Math.abs(v) > 0.05)
      .sort((x, y) => Math.abs(y[1]) - Math.abs(x[1])).slice(0, n);
  }

  // ---------- estado ----------
  const porCurso = {};
  T.linhas.forEach((_, i) => { const c = val(i, "Course"); (porCurso[c] = porCurso[c] || []).push(i); });
  const estado = { curso: "todos", cap: 0, revelado: false, mostrar: 25, sel: null };
  let ordem = [];

  function montaCursos() {
    const sel = $("#curso");
    const cods = Object.keys(porCurso).sort((a, b) => curso(a).localeCompare(curso(b), "pt"));
    sel.innerHTML = `<option value="todos">Todos os cursos (${T.linhas.length} alunos)</option>` +
      cods.map(c => `<option value="${c}">${curso(c)} (${porCurso[c].length})</option>`).join("");
    sel.onchange = () => { estado.curso = sel.value; estado.sel = null; recalcula(true); };
  }

  function recalcula(novoCurso) {
    const ids = estado.curso === "todos" ? T.linhas.map((_, i) => i) : porCurso[estado.curso].slice();
    ordem = ids.sort((a, b) => T.proba[b][kEv] - T.proba[a][kEv]);
    const cap = $("#capacidade");
    cap.max = ordem.length;
    if (novoCurso) { cap.value = Math.max(1, Math.round(ordem.length * 0.1)); estado.mostrar = 25; }
    estado.cap = +cap.value;
    if (estado.sel === null || !ordem.includes(estado.sel)) estado.sel = ordem[0];
    desenha();
  }

  function desenha(comFicha = true) {
    const N = ordem.length, cap = estado.cap;
    const evTotal = ordem.filter(i => T.real[i] === kEv).length;
    const achadas = ordem.slice(0, cap).filter(i => T.real[i] === kEv).length;
    const sorteio = cap * evTotal / N;
    $("#cap-n").textContent = fmt(cap);
    $("#cap-pct").textContent = `(${pct(cap / N)} da turma)`;
    $("#k-turma").textContent = fmt(N);
    $("#k-turma-sub").textContent = estado.curso === "todos" ? "todos os cursos" : curso(estado.curso);
    $("#k-chamados").textContent = fmt(cap);
    const r = estado.revelado;
    document.body.classList.toggle("revelado", r);
    $("#k-prec").textContent = r ? fmt(achadas) : "?";
    $("#k-prec-sub").textContent = r ? `${pct(achadas / cap)} dos chamados · por sorteio, ~${fmt(Math.round(sorteio))}` : "revele para ver";
    $("#k-rec").textContent = r ? `${fmt(achadas)} de ${fmt(evTotal)}` : "?";
    $("#k-rec-sub").textContent = r ? `${pct(evTotal ? achadas / evTotal : 0)} das evasões do curso` : "revele para ver";
    desenhaFila();
    desenhaCurva(evTotal);
    if (comFicha) desenhaFicha();
  }

  function desenhaFila() {
    const tb = $("#fila"), lim = Math.min(estado.cap, estado.mostrar);
    tb.innerHTML = ordem.slice(0, lim).map((i, pos) => {
      const a = aluno(i), p = T.proba[i][kEv];
      const ap = a[AP], ins = a[IN], nota = a[NT];
      const chips = motivos(a, 2).map(([c, v]) => `<span class="chip ${v > 0 ? "sobe" : "desce"}">${rot(c)} ${v > 0 ? "↑" : "↓"}</span>`).join("");
      const real = T.classes[T.real[i]];
      return `<tr data-i="${i}" tabindex="0" class="${i === estado.sel ? "sel" : ""}">
        <td class="pos">${pos + 1}</td><td class="nome">Aluno ${String(i + 1).padStart(4, "0")}</td>
        <td class="esconde-m curso" title="${curso(a.Course)}">${curso(a.Course)}</td>
        <td class="num">${ap}/${ins}</td><td class="esconde-m num">${nota > 0 ? fmt(nota, 1) : "—"}</td>
        <td><div class="risco"><div class="trilho"><div class="enche" style="width:${(p * 100).toFixed(1)}%"></div></div><span class="num">${pct(p)}</span></div></td>
        <td class="esconde-m"><div class="motivos">${chips}</div></td>
        <td class="col-real"><span class="real" style="color:${COR[real]}">${PT[real]}</span></td></tr>`;
    }).join("");
    tb.querySelectorAll("tr").forEach(tr => {
      const abre = () => { estado.sel = +tr.dataset.i; tb.querySelectorAll("tr").forEach(x => x.classList.toggle("sel", x === tr)); desenhaFicha(); if (innerWidth <= 1050) $("#ficha").scrollIntoView({ behavior: "smooth", block: "start" }); };
      tr.onclick = abre;
      tr.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); abre(); } };
    });
    const mais = $("#mais");
    mais.hidden = lim >= estado.cap;
    mais.textContent = `Mostrar mais (${fmt(estado.cap - lim)} restantes)`;
  }

  function desenhaCurva(evTotal) {
    const box = $("#curva");
    if (!estado.revelado) { box.innerHTML = '<p class="trava">Revele o que aconteceu para desenhar a curva.</p>'; return; }
    const N = ordem.length, W = 640, H = 260, m = { l: 46, r: 16, t: 14, b: 36 };
    const x = v => m.l + v / N * (W - m.l - m.r), y = v => H - m.b - v / Math.max(1, evTotal) * (H - m.t - m.b);
    let acc = 0; const pts = [[0, 0]];
    ordem.forEach((i, k) => { if (T.real[i] === kEv) acc++; pts.push([k + 1, acc]); });
    const passo = Math.max(1, Math.floor(N / 300));
    const d = pts.filter((_, k) => k % passo === 0 || k === N).map(([a, b], k) => `${k ? "L" : "M"}${x(a).toFixed(1)},${y(b).toFixed(1)}`).join("");
    const cap = estado.cap, ac = pts[cap][1];
    const tx = [0, .25, .5, .75, 1].map(f => Math.round(f * N));
    const ty = [0, .5, 1].map(f => Math.round(f * evTotal));
    box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Evasões encontradas conforme a equipe chama mais alunos: ${ac} de ${evTotal} com ${cap} chamados">
      ${ty.map(v => `<line x1="${m.l}" x2="${W - m.r}" y1="${y(v)}" y2="${y(v)}" stroke="rgba(31,42,68,.1)"/><text x="${m.l - 6}" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join("")}
      ${tx.map(v => `<text x="${x(v)}" y="${H - m.b + 18}" text-anchor="middle">${v}</text>`).join("")}
      <text x="${(m.l + W - m.r) / 2}" y="${H - 4}" text-anchor="middle">alunos chamados</text>
      <text transform="translate(12 ${(m.t + H - m.b) / 2}) rotate(-90)" text-anchor="middle">evasões encontradas</text>
      <line x1="${x(0)}" y1="${y(0)}" x2="${x(N)}" y2="${y(evTotal)}" stroke="var(--tinta-2)" stroke-width="1.5" stroke-dasharray="5 5"/>
      <path d="${d}" fill="none" stroke="var(--evadiu)" stroke-width="3" stroke-linejoin="round"/>
      <line x1="${x(cap)}" x2="${x(cap)}" y1="${m.t}" y2="${H - m.b}" stroke="var(--azul)" stroke-dasharray="2 4"/>
      <circle cx="${x(cap)}" cy="${y(ac)}" r="6" fill="var(--azul)" stroke="#fff" stroke-width="2"/>
      <text x="${Math.min(x(cap) + 12, W - m.r - 160)}" y="${Math.min(y(ac) + 22, H - m.b - 8)}" style="fill:var(--azul);font-weight:600">${ac} de ${evTotal} com ${cap} chamados</text>
    </svg>`;
  }

  // ---------- ficha com "e se" ----------
  let simulado = null, original = null;
  function desenhaFicha() {
    const i = estado.sel, box = $("#ficha");
    if (i === null || i === undefined) { box.innerHTML = '<p class="fraco">Nenhum aluno neste curso.</p>'; return; }
    original = aluno(i); simulado = Object.assign({}, original);
    const pFila = T.proba[i];
    const pos = ordem.indexOf(i) + 1;
    const real = T.classes[T.real[i]];
    const simnao = v => (v ? "sim" : "não");
    box.innerHTML = `
      <p class="kicker" style="font-size:20px">Ficha</p>
      <h2>Aluno ${String(i + 1).padStart(4, "0")}</h2>
      <p class="meta">${curso(original.Course)} · ${pos}º da fila</p>
      <dl class="dados-ficha">
        <dt>Idade no ingresso</dt><dd>${original["Age at enrollment"]}</dd>
        <dt>Nota de admissão</dt><dd>${fmt(original["Admission grade"], 1)}</dd>
        <dt>Aprovadas / inscritas</dt><dd>${original[AP]} / ${original[IN]}</dd>
        <dt>Avaliações feitas</dt><dd>${original[AV]}</dd>
        <dt>Nota média 1º sem.</dt><dd>${original[NT] > 0 ? fmt(original[NT], 1) : "sem nota"}</dd>
        <dt>Mensalidade em dia</dt><dd>${simnao(original["Tuition fees up to date"])}</dd>
        <dt>Devedor</dt><dd>${simnao(original.Debtor)}</dd>
        <dt>Bolsista</dt><dd>${simnao(original["Scholarship holder"])}</dd>
      </dl>
      <h3 style="font:600 15px var(--sans);margin:0 0 6px">Risco na fila <span class="fraco pequeno">(validação cruzada)</span></h3>
      ${T.classes.map((c, k) => `<div class="prob"><span style="color:${COR[c]};font-weight:600">${PT[c]}</span><div class="trilho"><div class="enche" style="width:${(pFila[k] * 100).toFixed(1)}%;background:${COR[c]}"></div></div><span class="num">${pct(pFila[k])}</span></div>`).join("")}
      <div class="secao-ficha">
        <h3>Encaminhamento sugerido</h3>
        <ul class="encaminha" id="encaminha"></ul>
        <p class="fraco pequeno" style="margin:6px 0 0">Regra simples sobre os dados da ficha, não vem do modelo.</p>
      </div>
      <div class="secao-ficha">
        <h3>E se...?</h3>
        <div id="ctl-ficha"></div>
        <div class="antes-depois"><span>Risco de evasão: agora <b id="r-agora" class="num"></b></span><span>→ simulado <span class="grande num" id="r-sim"></span></span></div>
        <div class="motivos" id="m-sim" style="margin-top:8px"></div>
        <button class="botao fino" id="desfaz">Voltar ao original</button>
      </div>
      <div class="secao-ficha">
        <h3>O que aconteceu</h3>
        <p class="revela-aluno">${estado.revelado ? `<span class="real" style="color:${COR[real]}">${PT[real]}</span>` : '<span class="fraco">Use "Revelar o que aconteceu" lá em cima.</span>'}</p>
      </div>`;
    encaminhamento();
    montaCtlFicha();
    $("#desfaz").onclick = () => { simulado = Object.assign({}, original); montaCtlFicha(); };
  }

  function encaminhamento() {
    const a = original, ul = $("#encaminha"), itens = [];
    if (a[AV] === 0 && a[IN] > 0) itens.push("<b>Contato urgente:</b> inscrito, mas não fez nenhuma avaliação.");
    else if (a[IN] > 0 && a[AP] / a[IN] < 0.5) itens.push("<b>Tutoria acadêmica:</b> aprovou menos da metade das disciplinas.");
    if (!a["Tuition fees up to date"] || a.Debtor) itens.push("<b>Apoio financeiro:</b> mensalidade atrasada ou dívida.");
    if (a[IN] === 0) itens.push("<b>Conferir matrícula:</b> sem disciplinas inscritas no 1º semestre.");
    if (!itens.length) itens.push("Conversa de acompanhamento: nenhum sinal claro na ficha.");
    ul.innerHTML = itens.map(t => `<li>${t}</li>`).join("");
  }

  function montaCtlFicha() {
    const box = $("#ctl-ficha"), a = simulado;
    const maxIns = Math.max(12, original[IN]);
    const semNota = a[AP] === 0;
    box.innerHTML = `
      <label class="ctl-ficha"><span>Disciplinas aprovadas no 1º sem.</span><input type="range" id="s-ap" min="0" max="${maxIns}" step="1" value="${a[AP]}"><output>${a[AP]}</output></label>
      <label class="ctl-ficha"><span>Nota média do 1º sem.</span><input type="range" id="s-nt" min="10" max="20" step="0.1" value="${semNota ? 10 : a[NT]}" ${semNota ? "disabled" : ""}><output>${semNota ? "—" : fmt(a[NT], 1)}</output></label>
      <div class="alternas">${[["Tuition fees up to date", "Mensalidade em dia"], ["Debtor", "Devedor"], ["Scholarship holder", "Bolsista"]]
        .map(([c, n]) => `<button type="button" class="alterna ${a[c] ? "on" : ""}" data-c="${c}" aria-pressed="${!!a[c]}">${n}</button>`).join("")}</div>`;
    $("#s-ap").oninput = e => {
      const v = +e.target.value; a[AP] = v;
      if (v > a[IN]) a[IN] = v;
      if (a[AV] < v) a[AV] = v;
      if (v === 0) a[NT] = 0; else if (a[NT] < 10) a[NT] = original[NT] >= 10 ? original[NT] : BASE[NT];
      montaCtlFicha();
      $("#s-ap").focus();
    };
    const nt = $("#s-nt");
    nt.oninput = e => { a[NT] = +e.target.value; nt.nextElementSibling.textContent = fmt(a[NT], 1); atualizaSim(); };
    box.querySelectorAll(".alterna").forEach(b => b.onclick = () => {
      a[b.dataset.c] = a[b.dataset.c] ? 0 : 1; b.classList.toggle("on", !!a[b.dataset.c]); b.setAttribute("aria-pressed", !!a[b.dataset.c]); atualizaSim();
    });
    atualizaSim();
  }

  function atualizaSim() {
    const agora = M.prever(original).proba[kEvModelo], sim = M.prever(simulado).proba[kEvModelo];
    $("#r-agora").textContent = pct(agora);
    const el = $("#r-sim");
    el.textContent = pct(sim);
    el.style.color = sim > agora + 0.005 ? "var(--evadiu)" : sim < agora - 0.005 ? "var(--concluiu)" : "var(--tinta)";
    $("#m-sim").innerHTML = motivos(simulado, 4).map(([c, v]) => `<span class="chip ${v > 0 ? "sobe" : "desce"}">${rot(c)} ${v > 0 ? "↑" : "↓"}</span>`).join("");
  }

  // ---------- eventos ----------
  $("#capacidade").oninput = e => { estado.cap = +e.target.value; desenha(false); };
  $("#mais").onclick = () => { estado.mostrar += 25; desenhaFila(); };
  $("#revelar").onclick = () => {
    estado.revelado = !estado.revelado;
    const b = $("#revelar");
    b.setAttribute("aria-pressed", estado.revelado);
    b.textContent = estado.revelado ? "Esconder o que aconteceu" : "Revelar o que aconteceu";
    desenha();
  };
  $("#b-n").textContent = fmt(T.linhas.length);
  $("#b-f1").textContent = fmt(window.MODELO.cv_macro_f1, 3);
  montaCursos();
  recalcula(true);
})();
