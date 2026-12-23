// simulacao.js — caminhões, trens, passagens em nível e carros. Tempo em segundos simulados.
'use strict';
const Sim = (() => {
  const W = Mundo, R = W.rotas, T = W.trens, o = {};
  // ---------- premissas (ajuste aqui) ----------
  const P = {
    caminhoesDia: 1391,          // média de 2025: 507.915 / 365
    capacidadeDia: 2500,         // projeção de atendimento informada pela Portos do Paraná
    permanenciaH: 10,            // permanência média no pátio
    vagas: 1000,
    pico: 2.2,                   // PREMISSA: sem agendamento, chegada no pico = 2,2x a média
    horasPico: 6,                // PREMISSA: duração do pico já decorrido
    passo: 27,                   // metros de via por caminhão parado
    caisDia: 1000,               // veículos/dia no cais público (2016)
    contDia: 1100,               // PREMISSA ilustrativa: carretas de contêiner por dia
    vagoesTrem: 60, vagaoM: 17.5, vTrem: 1.6, vManobra: 1.9, corte: 12,
    vagoesHoje: 550, vagoesMoeg: 900,
  };
  const E = { triagem: true, moegao: false, vel: 20, t: 0, cena: 'cidade' };

  // ---------- passagens em nível ----------
  // As 16 do Cais Leste e as 5 que ficam vêm da figura 41 do PDZ. Quais trens usam cada uma é leitura nossa do traçado dos trilhos.
  const OFICIAL = { A1: ['Av. Ayrton Senna, rotatória', 22, ['sPort']], A2: ['R. Soares Gomes, linha norte', 10, ['pera', 'sErm', 'sLoop', 'sCar', 'sTcp']], A3: ['R. Soares Gomes, linha sul', 0, ['pera', 'sRio']], A4: ['R. Des. Ermelino de Leão, entrada da pera', 8, ['pera', 'sErm']], A5: ['Av. Portuária, ramal do TCP', 4, ['sTcp']],
    V1: ['Av. Ayrton Senna, linha da Av. Portuária', 0, ['sPort']], V2: ['R. Des. Ermelino de Leão com Av. Portuária', 43, ['sPort']], V3: ['R. Des. Ermelino de Leão, ramal Cargill', 42, ['sCar']], V4: ['R. Des. Ermelino de Leão, ramal Cargill 2', 0, ['sCar']], V5: ['R. Des. Ermelino de Leão, ramal Interalli', 41, ['sCar']], V6: ['R. Des. Ermelino de Leão, ramal Coamo', 7, ['sLoop']], V7: ['R. Des. Ermelino de Leão, sul', 0, ['sRio']], V8: ['Curva da R. Des. Ermelino de Leão', 6, ['sTcp', 'sRio']], V9: ['Av. da Costeira', 5, ['sTcp']], V10: ['Av. Portuária, segunda linha do TCP', 39, ['sTcp']], V11: ['R. Soares Gomes, ramal Cargill', 9, ['sCar']] };
  const CIDADE = { 31: 1, 29: 1, 21: 1, 19: 1, 20: 1, 27: 0, 26: 0, 24: 0, 23: 0, 25: 0 }; // passagens fora do Cais Leste: não entram na conta de 16 e 5; 1 = na linha de chegada, continua com trem
  const NOME = { 20: 'Avenida Coronel José Lobo', 27: 'Rua Manoel Bonifácio (norte)', 23: 'Av. Ayrton Senna (chegada ao porto)', 26: 'Av. Coronel José Lobo (norte)', 24: 'Av. Gov. Manoel Ribas (norte)', 29: 'Avenida Governador Manoel Ribas' };
  const naRua = (x, y) => { let d = 45, q = [x, y]; for (const v of W.vias) if (v.c !== 5 && v.c !== 7) for (let i = 1; i < v.p.length; i++) { const a = v.p[i - 1], b = v.p[i], l = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2 || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / l)), X = a[0] + t * (b[0] - a[0]), Y = a[1] + t * (b[1] - a[1]), e = Math.hypot(X - x, Y - y); if (e < d) { d = e; q = [X, Y]; } } return q; };
  const vazia = { fechada: false, desde: 0, max: 0 };
  const PN = [...window.PORTO.pn.map(([id, fica, x, y]) => { const [n, i, tr] = OFICIAL[id], p = i ? W.passagens[i] : null, [X, Y] = p ? [p.x, p.y] : naRua(x, y); return { id, x: X, y: Y, n, tr, fica, cais: true, ...vazia }; }),
    ...Object.entries(CIDADE).map(([i, f]) => { const p = W.passagens[i]; return { id: +i, x: p.x, y: p.y, n: NOME[i] || p.n, tr: null, fica: !!f, cais: false, ...vazia }; })];
  const pnPorId = Object.fromEntries(PN.map(p => [p.id, p]));
  const ida = r => { const fim = r.L - T.pera.L + T.pera.agulha + 80; return new W.Rota(r.p.filter((_, i) => r.s[i] <= fim)); }; // só a entrada da pera; a volta pela mesma linha é tratada em trens()
  const cruza = (rota, lim = 26, trem = null) => PN.filter(p => !trem || !p.tr || p.tr.includes(trem)).map(p => ({ p, ...(trem === 'pera' && (p.id === 'A2' || p.id === 'A3') ? ida(rota) : rota).perto(p.x, p.y) })).filter(c => c.d < (trem && c.p.tr ? 90 : lim)).map(c => ({ p: c.p, s: c.s })).sort((a, b) => a.s - b.s);

  // ---------- caminhões ----------
  const une = (a, b) => new W.Rota([...a.p, ...b.p.slice(1)]);
  const V = 12;                                               // ~43 km/h
  const via = {
    chegada: R.chegada, corredor: R.corredor, volta: R.volta, direto: une(R.chegada, R.corredor),
    g204: une(R.chegada, R.g204), g208: une(R.chegada, R.g208), g212: une(R.chegada, R.g212), tcp: une(R.chegada, R.tcp), marrom: R.marrom,
  };
  for (const k in via) via[k] = { r: via[k], c: cruza(via[k], 14), l: [] };
  const cor = { grao: [0xd8d2c4, 0x6f8fa6, 0xb9a27c, 0x8d9aa0, 0xcfc6b2], cab: [0xf4f4f0, 0xc9472f, 0x2f6fa8, 0xe0b03a, 0x3b4046, 0xe8e4da], cont: [0xc9472f, 0x2f6fa8, 0x2f8b6d, 0xd98a2b, 0x8d3a35, 0xe8e4da] };
  let sd = 5; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, um = a => a[Math.floor(rnd() * a.length)];
  const novo = (s, tipo) => ({ s, cab: um(cor.cab), car: um(tipo === 'c' ? cor.cont : cor.grao), v: V * (.92 + rnd() * .16) });
  const vaga = W.vagas.map(v => ({ v, c: null, t: 0 })); let noPatio = 0, ficha = { ent: 0, desc: 0, cham: 0, cais: 0, cont: 0 }, espera = 0;
  const FIM = 160;                                            // recuo da linha de retenção nos terminais
  function estaciona(c, t0) { const L = vaga.length; let i = Math.floor(rnd() * L), k = 0; while (vaga[i].c && k++ < L) i = (i + 1) % L; if (vaga[i].c) return false; vaga[i].c = c; vaga[i].t = t0; noPatio++; return true; }
  function reinicia() {
    for (const k in via) via[k].l.length = 0; for (const g of vaga) g.c = null; noPatio = 0; espera = 0; ficha = { ent: 0, desc: 0, cham: 0, cais: 0, cont: 0 };
    const h = P.caminhoesDia / 24, cap = P.capacidadeDia / 24;
    const espalha = (n, porH, tipo, ate = 1) => { const a = via[n], passo = V * 3600 / porH; for (let s = a.r.L * ate - 40 - rnd() * passo; s > 0; s -= passo * (.7 + rnd() * .6)) a.l.push(novo(s, tipo)); };
    if (E.triagem) { const alvo = Math.min(P.vagas - 5, Math.round(h * P.permanenciaH)); for (let i = 0; i < alvo; i++) estaciona(novo(0), E.t - rnd() * P.permanenciaH * 3600); espalha('chegada', h); espalha('corredor', Math.min(h, cap)); }
    else { const a = via.direto, N = Math.max(0, Math.round((h * P.pico - cap) * P.horasPico)), cabe = Math.floor((a.r.L - FIM) / P.passo) - 2; let s = a.r.L - FIM; for (let i = 0; i < Math.min(N, cabe); i++, s -= P.passo) a.l.push(novo(s)); espera = Math.max(0, N - cabe); const passo = V * 3600 / (h * P.pico); for (s -= passo * .6; s > 0; s -= passo * (.7 + rnd() * .6)) a.l.push(novo(s)); }
    espalha('volta', Math.min(cap, h) + P.caisDia / 24 * .6); for (const g of ['g204', 'g208', 'g212']) espalha(g, P.caisDia / 72); espalha('tcp', P.contDia / 48, 'c'); espalha('marrom', P.contDia / 48, 'c');
  }
  // anda em fila única: cada um respeita o da frente e as passagens fechadas
  function anda(a, dt, fim, folga = P.passo) { const l = a.l, L = fim ?? a.r.L + 1; let frente = 1e9; for (const c of l) { let alvo = Math.min(c.s + c.v * dt, L, frente - folga); for (const x of a.c) if (x.p.fechada && c.s <= x.s - 9 && alvo > x.s - 9) { alvo = x.s - 9; break; } c.par = alvo - c.s < c.v * dt * .35; if (alvo > c.s) c.s = alvo; frente = c.s; } }
  const entra = (a, tipo, folga = P.passo) => { const u = a.l.at(-1); if (u && u.s < folga) return false; a.l.push(novo(0, tipo)); return true; };
  function caminhoes(dt) {
    const h = P.caminhoesDia / 24, cap = P.capacidadeDia / 24, dh = dt / 3600; ficha.cais += P.caisDia / 24 * dh; ficha.cont += P.contDia / 24 * dh; ficha.desc = Math.min(3, ficha.desc + cap * dh); ficha.cham = Math.min(3, ficha.cham + cap * dh);
    const solta = a => { while (a.l.length && a.l[0].s >= a.r.L - FIM - 1 && ficha.desc >= 1) { ficha.desc--; a.l.shift(); if (rnd() < .98) entra(via.volta); } };
    if (E.triagem) { ficha.ent += h * dh; if (ficha.ent >= 1 && entra(via.chegada)) ficha.ent--; anda(via.chegada, dt, via.chegada.r.L);
      while (via.chegada.l.length && via.chegada.l[0].s >= via.chegada.r.L - 1 && estaciona(via.chegada.l[0], E.t)) via.chegada.l.shift();
      if (ficha.cham >= 1) { let m = null; for (const g of vaga) if (g.c && (!m || g.t < m.t)) m = g; if (m && (E.t - m.t >= P.permanenciaH * 3600 * .98)) { const u = via.corredor.l.at(-1); if (!u || u.s > P.passo) { m.c.s = 0; via.corredor.l.push(m.c); m.c = null; noPatio--; ficha.cham--; } } }
      anda(via.corredor, dt, via.corredor.r.L - FIM); solta(via.corredor); }
    else { ficha.ent += h * P.pico * dh; while (ficha.ent >= 1) { ficha.ent--; if (espera || !entra(via.direto)) espera++; } if (espera && entra(via.direto)) espera--; anda(via.direto, dt, via.direto.r.L - FIM); solta(via.direto); }
    anda(via.volta, dt); while (via.volta.l.length && via.volta.l[0].s >= via.volta.r.L) via.volta.l.shift();
    if (ficha.cais >= 1) { ficha.cais--; entra(via[um(['g204', 'g208', 'g212'])]); } if (ficha.cont >= 1) { ficha.cont--; entra(via[um(['tcp', 'marrom'])], 'c'); }
    // sem triagem, quem divide a via com a fila também fica lento
    const len = !E.triagem && via.direto.l.length > 60 ? .3 : 1; for (const k of ['g204', 'g208', 'g212', 'tcp', 'marrom']) { anda(via[k], dt * (k === 'marrom' ? 1 : len)); const l = via[k].l; while (l.length && l[0].s >= via[k].r.L) l.shift(); }
  }
  const fila = () => { const a = E.triagem ? via.chegada : via.direto; const g = P.passo * 1.6; let n = 0, topo = 0, fim = 0, i0 = 0; // fila = maior sequência de caminhões colados; ela anda em ondas, então não basta contar os imóveis
    for (let i = 1; i <= a.l.length; i++) if (i === a.l.length || a.l[i - 1].s - a.l[i].s > g) { if (i - i0 > n) { n = i - i0; topo = a.l[i0].s; fim = a.l[i - 1].s; } i0 = i; } if (n < 4) n = 0; return { n: n + espera, km: (n + espera) * P.passo / 1000, de: n ? fim - 20 : 0, ate: n ? topo + 10 : -1 }; };

  // ---------- trens ----------
  const trem = [];                                             // {r, s (cabeça), n vagões, desl, cruz}
  const rt = {}; for (const k of ['patio', 'sPort', 'sErm', 'sLoop', 'sRio', 'sPasa', 'sCar', 'sTcp', 'pera']) rt[k] = { r: T[k], c: cruza(T[k], 26, k) };
  { const q = T.pera.p[0], a = T.entrada, sq = a.perto(q[0], q[1]).s, ate = a.p.filter((_, i) => a.s[i] < sq - 2), junta = (b, k) => { const r = new W.Rota([...ate, ...b.p]); return { r, c: cruza(r, 26, k) }; }; rt.linhaPatio = junta(T.patio, 'patio'); rt.linhaPera = junta(T.pera, 'pera'); rt.Q = sq; }
  const comp = n => n * P.vagaoM + 22;
  const RAMAL = ['sPort', 'sCar', 'sErm', 'sTcp', 'sLoop', 'sRio', 'sPasa']; let trava = [null, null], prox = 0, ult = 0;
  function reiniciaTrens() { trem.length = 0; trava = [null, null]; prox = 0; ult = 0; for (const p of PN) { p.fechada = false; p.max = 0; }
    if (E.moegao) { const L = rt.linhaPera.r.L, per = 3 * 86400 * P.vagoesTrem / P.vagoesMoeg; for (let k = 0; k < 3; k++) trem.push({ tipo: 'pera', rt: rt.linhaPera, n: P.vagoesTrem, desl: (k - 1) * 6, fase: k / 3, per, s: 0, L }); }
    else { for (let k = 0; k < 5; k++) trem.push({ tipo: 'corte', k, n: P.corte, est: 'patio', rt: rt.patio, s: T.patio.L - 60 - k * 14, desl: (k - 2) * 4.6, t: 200 + k * 420, ram: k % RAMAL.length, g: k % 2 }); trem.push({ tipo: 'linha', rt: rt.linhaPatio, n: P.vagoesTrem, s: rt.linhaPatio.r.L * .35, desl: 0 }); } }
  // Moegão: horário cíclico; entra, percorre a pera, descarrega andando devagar e sai pela mesma linha
  function posPera(t) { const c = t.rt, L = c.r.L, M = rt.pera.r, sm = L - M.L + M.perto(...W.centroMoega).s, len = comp(t.n), s0 = Math.max(sm, L - M.L + M.perto(pnPorId.A4.x, pnPorId.A4.y).s + len + 16), f = ((E.t / t.per + t.fase) % 1) * t.per, tE = s0 / P.vTrem, descarga = Math.min(4 * 3600, t.per - 2 * tE - 1500), vD = (sm + len - s0) / descarga; // PREMISSA: o trem só começa a descarga lenta depois de liberar a A4, para respeitar os 10 a 15 min publicados
    if (f < tE) return f * P.vTrem; if (f < tE + descarga) return s0 + (f - tE) * vD; return sm + len + (f - tE - descarga) * P.vTrem; }
  function trens(dt) {
    if (E.moegao) for (const t of trem) { t.s = posPera(t); t.desc = t.s > t.rt.r.L - rt.pera.r.L + rt.pera.r.perto(...W.centroMoega).s && t.s < t.rt.r.L + comp(t.n); }
    else for (const t of trem) {
      if (t.tipo === 'linha') { if (!t.guarda) t.s += P.vTrem * dt; if (t.guarda || t.s > t.rt.r.L) { t.esp = (t.esp || 0) + dt; t.s = t.esp > 900 ? -1 : t.rt.r.L; if (t.esp > 900) t.guarda = true; if (t.esp > Math.max(600, 86400 * P.vagoesTrem / P.vagoesHoje - t.rt.r.L / P.vTrem)) { t.s = 0; t.esp = 0; t.guarda = false; } } continue; }
      const len = comp(t.n), livre = trava[t.g] === t || !trava[t.g];
      if (t.para > 0) { t.para -= dt; continue; }
      if (t.est === 'patio') { t.t -= dt; if (t.t <= 0 && livre) { trava[t.g] = t; t.est = 'recua'; } }
      else if (t.est === 'recua') { t.s -= P.vManobra * dt; if (t.s <= len) { t.s = len; t.rt = rt[RAMAL[t.ram]]; t.est = 'vai'; t.meio = t.rt.r.L * (.45 + rnd() * .3); } }
      else if (t.est === 'vai') { t.s += P.vManobra * dt; if (t.meio && t.s > t.meio) { t.meio = 0; t.para = rnd() < .35 ? 1500 + rnd() * 900 : 240 + rnd() * 420; } if (t.s >= t.rt.r.L - 4) { t.est = 'desc'; t.t = 1500 + rnd() * 1500; trava[t.g] = null; } }
      else if (t.est === 'desc') { t.t -= dt; if (t.t <= 0 && livre) { trava[t.g] = t; t.est = 'volta'; } }
      else if (t.est === 'volta') { t.s -= P.vManobra * dt; if (t.s <= len) { t.s = len; t.rt = rt.patio; t.est = 'sobe'; } }
      else if (t.est === 'sobe') { t.s += P.vManobra * dt; if (t.s >= T.patio.L - 60 - t.k * 14) { t.est = 'patio'; t.t = 300 + rnd() * 600; trava[t.g] = null; t.ram = (t.ram + 1 + Math.floor(rnd() * 2)) % RAMAL.length; } } }
    for (const p of PN) p.oc = false;
    for (const t of trem) { const len = comp(t.n), a = t.s - len - 14, b = t.s + 26; if (t.est === 'desc') continue; // parado no terminal, o corte é partido e a rua fica livre
      for (const c of t.rt.c) { if (c.s > a && c.s < b) c.p.oc = true; } if (t.tipo === 'pera' && t.s > t.rt.r.L) { const ini = t.rt.r.L - rt.pera.r.L; for (const c of t.rt.c) if (c.s < (sA ??= sAgulha()) + 5) { const sv = saida(t, c.s); if (sv > a && sv < b) c.p.oc = true; } } }
    for (const p of PN) { if (p.oc && !p.fechada) p.desde = E.t; p.fechada = p.oc; if (p.oc) p.max = Math.max(p.max, E.t - p.desde); }
  }
  // depois de fechar a pera, o trem volta pela mesma linha: s além do fim é medido de volta a partir da agulha
  const sAgulha = () => rt.linhaPera.r.L - rt.pera.r.L + T.pera.agulha;
  let sA = null; const saida = (t, s) => t.rt.r.L + ((sA ??= sAgulha()) - s);
  // cada trem corre sobre um trilho desenhado: ao longo da rota, trilha() escolhe o trilho paralelo mais perto do afastamento pedido e só troca de linha onde duas se encontram
  const malha = new Map(); for (const [z, p] of W.trilhosV) if (!z) for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], q = [a[0], a[1], b[0] - a[0], b[1] - a[1]], n = Math.ceil(Math.hypot(q[2], q[3]) / 15) || 1, vis = new Set(); for (let k = 0; k <= n; k++) { const c = Math.floor((a[0] + q[2] * k / n) / 30) * 9999 + Math.floor((a[1] + q[3] * k / n) / 30); if (vis.has(c)) continue; vis.add(c); malha.has(c) ? malha.get(c).push(q) : malha.set(c, [q]); } }
  function trilha(r, alvo) { const N = Math.ceil(r.L / 5) + 1, o = {}, C = []; for (let i = 0; i < N; i++) { r.em(i * 5, o); const f = []; const ci = Math.floor(o.x / 30), cj = Math.floor(o.y / 30); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const q of malha.get((ci + a) * 9999 + cj + b) || []) { const l = Math.hypot(q[2], q[3]) || 1; if (Math.abs(q[2] * o.dx + q[3] * o.dy) / l < .8) continue; const u = ((o.x - q[0]) * o.dx + (o.y - q[1]) * o.dy) / (q[2] * o.dx + q[3] * o.dy); if (u < -.02 || u > 1.02) continue; const d = -(q[0] + q[2] * u - o.x) * o.dy + (q[1] + q[3] * u - o.y) * o.dx; if (Math.abs(d) < 11 && !f.some(e => Math.abs(e - d) < .15)) f.push(d); } C.push(f.length ? f : [0]); }
    let K = C[0].map(c => Math.abs(c) * 9); const V = []; for (let i = 1; i < N; i++) { const q = i * 5 < 240 ? 0 : alvo, v = [], n = C[i].map(c => { let m = 1e18, b = 0; C[i - 1].forEach((e, j) => { const d = Math.abs(c - e), k = K[j] + (d < .9 ? d * .1 : 20 + d * 12); if (k < m) { m = k; b = j; } }); v.push(b); return m + Math.abs(c - q) * .05; }); V.push(v); K = n; }
    let j = 0; K.forEach((c, i) => { if (c < K[j]) j = i; }); const R = new Float32Array(N); for (let i = N - 1; i >= 0; i--) { R[i] = C[i][j]; if (i) j = V[i - 1][j]; } return R; }
  const desvio = (rt, alvo, s) => { const c = rt.tri ??= {}, a = c[alvo] ??= trilha(rt.r, alvo), i = Math.max(0, Math.min(a.length - 1.001, s / 5)), k = Math.floor(i); return a[k] + (a[k + 1] - a[k]) * (i - k); };
  function pontoTrem(t, s, p) { const r = t.rt.r, pera = t.tipo === 'pera'; let d, volta = false; if (pera && s > r.L) { volta = true; s = (sA ??= sAgulha()) - (s - r.L); d = s < sA - 40 ? desvio(t.rt, 4.5, s) : desvio(t.rt, 4.5, sA - 40) * Math.max(0, (sA - s) / 40); }
    else if (pera && s > (sA ??= sAgulha()) - 40) d = s > sA ? t.desl * W.abrePera(s - r.L + T.pera.L) : desvio(t.rt, t.desl, sA - 40) * (sA - s) / 40; else d = desvio(t.rt, t.tipo === 'corte' && t.rt !== rt.patio ? Math.max(-4.6, Math.min(4.6, t.desl)) : t.desl, s);
    r.em(s, p); p.fora = s < 0; p.x -= p.dy * d; p.y += p.dx * d; if (volta) { p.dx = -p.dx; p.dy = -p.dy; } return p; }

  // ---------- carros: passeio aleatório na malha viária ----------
  const arestas = [], saidas = new Map(); let carros = [];
  { const k = p => Math.round(p[0] * 2) + ',' + Math.round(p[1] * 2), grau = new Map(), us = W.vias.filter(v => v.c !== 5 && v.c !== 7); for (const v of us) v.p.forEach((p, i) => grau.set(k(p), (grau.get(k(p)) || 0) + (i && i < v.p.length - 1 ? 2 : 1)));
    const liga = (p, v) => { const r = new W.Rota(p); if (r.L < 3) return; const m = p[p.length >> 1]; const e = { r, L: r.L, um: v.um, v: v.c < 3 ? 13 : 9, cl: v.c, a: k(p[0]), b: k(p.at(-1)), l: [], x: PN.map(q => ({ p: q, ...r.perto(q.x, q.y) })).filter(q => q.d < 11 && q.s > 1 && q.s < r.L - .5) }; arestas.push(e); if (!saidas.has(e.a)) saidas.set(e.a, []); saidas.get(e.a).push(e); };
    for (const v of us) { let u = [v.p[0]]; for (let i = 1; i < v.p.length; i++) { u.push(v.p[i]); if (i === v.p.length - 1 || grau.get(k(v.p[i])) > 2) { liga(u, v); if (!v.um) liga([...u].reverse(), v); u = [v.p[i]]; } } } }
  function semeiaCarros(n) { carros = []; for (const e of arestas) e.l.length = 0; const peso = arestas.map(e => { const m = e.r.p[0], c = Math.hypot(m[0] - 1900, m[1] - 1500); return e.L * (e.cl < 4 ? 4 : 1) * (c < 1500 ? 4 : 1); }); let tot = peso.reduce((a, b) => a + b, 0);
    const pos = Array.from({ length: n }, () => rnd() * tot).sort((a, b) => a - b); let i = 0, ac = 0; const C = [0xf4f4f1, 0xdadcdc, 0x3a3f45, 0xb0332a, 0x8d9499, 0x2f5f94, 0xf4f4f1, 0x6b7075]; for (const x of pos) { while (ac + peso[i] < x) ac += peso[i++]; const e = arestas[i], c = { e, s: rnd() * e.L, cor: um(C), v: .8 + rnd() * .4, par: false }; e.l.push(c); carros.push(c); } for (const e of arestas) e.l.sort((a, b) => b.s - a.s); }
  function andaCarros(dt) { const passo = Math.min(dt, 1.2);
    for (const e of arestas) { const l = e.l; if (!l.length) continue; let fr = 1e9; for (let i = 0; i < l.length; i++) { const c = l[i]; let a = Math.min(c.s + e.v * c.v * passo, fr - 7.5); for (const x of e.x) if (x.p.fechada && c.s <= x.s - 7 && a > x.s - 7) a = x.s - 7;
        if (a >= e.L) { if (i === 0 || l[0] === c) { const ops = saidas.get(e.b); let n = null; if (ops) { const f = ops.filter(q => q.b !== e.a || ops.length === 1), g = f.length ? f : ops; n = g[Math.floor(rnd() * g.length)]; if (n.cl > 3 && rnd() < .6) { const q = g.find(z => z.cl < 4); if (q) n = q; } } if (!n) { n = arestas[Math.floor(rnd() * arestas.length)]; } const u = n.l.at(-1); if (!u || u.s > 8) { l.splice(i, 1); i--; c.e = n; c.s = Math.min(a - e.L, 4); c.par = false; n.l.push(c); continue; } } a = Math.min(a, e.L); }
        c.par = a - c.s < e.v * c.v * passo * .25; if (a > c.s) c.s = a; fr = c.s; } } }
  const parados = () => { let n = 0; for (const p of PN) p.carros = 0; for (const e of arestas) for (const x of e.x) if (x.p.fechada) for (const c of e.l) if (c.par && c.s < x.s) { n++; x.p.carros++; } return n; };

  // ---------- laço ----------
  function passo(dt) { while (dt > 0) { const d = Math.min(dt, 1.5); E.t += d; trens(d); caminhoes(d); andaCarros(d); dt -= d; } }
  function aquece(h) { for (let i = 0; i < h * 3600; i += 6) { E.t += 6; trens(6); } }
  function ateFechar() { for (let i = 0; i < 1800; i++) { E.t += 6; trens(6); if (PN.filter(p => p.fechada && p.fica && p.cais).length > 0) return; } }
  E.t = 6 * 3600; reinicia(); reiniciaTrens(); aquece(2);
  return { P, E, rtT: rt, PN, pnPorId, via, vaga, trem, arestas, RAMAL, comp, pontoTrem, fila, parados, passo, aquece, ateFechar, reinicia, reiniciaTrens, semeiaCarros, get carros() { return carros; }, get noPatio() { return noPatio; } };
})();
