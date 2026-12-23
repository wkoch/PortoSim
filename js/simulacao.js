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
  // 16 hoje e 5 com o Moegão são números publicados; QUAIS são é leitura nossa do traçado (a lista não consta das fontes).
  const CINCO = [31, 29, 21, 19, 20], DEZESSEIS = [...CINCO, 27, 26, 24, 23, 22, 43, 25, 10, 8, 7, 6];
  const NOME = { 20: 'Avenida Coronel José Lobo', 10: 'Acesso ao Palácio Taguaré', 7: 'Rua Des. Ermelino de Leão (sul)', 8: 'Rua Des. Ermelino de Leão (norte)', 6: 'Acesso à Av. da Costeira', 27: 'Rua Manoel Bonifácio (norte)', 43: 'Av. Portuária (leste)', 22: 'Av. Ayrton Senna (saída do porto)', 23: 'Av. Ayrton Senna (chegada ao porto)', 26: 'Av. Coronel José Lobo (norte)', 24: 'Av. Gov. Manoel Ribas (norte)', 29: 'Avenida Governador Manoel Ribas' };
  const PN = DEZESSEIS.map(i => { const p = W.passagens[i]; return { id: i, x: p.x, y: p.y, n: NOME[i] || p.n, fica: CINCO.includes(i), pera: [6, 8, 10].includes(i), fechada: false, desde: 0, max: 0 }; });
  const pnPorId = Object.fromEntries(PN.map(p => [p.id, p]));
  const cruza = (rota, lim = 26) => PN.map(p => ({ p, ...rota.perto(p.x, p.y) })).filter(c => c.d < lim).map(c => ({ p: c.p, s: c.s })).sort((a, b) => a.s - b.s);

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
  const rt = {}; for (const k of ['patio', 'sPort', 'sErm', 'sLoop', 'sRio', 'sPasa', 'pera']) rt[k] = { r: T[k], c: cruza(T[k]) };
  { const q = T.pera.p[0], a = T.entrada, sq = a.perto(q[0], q[1]).s, ate = a.p.filter((_, i) => a.s[i] < sq - 2), junta = b => { const r = new W.Rota([...ate, ...b.p]); return { r, c: cruza(r) }; }; rt.linhaPatio = junta(T.patio); rt.linhaPera = junta(T.pera); rt.Q = sq; }
  const comp = n => n * P.vagaoM + 22;
  const RAMAL = ['sPort', 'sErm', 'sLoop', 'sRio', 'sPasa']; let trava = [null, null], prox = 0, ult = 0;
  function reiniciaTrens() { trem.length = 0; trava = [null, null]; prox = 0; ult = 0; for (const p of PN) { p.fechada = false; p.max = 0; }
    if (E.moegao) { const L = rt.linhaPera.r.L, per = 3 * 86400 * P.vagoesTrem / P.vagoesMoeg; for (let k = 0; k < 3; k++) trem.push({ tipo: 'pera', rt: rt.linhaPera, n: P.vagoesTrem, desl: (k - 1) * 5.2, fase: k / 3, per, s: 0, L }); }
    else { for (let k = 0; k < 5; k++) trem.push({ tipo: 'corte', k, n: P.corte, est: 'patio', rt: rt.patio, s: T.patio.L - 60 - k * 14, desl: (k - 2) * 4.6, t: 200 + k * 420, ram: k % RAMAL.length, g: k % 2 }); trem.push({ tipo: 'linha', rt: rt.linhaPatio, n: P.vagoesTrem, s: rt.linhaPatio.r.L * .35, desl: 0 }); } }
  // Moegão: horário cíclico; entra, percorre a pera, descarrega andando devagar e sai pela mesma linha
  function posPera(t) { const c = t.rt, L = c.r.L, M = rt.pera.r, sm = L - M.L + M.perto(...W.centroMoega).s, len = comp(t.n), f = ((E.t / t.per + t.fase) % 1) * t.per, tE = (sm - 0) / P.vTrem, descarga = Math.min(4 * 3600, t.per - 2 * tE - 1500), vD = len / descarga;
    if (f < tE) return f * P.vTrem; if (f < tE + descarga) return sm + (f - tE) * vD; return sm + len + (f - tE - descarga) * P.vTrem; }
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
  const sAgulha = () => rt.linhaPera.r.L - rt.pera.r.L + rt.pera.r.perto(...W.geo(-25.50583, -48.51373)).s;
  let sA = null; const saida = (t, s) => t.rt.r.L + ((sA ??= sAgulha()) - s);
  function pontoTrem(t, s, p) { const r = t.rt.r; if (t.tipo === 'pera' && s > r.L) { r.em((sA ??= sAgulha()) - (s - r.L), p); p.dx = -p.dx; p.dy = -p.dy; p.x += p.dy * 4.5; p.y -= p.dx * 4.5; p.fora = r.L - s + sA < 0; } else { r.em(s, p); p.fora = s < 0; const d = t.tipo === 'pera' ? t.desl * Math.max(0, Math.min(1, (s - (sA ??= sAgulha())) / 200)) : t.desl * (t.tipo === 'corte' ? Math.max(.0, Math.min(1, (s - 250) / 300)) : 1); p.x -= p.dy * d; p.y += p.dx * d; } return p; }

  // ---------- carros: passeio aleatório na malha viária ----------
  const arestas = [], saidas = new Map(); let carros = [];
  { const k = p => Math.round(p[0] * 2) + ',' + Math.round(p[1] * 2), grau = new Map(), us = W.vias.filter(v => v.c !== 5 && v.c !== 7); for (const v of us) v.p.forEach((p, i) => grau.set(k(p), (grau.get(k(p)) || 0) + (i && i < v.p.length - 1 ? 2 : 1)));
    const fora = [6, 7, 8, 10].map(i => W.passagens[i]);
    const liga = (p, v) => { const r = new W.Rota(p); if (r.L < 3) return; const m = p[p.length >> 1]; if (fora.some(f => Math.hypot(f.x - m[0], f.y - m[1]) < 130)) return; const e = { r, L: r.L, um: v.um, v: v.c < 3 ? 13 : 9, cl: v.c, a: k(p[0]), b: k(p.at(-1)), l: [], x: PN.map(q => ({ p: q, ...r.perto(q.x, q.y) })).filter(q => q.d < 11 && q.s > 1 && q.s < r.L - .5) }; arestas.push(e); if (!saidas.has(e.a)) saidas.set(e.a, []); saidas.get(e.a).push(e); };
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
  function ateFechar() { for (let i = 0; i < 1800; i++) { E.t += 6; trens(6); if (PN.filter(p => p.fechada && p.fica).length > 1) return; } }
  E.t = 6 * 3600; reinicia(); reiniciaTrens(); aquece(2);
  return { P, E, PN, pnPorId, via, vaga, trem, arestas, RAMAL, comp, pontoTrem, fila, parados, passo, aquece, ateFechar, reinicia, reiniciaTrens, semeiaCarros, get carros() { return carros; }, get noPatio() { return noPatio; } };
})();
