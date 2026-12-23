// app.js — câmera isométrica, veículos, rótulos, painel e roteiro de apresentação.
'use strict';
{
  const W = Mundo, $ = i => document.getElementById(i), nf = new Intl.NumberFormat('pt-BR'), calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cel = () => innerWidth <= 820;
  // ---------- câmera ----------
  const tela = $('mapa'), rd = new THREE.WebGLRenderer({ canvas: tela, antialias: true, powerPreference: 'high-performance' });
  rd.outputColorSpace = THREE.LinearSRGBColorSpace; const leve = /Android|iPhone|iPad/.test(navigator.userAgent);
  rd.setPixelRatio(Math.min(devicePixelRatio, leve ? 1.5 : 2)); rd.shadowMap.enabled = !leve; rd.shadowMap.type = THREE.PCFSoftShadowMap; rd.shadowMap.autoUpdate = false;
  W.sol.castShadow = !leve; W.sol.shadow.mapSize.set(4096, 4096); W.sol.shadow.bias = -.0006; W.sol.shadow.normalBias = .6;
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 10, 24000), FI = Math.atan(1 / Math.SQRT2);  // 35,26°: isométrica verdadeira
  const v = { x: 900, y: 500, m: 6, a: 45 }, alvo = { ...v }; let vooFim = 0, vooIni = 0, deOnde = null, sujo = true;
  let cw = 1, ch = 1, ox = 0, oy = 0, r = [1, 0], up = [0, 0, 0];
  const limita = q => { q.x = Math.max(W.lim[0], Math.min(W.lim[1], q.x)); q.y = Math.max(W.lim[2], Math.min(W.lim[3], q.y)); q.m = Math.max(.16, Math.min(13, q.m)); };
  function vai(q, ms = 1500) { Object.assign(alvo, { x: q.x ?? alvo.x, y: q.y ?? alvo.y, m: q.m ?? alvo.m, a: q.a ?? alvo.a }); limita(alvo); let d = ((alvo.a - v.a + 540) % 360) - 180; alvo.a = v.a + d; deOnde = { ...v }; vooIni = performance.now(); vooFim = vooIni + (calmo ? 1 : ms); }
  function enquadra(la, lo, larg, a) { const [x, y] = W.geo(la, lo); vai({ x, y, m: larg / Math.max(280, (cel() ? cw : cw - 400)), a }); }
  function camera(t) {
    if (deOnde) { const k = Math.min(1, (t - vooIni) / (vooFim - vooIni)), e = k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2, z = Math.log(deOnde.m) + (Math.log(alvo.m) - Math.log(deOnde.m)) * e; v.x = deOnde.x + (alvo.x - deOnde.x) * e; v.y = deOnde.y + (alvo.y - deOnde.y) * e; v.a = deOnde.a + (alvo.a - deOnde.a) * e; v.m = Math.exp(z); if (k >= 1) { deOnde = null; v.a = alvo.a = ((alvo.a % 360) + 360) % 360; } sujo = true; }
    const w = innerWidth, h = innerHeight; if (w !== cw || h !== ch) { cw = w; ch = h; rd.setSize(w, h, false); sujo = true; }
    const fechado = $('painel').classList.contains('fechado'), nx = cel() || fechado ? 0 : 192, ny = cel() && !fechado && !document.body.classList.contains('roteiro') ? ch * .2 : 0; if (nx !== ox || ny !== oy) { ox = nx; oy = ny; sujo = true; }
    if (!sujo) return; const A = v.a * Math.PI / 180, s = Math.sin(A), c = Math.cos(A), sf = Math.sin(FI), cf = Math.cos(FI); r = [c, -s]; up = [-s * sf, cf, -c * sf];
    cam.position.set(v.x + s * cf * 9000, sf * 9000, -v.y + c * cf * 9000); cam.lookAt(v.x, 0, -v.y); cam.left = (-cw / 2 - ox) * v.m; cam.right = (cw / 2 - ox) * v.m; cam.top = (ch / 2 - oy) * v.m; cam.bottom = (-ch / 2 - oy) * v.m; cam.updateProjectionMatrix(); W.uLarg.value = v.m;
    if (!leve) { const R = Math.min(5200, Math.hypot(cw, ch * 1.75) * v.m * .56 + 60), sc = W.sol.shadow.camera, q = R / 2048 * 4; const tx = Math.round(v.x / q) * q, tz = Math.round(-v.y / q) * q; W.sol.target.position.set(tx, 0, tz); const az = A - 1.32; W.sol.position.set(tx + Math.sin(az) * 4300, 4500, tz + Math.cos(az) * 4300); sc.left = sc.bottom = -R; sc.right = sc.top = R; sc.near = 100; sc.far = 14000; sc.updateProjectionMatrix(); rd.shadowMap.needsUpdate = true; }
    sujo = false; reposiciona = true; }
  const naTela = (x, n, y) => { const a = x - v.x, b = -(n - v.y); return [cw / 2 + ox + (a * r[0] + b * r[1]) / v.m, ch / 2 - oy - (a * up[0] + y * up[1] + b * up[2]) / v.m]; };
  const noChao = (px, py) => { const a = (px - cw / 2 - ox) * v.m, b = (ch / 2 - oy - py) * v.m / Math.sin(FI), A = v.a * Math.PI / 180, s = Math.sin(A), c = Math.cos(A); return [v.x + a * c - b * s, v.y + a * s + b * c]; };
  // ---------- gestos ----------
  const dedos = new Map(); let mov = 0, pinca = 0;
  tela.addEventListener('pointerdown', e => { tela.setPointerCapture(e.pointerId); dedos.set(e.pointerId, [e.clientX, e.clientY]); mov = 0; deOnde = null; pinca = 0; tela.classList.add('arrasta'); });
  tela.addEventListener('pointermove', e => { const p = dedos.get(e.pointerId); if (!p) return; const q = [e.clientX, e.clientY];
    if (dedos.size === 1) { mov += Math.hypot(q[0] - p[0], q[1] - p[1]); const a = noChao(...p), b = noChao(...q); v.x += a[0] - b[0]; v.y += a[1] - b[1]; }
    dedos.set(e.pointerId, q);
    if (dedos.size === 2) { mov = 99; const [a, b] = [...dedos.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinca) zoom(pinca / d, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); pinca = d; }
    limita(v); Object.assign(alvo, v); sujo = true; });
  const solta = e => { const era = dedos.delete(e.pointerId); pinca = 0; if (!dedos.size) tela.classList.remove('arrasta'); if (era && mov < 6 && e.type === 'pointerup') toque(e.clientX, e.clientY); };
  tela.addEventListener('pointerup', solta); tela.addEventListener('pointercancel', solta);
  function zoom(f, px = cw / 2 + ox, py = ch / 2 - oy) { const a = noChao(px, py); v.m *= f; limita(v); const b = noChao(px, py); v.x += a[0] - b[0]; v.y += a[1] - b[1]; limita(v); Object.assign(alvo, v); deOnde = null; sujo = true; }
  tela.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(Math.max(-60, Math.min(60, e.deltaY * (e.deltaMode ? 20 : 1))) * .0032), e.clientX, e.clientY); }, { passive: false });
  const gira = d => vai({ a: Math.round((alvo.a + d) / 90 - .5) * 90 + 45 }, 700), perto = f => vai({ m: alvo.m * f }, 350);
  $('giraE').onclick = () => gira(-90); $('giraD').onclick = () => gira(90); $('mais').onclick = () => perto(.6); $('menos').onclick = () => perto(1.65);

  // ---------- veículos (instâncias) ----------
  function modelo(cx) { const P = [], N = [], C = []; for (const [w, h, d, x, y, z, c] of cx) { const g = new THREE.BoxGeometry(w, h, d).toNonIndexed(), p = g.attributes.position, n = g.attributes.normal, k = new THREE.Color(c); for (let i = 0; i < p.count; i++) { P.push(p.getX(i) + x, p.getY(i) + y, p.getZ(i) + z); N.push(n.getX(i), n.getY(i), n.getZ(i)); C.push(k.r, k.g, k.b); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return g; }
  const matV = new THREE.MeshLambertMaterial({ vertexColors: true });
  function frota(cx, n) { const m = new THREE.InstancedMesh(modelo(cx), matV, n); m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3); m.frustumCulled = false; m.count = 0; m.n = 0; W.cena.add(m); return m; }
  const B = 0xffffff, PT = 0x2b2f33;
  const cavalo = frota([[2.6, 2.7, 2.5, 10.7, 2, 0, B], [.2, 1, 2.2, 12.05, 2.7, 0, 0x33454f], [23, .5, 1.6, 0, .75, 0, PT], [2.4, .9, 2.4, 8.2, .6, 0, PT], [3, .9, 2.4, -2, .6, 0, PT], [3, .9, 2.4, -10, .6, 0, PT]], 4200);
  const carga = frota([[9, 2.6, 2.5, 4, 2.5, 0, B], [9, 2.6, 2.5, -6.2, 2.5, 0, B], [8.6, .3, 2.1, 4, 3.9, 0, 0xd5d2c8], [8.6, .3, 2.1, -6.2, 3.9, 0, 0xd5d2c8]], 4200);
  const caixa = frota([[12.2, 2.6, 2.5, 1.6, 2.55, 0, B]], 900);
  const carro = frota([[4.3, .8, 1.8, 0, .75, 0, B], [2.3, .7, 1.6, -.2, 1.45, 0, 0x4a5a63]], 1000);
  const vagao = frota([[15.4, 2.6, 2.9, 0, 2.9, 0, B], [13.6, .9, 2.2, 0, 1.4, 0, 0x7c756e], [15.4, .25, .7, 0, 4.3, 0, 0x57524d], [2.6, .9, 2.3, 5.6, .7, 0, PT], [2.6, .9, 2.3, -5.6, .7, 0, PT]], 420);
  const loco = frota([[19, 2.7, 2.5, -1, 2.8, 0, 0x2f7d4f], [3.4, 3.6, 2.9, 7.2, 3.2, 0, 0x2b2f33], [.3, 1, 2.3, 9, 4.1, 0, 0x9fc0cc], [20, .8, 2.9, 0, 1.2, 0, 0xe0b03a], [6, .3, 1.6, -5, 4.3, 0, 0x2b2f33]], 16);
  const cT = new THREE.Color(); const p = {};
  function poe(m, x, n, dx, dy, y, sl, sw, c) { const i = m.n++; if (i >= m.instanceMatrix.count) return; const a = m.instanceMatrix.array, k = i * 16; a[k] = dx * sl; a[k + 1] = 0; a[k + 2] = -dy * sl; a[k + 3] = 0; a[k + 4] = 0; a[k + 5] = sw; a[k + 6] = 0; a[k + 7] = 0; a[k + 8] = dy * sw; a[k + 9] = 0; a[k + 10] = dx * sw; a[k + 11] = 0; a[k + 12] = x; a[k + 13] = y; a[k + 14] = -n; a[k + 15] = 1; cT.setHex(c); m.instanceColor.array.set([cT.r, cT.g, cT.b], i * 3); }
  const FR = [cavalo, carga, caixa, carro, vagao, loco], VG = [0xa0522d, 0x8a8f91, 0x9c5a3a, 0x767c80];
  function veiculos() {
    for (const m of FR) m.n = 0; const sw = Math.max(1, Math.min(3.4, v.m * 1.05)), sl = Math.min(1.12, sw), cs = Math.max(1, Math.min(2.6, v.m * .95));
    for (const k in Sim.via) { const a = Sim.via[k], cont = k === 'tcp' || k === 'marrom'; for (const c of a.l) { a.r.em(c.s, p); const f = 2.6 + (sw - 1) * 1.1, x = p.x + p.dy * f, y = p.y - p.dx * f; poe(cavalo, x, y, p.dx, p.dy, .5, cont ? .8 : sl, sw, c.cab); poe(cont ? caixa : carga, x, y, p.dx, p.dy, .5, cont ? .8 : sl, sw, c.car); } }
    const pw = Math.min(1.25, sw); for (const g of Sim.vaga) if (g.c) { const q = g.v; poe(cavalo, q[0], q[1], q[2], q[3], .4, .92, pw, g.c.cab); poe(carga, q[0], q[1], q[2], q[3], .4, .92, pw, g.c.car); }
    if (v.m < 9) for (const c of Sim.carros) { c.e.r.em(c.s, p); const f = c.e.um ? 1.7 : 1.9 + (cs - 1) * .5; poe(carro, p.x + p.dy * f, p.y - p.dx * f, p.dx, p.dy, .5, cs, cs, c.cor); }
    const tw = Math.max(1, Math.min(2.3, v.m * .8));
    Sim.trem.forEach((t, j) => { const nl = t.tipo === 'corte' ? 1 : 2; for (let i = 0; i < nl; i++) { Sim.pontoTrem(t, t.s - 11 - i * 22, p); if (!p.fora) poe(loco, p.x, p.y, p.dx, p.dy, .7, 1, tw, B); } for (let i = 0; i < t.n; i++) { const s = t.s - nl * 22 - 9 - i * Sim.P.vagaoM; Sim.pontoTrem(t, s, p); if (!p.fora) poe(vagao, p.x, p.y, p.dx, p.dy, .7, 1.02, tw, VG[(i + j) % 4]); } });
    for (const m of FR) { m.count = Math.min(m.n, m.instanceMatrix.count); m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; } }

  // ---------- rotas coloridas ----------
  const FL = { grao: { c: 0xe2571f, k: ['chegada', 'corredor'], n: 'Grãos e farelos', d: 'BR-277, Pátio de Triagem, Av. Bento Rocha e Av. Portuária até os terminais do corredor leste', d0: 0 }, cais: { c: 0x1f6fb2, k: ['g204', 'g208', 'g212'], n: 'Cais público', d: 'Entram na faixa pelos portões em frente aos berços 204, 208 e 212', d0: 9 }, cont: { c: 0x7a3fa0, k: ['tcp', 'marrom'], n: 'Contêineres', d: 'Portão do TCP. A Linha Marrom entra pela Av. Ayrton Senna, R. Manoel Bonifácio e R. Barão do Rio Branco', d0: 0 }, volta: { c: 0x5d6b70, k: ['volta'], n: 'Saída', d: 'Caminhões vazios voltam pela Av. Bento Rocha até a BR-277', d0: -9 } };
  for (const k in FL) for (const q of FL[k].k) W.fita(k + q, W.rotas[q].p, FL[k].c, 7, q === 'tcp' ? 18 : FL[k].d0);
  for (const s of Sim.RAMAL) W.fita('f' + s, W.trens[s].p, 0xb5332a, 5); W.fita('fpatio', W.trens.patio.p, 0xb5332a, 5); W.fita('fpera', [...W.trens.entrada.p.slice(0, -4), ...W.trens.pera.p.slice(3)], 0x1d7a55, 6);
  W.fita('fila', Sim.via.direto.r.p, 0xd32615, 9); W.fita('filaCh', W.rotas.chegada.p, 0xd32615, 9); W.fita('trajeto', [...W.rotas.chegada.p, ...W.rotas.corredor.p.slice(1)], 0xe2571f, 4);
  const liga = {}; for (const k in FL) liga[k] = true;
  function rotasVisiveis() { const c = Sim.E.cena; for (const k in FL) for (const q of FL[k].k) W.fitas[k + q].visible = c === 'faixa' && liga[k]; for (const s of [...Sim.RAMAL, 'patio']) W.fitas['f' + s].visible = c === 'moegao' && !Sim.E.moegao; W.fitas.fpera.visible = c === 'moegao' && Sim.E.moegao; mostraFila(); }
  function mostraFila() { const f = Sim.fila(), on = Sim.E.cena === 'patio' && f.n > 5, t = Sim.E.triagem; W.fitas.trajeto.visible = Sim.E.cena === 'patio' && !on; W.fitas.fila.visible = on && !t; W.fitas.filaCh.visible = on && t; if (on) (t ? W.fitas.filaCh : W.fitas.fila).trecho.set(f.de, f.ate); }

  // ---------- rótulos ----------
  const LG = [
    ['Baía de Paranaguá', -25.4958, -48.5200, 0, 9, 'agua'], ['Rio Itiberê', -25.5302, -48.5128, 0, 7, 'agua'],
    ['Pátio de Triagem', -25.5377, -48.5547, 6, 13, 'forte', 'Recebe os caminhões de grãos antes de irem aos terminais. Ali a carga é classificada e o motorista espera a chamada. São mil vagas, projeção de 2.500 caminhões por dia e permanência média de dez horas.'],
    ['Moegão', -25.50643, -48.50458, 46, 13, 'forte', 'Moega ferroviária única: três linhas, três vagões por linha descarregados ao mesmo tempo. A carga cai no subsolo, sobe por elevadores e segue em correias aéreas para 11 terminais. Falta concluir a subestação, e a integração dos terminais vai até outubro de 2027.'],
    ['TCP, contêineres', -25.5024, -48.4985, 14, 10, '', 'Terminal de Contêineres de Paranaguá, no extremo leste do cais.'],
    ['Corredor de Exportação Leste', -25.5030, -48.5068, 20, 8, '', 'Berços 212 a 214. Correias levam soja, milho e farelo dos terminais aos carregadores de navios.'],
    ['Faixa Portuária', -25.5026, -48.5180, 14, 8, '', 'Área primária junto ao cais. O acesso de veículos passa por portões com balança.'],
    ['Pátio ferroviário Dom Pedro II', -25.5080, -48.5222, 6, 6, '', 'Hoje os trens são desmontados aqui, e pequenos cortes de vagões seguem para cada terminal.'],
    ['Pátio ferroviário Km 5', -25.5423, -48.5425, 6, 9, '', 'Chegada dos trens à cidade. Operado pela Rumo.'],
    ['BR-277', -25.5480, -48.5615, 2, 10, '', 'Principal acesso rodoviário ao porto.'], ['Avenida Bento Rocha', -25.5170, -48.5398, 2, 8, '', 'Via de caminhões entre a BR-277 e a Avenida Portuária.'],
    ['Santuário do Rocio', -25.50695, -48.53105, 20, 5, '', 'Santuário Nossa Senhora do Rocio, vizinho dos terminais do lado oeste.'], ['Centro Histórico', -25.5212, -48.5080, 10, 8, '', 'Casario junto ao Rio Itiberê.'],
    ['Ilha dos Valadares', -25.5290, -48.5010, 8, 9, '', 'Bairro ligado à cidade por passarela e balsa.'], ['Terminais de líquidos', -25.5118, -48.5292, 16, 6, '', 'Tanques de combustíveis, óleos vegetais e químicos entre a Bento Rocha e a Santa Rita.'],
    ['Palácio Taguaré', -25.50536, -48.51434, 12, 3, '', 'Sede administrativa da Portos do Paraná.'], ['Estação Ferroviária', -25.51674, -48.50645, 10, 3, '', 'Estação histórica no fim da linha antiga.'],
    ...W.PORTOES.map(g => [g[0], g[1], g[2], 12, 3.4, 'portao', g[0] === 'Portão do TCP' ? 'Entrada das carretas de contêiner.' : 'Um dos três portões construídos pela Appa entre 2016 e 2017, que elevaram de 6 para 12 as balanças rodoviárias de acesso ao cais. Posição aproximada pelo berço.']),
    ...W.TORRES.filter(t => t[2]).map(t => [t[2], ...t[1], 26, 2.4, 'terminal', t[2].startsWith('ALTP') ? 'Primeiro terminal ligado ao Moegão, em 11 de outubro de 2026.' : t[2] === 'Cotriguaçu' ? 'Começou a obra de ligação ao Moegão no início de 2026.' : 'Arrendamento de 2025 com obrigação contratual de se ligar ao Moegão.'])
  ];
  const caixaR = $('rotulos'); let mostraNomes = true, reposiciona = true;
  const rot = LG.map(([n, la, lo, y, mm, cl, tx]) => { const b = document.createElement('button'), [x, q] = W.geo(la, lo); b.textContent = n; b.hidden = true; b.className = cl === 'forte' || cl === 'agua' ? cl : ''; if (cl === 'agua') b.tabIndex = -1; b.onclick = () => ficha(n, tx || '', x, q); caixaR.append(b); return { b, x, y: q, z: y, mm, cl, w: 0, vis: null }; });
  const bPN = Sim.PN.map(q => { const b = document.createElement('button'); b.className = 'pn'; b.hidden = true; b.onclick = () => ficha(q.n, (Sim.E.moegao && q.pera ? 'Fica dentro da área da pera. No nosso desenho o trem ainda passa por aqui; supomos que o trecho deixe de ser rua aberta, por isso não entra na conta das 5.' : Sim.E.moegao && !q.fica ? 'Com o Moegão, os trens deixam de manobrar por aqui.' : q.fica ? 'Passagem em nível no caminho do trem até a pera. Continua ativa com o Moegão, só com a passagem do trem.' : 'Passagem em nível usada nas manobras até os terminais.') + ' Qual passagem fica ou sai é leitura nossa do traçado; confirme com a Portos do Paraná.', q.x, q.y); caixaR.append(b); return { q, b, st: '' }; });
  function rotulos() {
    const c = Sim.E.cena, oc = [], esq = cel() || $('painel').classList.contains('fechado') ? 0 : 392; if (c === 'moegao') for (const k of bPN) { const [X, Y] = naTela(k.q.x, k.q.y, 3); oc.push([X - 17, Y - 17, X + 17, Y + 17]); }
    for (const e of [...$('controles').children, $('legendaRoteiro'), $('ficha')]) { const r = e.getBoundingClientRect(); if (r.width) oc.push([r.left, r.top, r.right, r.bottom]); }
    for (const l of [...rot].sort((a, b) => (b.cl === 'forte') - (a.cl === 'forte'))) { let ok = mostraNomes && v.m < l.mm * (cel() ? 1.7 : 1); if (l.cl === 'portao') ok = mostraNomes && v.m < (c === 'faixa' ? 6 : 1.6); if (l.cl === 'terminal') ok = mostraNomes && v.m < (c === 'moegao' ? 2.4 : 1.4);
      if (ok) { const [X, Y] = naTela(l.x, l.y, l.z); if (X < -80 || X > cw + 80 || Y < 40 || Y > ch + 30) ok = false; else { if (!l.w) { l.b.hidden = false; l.w = l.b.offsetWidth; l.vis = true; } const R = [X - l.w / 2 - 4, Y - 46, X + l.w / 2 + 4, Y - 8]; if (R[0] < esq || R[2] > cw || oc.some(o => R[0] < o[2] && R[2] > o[0] && R[1] < o[3] && R[3] > o[1])) ok = false; else { oc.push(R); l.b.style.transform = `translate(${Math.round(X - l.w / 2)}px,${Math.round(Y - 42)}px)`; } } }
      if (ok !== l.vis) { l.b.hidden = !ok; l.vis = ok; } }
    const m = c === 'moegao'; for (const k of bPN) { const q = k.q, sumiu = Sim.E.moegao && !q.fica, st = !m ? 'x' : sumiu ? 'sumiu' : q.fechada ? 'fechada' : 'livre'; if (st !== k.st) { k.st = st; k.b.hidden = !m; k.b.className = 'pn ' + st; if (st !== 'fechada') k.b.textContent = ''; k.b.title = q.n; k.b.setAttribute('aria-label', q.n + (st === 'fechada' ? ', fechada' : st === 'sumiu' ? ', sem manobras' : ', livre')); }
      if (!m) continue; if (st === 'fechada') { const t = Math.max(1, Math.round((Sim.E.t - q.desde) / 60)) + ' min'; if (k.t !== t) k.b.textContent = k.t = t; } const [X, Y] = naTela(q.x, q.y, 3); k.b.style.transform = `translate(calc(${Math.round(X)}px - 50%),calc(${Math.round(Y)}px - 50%))`; } }

  // ---------- ficha do lugar ----------
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  function ficha(n, tx, x, y) { const [la, lo] = W.paraGeo(x, y).map(q => q.toFixed(6)); $('ficha').innerHTML = `<button class="fecha" aria-label="Fechar"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button><h2>${esc(n)}</h2>${tx ? `<p>${esc(tx)}</p>` : ''}<div class="elos"><a class="lugar" target="_blank" rel="noopener" href="https://www.google.com/maps/@?api=1&map_action=map&center=${la}%2C${lo}&zoom=18&basemap=satellite">Satélite no Google Maps</a><a class="lugar" target="_blank" rel="noopener" href="https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${la}%2C${lo}">Street View</a></div>`; $('ficha').hidden = false; $('ficha').querySelector('.fecha').onclick = () => { $('ficha').hidden = true; }; }
  function toque(px, py) { const [x, y] = noChao(px, py); if (x < W.lim[0] || x > W.lim[1] || y < W.lim[2] || y > W.lim[3]) return; let m = null, d = 1e9; for (const q of W.nomes) { const e = Math.hypot(q.x - x, q.y - y) - q.r * .6; if (e < 6 && e < d) { d = e; m = q.n; } } if (m) return ficha(m, 'Nome registrado no OpenStreetMap.', x, y);
    let n = '', b = 45; for (const w of W.vias) if (w.n) for (let i = 1; i < w.p.length; i++) { const A = w.p[i - 1], C = w.p[i], L = (C[0] - A[0]) ** 2 + (C[1] - A[1]) ** 2 || 1, t = Math.max(0, Math.min(1, ((x - A[0]) * (C[0] - A[0]) + (y - A[1]) * (C[1] - A[1])) / L)), e = Math.hypot(x - A[0] - t * (C[0] - A[0]), y - A[1] - t * (C[1] - A[1])); if (e < b) { b = e; n = w.n; } } ficha(n || 'Ponto no mapa', n ? 'Rua mais próxima do ponto tocado.' : '', x, y); }

  // ---------- cenários ----------
  const F = (u, t) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`, AEN = 'https://www.parana.pr.gov.br/aen/Noticia/';
  const IC = { cidade: 'M3 20h18M5 20V9l5-3v14M10 20V4l8 4v12M13 10h2M13 14h2', patio: 'M3 16V7h10v9M13 10h4l4 3v3h-3M3 16h2M9 16h5M7 18a2 2 0 100-4 2 2 0 000 4zM16 18a2 2 0 100-4 2 2 0 000 4z', faixa: 'M4 20V6M20 20V6M4 8h16M4 12h16M12 12v3', moegao: 'M7 4h10a2 2 0 012 2v9a2 2 0 01-2 2H7a2 2 0 01-2-2V6a2 2 0 012-2zM5 11h14M8 17l-2 4M16 17l2 4M9 14h.01M15 14h.01' };
  const CEN = { cidade: { n: 'Cidade', vista: () => cel() ? enquadra(-25.5160, -48.5185, 6200, 45) : enquadra(-25.5185, -48.5235, 7000, 45) }, patio: { n: 'Pátio de Triagem', vista: () => Sim.E.triagem ? enquadra(-25.5372, -48.5545, 1150, 45) : enquadra(-25.5235, -48.5365, 6500, 45) }, faixa: { n: 'Acessos da Faixa', vista: () => enquadra(-25.5052, -48.5135, 2900, 45) }, moegao: { n: 'Trens e Moegão', vista: () => enquadra(-25.5072, -48.5125, 2500, 45) } };
  let imp = false;
  const HTML = {
    cidade: () => `<h2>A cidade começa onde o cais termina</h2><p>Os portos do Paraná movimentaram 73,5 milhões de toneladas em 2025. Boa parte chega por ruas e trilhos que atravessam bairros.</p>
      <div class="seg" role="group"><button data-imp="0" aria-pressed="${!imp}">Cidade</button><button data-imp="1" aria-pressed="${imp}">Quem está perto</button></div>
      <div class="num"><div><b>${nf.format(W.conta.cam)}</b><span>casas e comércios a até 100 m da rota dos caminhões (laranja)</span></div><div><b>${nf.format(W.conta.tr)}</b><span>a até 100 m dos trilhos usados pelos trens (roxo)</span></div></div>
      <div class="acoes"><button class="forte" data-rot>Iniciar roteiro</button><button data-ir="-25.5212,-48.5080,900">Centro Histórico</button><button data-ir="-25.5035,-48.5045,1300">Corredor leste</button></div>
      <p class="nota">Arraste para mover, use a roda ou a pinça para aproximar e toque em qualquer ponto para abri-lo no Google Maps.</p>
      <p class="fontes">Contagem feita sobre ${nf.format(W.conta.total)} contornos de edificações do mapa; alturas e cores são ilustrativas. Tonelagem de Paranaguá e Antonina: ${F(AEN + 'Portos-do-Parana-batem-recorde-com-735-milhoes-de-toneladas-e-alcancam-maior', 'AEN')}.</p>`,
    patio: () => `<h2>${Sim.E.triagem ? 'O pátio segura a fila fora da rua' : 'Sem triagem, a fila vai para a rua'}</h2><p>${Sim.E.triagem ? 'O Carga Online marca dia e horário. O caminhão espera na vaga, tem a carga classificada e só segue quando o terminal chama.' : 'Todos chegam no mesmo pico e vão direto aos terminais. O que o porto não consegue descarregar fica parado na Bento Rocha e na BR-277.'}</p>
      <div class="seg" role="group"><button data-tri="0" aria-pressed="${!Sim.E.triagem}">Sem triagem</button><button data-tri="1" aria-pressed="${Sim.E.triagem}">Com o pátio</button></div>
      <div class="num"><div id="nFila"><b id="kFila">0</b><span>caminhões parados na via</span></div><div id="nKm"><b id="kKm">0</b><span>km de fila</span></div><div class="larga"><b id="kPat">0</b><span>caminhões no pátio, de 1.000 vagas</span></div></div>
      <label class="faixa" for="cam">Caminhões por dia <output id="camO">${nf.format(Sim.P.caminhoesDia)}</output><input type="range" id="cam" min="500" max="3000" step="1" value="${Sim.P.caminhoesDia}"><span class="marcas"><span>média de 2025: 1.391</span><span>recorde: 2.523</span></span></label>
      <div class="acoes"><button data-ir="-25.5377,-48.5547,900">Ver o pátio</button><button data-ir="-25.5235,-48.5365,6500">Ver o trajeto</button></div>
      <p class="nota">Um caminhão no desenho é um caminhão. A chegada sem triagem é uma premissa nossa: pico de 2,2 vezes a média durante 6 horas, contra 2.500 descargas por dia.</p>
      <p class="fontes">507.915 caminhões em 2025: ${F('https://www.cnnbrasil.com.br/infra/ampliacao-em-paranagua-reacende-debate-sobre-gargalo-de-acessos-rodoviarios/', 'CNN Brasil')}. Vagas, projeção e recorde: ${F(AEN + 'Porto-de-Paranagua-registra-movimento-historico-de-mais-de-25-mil-caminhoes-em-24-horas', 'AEN')}. Dez horas em média: ${F(AEN + 'Patio-de-Triagem-registra-movimento-acima-da-media', 'AEN')}.</p>`,
    faixa: () => `<h2>Quatro fluxos dividem a mesma chegada</h2><p>Todos passam pela BR-277. A separação acontece no pátio, na Avenida Portuária e nos portões com balança.</p><div class="fluxos">${Object.entries(FL).map(([k, f]) => `<button data-fl="${k}" aria-pressed="${liga[k]}"><i style="--c:#${f.c.toString(16).padStart(6, '0')}"></i><span><b>${f.n}</b><small>${f.d}</small></span></button>`).join('')}</div>
      <div class="num"><div><b>12</b><span>balanças rodoviárias nos portões do cais, contra 6 antes das obras</span></div><div><b>1.000</b><span>veículos por dia no cais público, dado de 2016</span></div></div>
      <div class="acoes"><button data-ir="-25.5036,-48.5142,520">Portão 208</button><button data-ir="-25.5032,-48.5096,520">Portão 212</button><button data-ir="-25.5042,-48.5040,620">Portão do TCP</button></div>
      <p class="nota">Rotas calculadas sobre as ruas e os sentidos do OpenStreetMap. Os portões estão na posição aproximada dos berços. Confira com a regra de circulação vigente.</p>
      <p class="fontes">Portões, balanças e veículos: ${F('https://www.portosenavios.com.br/noticias/portos-e-logistica/porto-de-paranagua-ativa-novo-portao-de-acesso', 'Portos e Navios')}. Linha Marrom: ${F('https://mundologistica.com.br/noticias/caminhoes-agora-tem-nova-rota-para-acesso-ao-terminal-de-conteineres-de-paranagua', 'MundoLogística')}.</p>`,
    moegao: () => { const m = Sim.E.moegao, b = (t, a, c, w, u = '') => `<div>${t}<div class="barra">Hoje<i style="width:${w[0]}%">${a}${u}</i></div><div class="barra">Moegão<i class="novo" style="width:${w[1]}%">${c}${u}</i></div></div>`; return `<h2>${m ? 'O trem dá a volta e sai inteiro' : 'Hoje o trem é desmontado dentro da cidade'}</h2><p>${m ? 'Três linhas em pera passam sobre uma moega única. A carga segue por correias aéreas para 11 terminais, sem manobra nas ruas.' : 'Cada corte de vagões vai a um terminal diferente. As manobras cruzam as mesmas ruas várias vezes por dia.'}</p>
      <div class="seg" role="group"><button data-moe="0" aria-pressed="${!m}">Hoje</button><button data-moe="1" aria-pressed="${m}">Com o Moegão</button></div>
      <div class="num"><div id="nPN"><b id="kPN">0</b><span id="tPN">passagens fechadas agora</span></div><div><b id="kCar">0</b><span>carros parados nelas</span></div></div>
      <div class="antes">${b('Passagens em nível interrompidas', 16, 5, [100, 31])}${b('Rua fechada por vez', 'até mais de 40', '10 a 15', [100, 37], ' min')}${b('Vagões descarregados por dia', 550, 900, [61, 100])}</div>
      <div class="acoes"><button data-ir="-25.5063,-48.5055,620">Ver a moega</button><button data-ir="-25.5072,-48.5125,2500">Ver as passagens</button></div>
      <p class="nota">Entregue simbolicamente em 22 de dezembro de 2026, com 98% de execução. Falta a subestação, e os 11 terminais devem se ligar até outubro de 2027. Os traçados da pera, das galerias e das torres e a escolha das 16 e das 5 passagens são interpretação nossa do mapa e do satélite. Três acessos dentro da pera ainda têm trem no desenho; supomos que deixem de ser rua aberta. Carros são ilustrativos.</p>
      <p class="fontes">Barras: ${F('https://www.casacivil.pr.gov.br/Noticia/Porto-de-Paranagua-realiza-primeira-conexao-do-Moegao-com-terminal-privado', 'Casa Civil do Paraná')}. Situação da obra: ${F('https://www.tribunapr.com.br/noticias/parana/moegao-entregue-simbolicamente-porto-paranagua-operacao-2027/', 'Tribuna do Paraná')}.</p>`; },
  };
  $('abas').innerHTML = Object.entries(CEN).map(([k, c]) => `<button role="tab" id="aba-${k}" data-cena="${k}"><svg viewBox="0 0 24 24"><path d="${IC[k]}"/></svg>${c.n}</button>`).join('');
  function pinta() { const c = Sim.E.cena; for (const b of $('abas').children) b.setAttribute('aria-selected', b.dataset.cena === c); const y = $('conteudo').scrollTop; $('conteudo').innerHTML = HTML[c]() + `<p class="fontes soCel">${$('credito').innerHTML}</p>`; $('conteudo').scrollTop = y; W.uni.uImp.value = c === 'cidade' && imp ? 1 : 0; W.uni.uMoeg.value = c === 'moegao' && Sim.E.moegao ? 1 : 0; rotasVisiveis(); reposiciona = true; numeros(); }
  function cena(k, voar = true) { if (!CEN[k]) k = 'cidade'; Sim.E.cena = k; $('conteudo').scrollTop = 0; pinta(); if (voar) CEN[k].vista(); try { history.replaceState(null, '', '#' + k); } catch { } }
  function triagem(b) { if (Sim.E.triagem !== b) { Sim.E.triagem = b; Sim.reinicia(); } }
  function moegao(b) { if (Sim.E.moegao !== b) { Sim.E.moegao = b; Sim.reiniciaTrens(); Sim.aquece(b ? 1 : 2); Sim.ateFechar(); } }
  $('abas').onclick = e => { const b = e.target.closest('[data-cena]'); if (b) { cena(b.dataset.cena); $('painel').classList.remove('fechado'); $('recolhe').setAttribute('aria-expanded', true); } };
  $('conteudo').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.imp) { imp = d.imp === '1'; pinta(); } if (d.tri) { triagem(d.tri === '1'); pinta(); CEN.patio.vista(); } if (d.moe) { moegao(d.moe === '1'); pinta(); } if (d.fl) { liga[d.fl] = !liga[d.fl]; pinta(); } if (d.ir) { const [a, o, w] = d.ir.split(',').map(Number); enquadra(a, o, w); } if ('rot' in d) roteiro(0); });
  $('conteudo').addEventListener('input', e => { if (e.target.id === 'cam') { Sim.P.caminhoesDia = +e.target.value; $('camO').textContent = nf.format(Sim.P.caminhoesDia); clearTimeout(tCam); tCam = setTimeout(() => { Sim.reinicia(); numeros(); }, 160); } }); let tCam;
  const poeN = (i, t) => { const e = $(i); if (e && e.textContent !== t) e.textContent = t; };
  function numeros() { const c = Sim.E.cena; if (c === 'patio') { mostraFila(); const f = Sim.fila(); poeN('kFila', nf.format(f.n)); poeN('kKm', f.km.toLocaleString('pt-BR', { maximumFractionDigits: 1 })); poeN('kPat', nf.format(Sim.noPatio)); $('nFila').className = $('nKm').className = f.n > 5 ? 'mal' : ''; }
    if (c === 'moegao') { const l = Sim.PN.filter(q => !Sim.E.moegao || q.fica), n = l.filter(q => q.fechada).length; Sim.parados(); poeN('kPN', String(n)); poeN('tPN', `de ${l.length} passagens fechadas agora`); poeN('kCar', nf.format(l.reduce((a, q) => a + (q.carros || 0), 0))); $('nPN').className = n ? 'mal' : ''; } }
  $('recolhe').onclick = () => { const f = $('painel').classList.toggle('fechado'); $('recolhe').setAttribute('aria-expanded', !f); sujo = true; };
  $('nomesBt').onclick = () => { mostraNomes = !mostraNomes; $('nomesBt').setAttribute('aria-pressed', mostraNomes); reposiciona = true; };

  // ---------- roteiro ----------
  const PASSOS = [
    ['Paranaguá cresceu em volta do porto. Tudo o que embarca no cais, ao norte, precisa atravessar a cidade.', () => { imp = false; cena('cidade', false); enquadra(-25.5185, -48.5235, 7000, 45); }],
    ['Em laranja e roxo, casas e comércios a até 100 metros da rota dos caminhões e dos trilhos.', () => { imp = true; cena('cidade', false); enquadra(-25.5150, -48.5290, 4600, 45); }],
    ['Sem triagem e com todos chegando no pico, a fila ocupa a Bento Rocha e volta para a BR-277.', () => { Sim.P.caminhoesDia = 2523; Sim.E.triagem = false; Sim.reinicia(); cena('patio', false); enquadra(-25.5235, -48.5365, 6500, 45); }],
    ['Com o Pátio de Triagem e o Carga Online, a mesma quantidade espera em vagas e sai no ritmo dos terminais.', () => { Sim.P.caminhoesDia = 2523; Sim.E.triagem = true; Sim.reinicia(); cena('patio', false); enquadra(-25.5374, -48.5547, 1150, 45); }],
    ['Na Faixa, cada fluxo tem seu acesso: grãos, cais público e contêineres se separam na Avenida Portuária.', () => { for (const k in liga) liga[k] = true; cena('faixa', false); enquadra(-25.5052, -48.5135, 2900, 45); }],
    ['Hoje os trens são desmontados na cidade. As manobras fecham ruas, às vezes por mais de 40 minutos.', () => { moegao(false); cena('moegao', false); enquadra(-25.5072, -48.5135, 2400, 45); }],
    ['Com o Moegão, o trem entra, dá a volta na pera e sai inteiro. As interrupções caem de 16 passagens para 5.', () => { moegao(true); cena('moegao', false); enquadra(-25.5072, -48.5125, 2400, 45); }],
    ['A moega única descarrega três linhas ao mesmo tempo, e as correias aéreas levam a carga a 11 terminais.', () => { moegao(true); cena('moegao', false); enquadra(-25.5063, -48.5058, 760, 45); }],
  ]; let passo = -1;
  function roteiro(i) { if (i < 0) return; if (i >= PASSOS.length) return sai(); passo = i; document.body.classList.add('roteiro'); $('legendaRoteiro').hidden = false; $('ficha').hidden = true; $('rotTxt').textContent = PASSOS[i][0]; $('rotN').textContent = `${i + 1} de ${PASSOS.length}`; $('rotAnt').disabled = !i; $('rotProx').textContent = i === PASSOS.length - 1 ? 'Concluir' : 'Avançar'; PASSOS[i][1](); }
  function sai() { passo = -1; document.body.classList.remove('roteiro'); $('legendaRoteiro').hidden = true; imp = false; Sim.P.caminhoesDia = 1391; Sim.E.triagem = true; Sim.reinicia(); cena('cidade'); }
  $('rotAnt').onclick = () => roteiro(passo - 1); $('rotProx').onclick = () => roteiro(passo + 1); $('rotFim').onclick = sai;

  // ---------- tempo e teclado ----------
  let roda = !calmo; const vels = [...document.querySelectorAll('[data-vel]')];
  const marcaVel = () => vels.forEach(b => b.setAttribute('aria-pressed', +b.dataset.vel === Sim.E.vel)); vels.forEach(b => b.onclick = () => { Sim.E.vel = +b.dataset.vel; roda = true; icone(); marcaVel(); });
  const icone = () => { $('icPausa').setAttribute('d', roda ? 'M8 5v14M16 5v14' : 'M8 5l11 7-11 7z'); $('pausa').setAttribute('aria-label', roda ? 'Pausar' : 'Continuar'); }; $('pausa').onclick = () => { roda = !roda; icone(); }; icone(); marcaVel();
  addEventListener('keydown', e => { if (e.target.matches('input') || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toLowerCase(), d = 90 * v.m;
    if (k === 'q') gira(-90); else if (k === 'e') gira(90); else if (k === '+' || k === '=') perto(.6); else if (k === '-') perto(1.65); else if (k === 'escape') { if (!$('ficha').hidden) $('ficha').hidden = true; else if (passo >= 0) sai(); }
    else if (k === ' ' && !e.target.matches('button,a')) { e.preventDefault(); $('pausa').click(); } else if (passo >= 0 && (k === 'arrowright' || k === 'pagedown')) roteiro(passo + 1); else if (passo >= 0 && (k === 'arrowleft' || k === 'pageup')) roteiro(passo - 1);
    else if (k.startsWith('arrow') && (e.target === tela || e.target === document.body)) { const [x, y] = { arrowup: [0, -1], arrowdown: [0, 1], arrowleft: [-1, 0], arrowright: [1, 0] }[k], a = noChao(cw / 2 + ox, ch / 2 - oy), b = noChao(cw / 2 + ox + x * 90, ch / 2 - oy + y * 90); vai({ x: alvo.x + b[0] - a[0], y: alvo.y + b[1] - a[1] }, 220); } });
  addEventListener('hashchange', () => { const k = location.hash.slice(1); if (CEN[k] && k !== Sim.E.cena) cena(k); });

  // ---------- laço ----------
  Sim.semeiaCarros(leve ? 450 : 900);
  let ant = performance.now(), tN = 0; const dbg = window.__porto = { v, vai, enquadra, cena, roteiro, moegao, triagem, pinta, quadros: 0, rd };
  function quadro(t) { const dt = Math.min(.05, (t - ant) / 1000); ant = t; camera(t); if (roda) { Sim.passo(dt * Sim.E.vel); W.uni.uT.value += dt; } veiculos(); if (reposiciona || Sim.E.cena === 'moegao') { rotulos(); reposiciona = false; } if (t - tN > 400) { tN = t; numeros(); } rd.render(W.cena, cam); dbg.quadros++; requestAnimationFrame(quadro); }
  const ini = location.hash.slice(1); cw = innerWidth; ch = innerHeight; rd.setSize(cw, ch, false); cena(CEN[ini] ? ini : 'cidade'); if (deOnde) { vooIni = performance.now() - 9999; vooFim = vooIni + 1; }
  requestAnimationFrame(t => { ant = t; quadro(t); $('espera').style.opacity = 0; setTimeout(() => $('espera').remove(), 600); });
  document.fonts?.ready.then(() => { for (const l of rot) l.w = 0; reposiciona = true; });
}
