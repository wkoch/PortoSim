// porto.js — arquitetura do porto: muros, portões, pátios, Silão, Moegão, Pátio de Triagem e as camadas de áreas. Chamado por mundo.js.
'use strict';
const Porto = (() => {
  const O = window.PORTO, por = (n) => O.portoes.find(p => p[0] === n)[1], area = (n, i = 0) => O.par.filter(p => p[0] === n)[i][1];
  const dentro = (p, x, y) => { let d = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) d = !d; return d; };
  const meio = p => { let A = 0, X = 0, Y = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], c = a[0] * b[1] - b[0] * a[1]; A += c; X += (a[0] + b[0]) * c; Y += (a[1] + b[1]) * c; } return [X / 3 / A, Y / 3 / A]; };
  const SILAO = [2761, 2233.5, 130, 35, .15], TAGUARE = [2126.5, 2231, 77.5, 30.5, -2.18], PEDRO = [2097, 2411, 34, 15, .02], P3 = por('Portão 3'), P4 = por('Portão 4'), P5 = por('Portão 5'), PATIO = O.patio.cont, GUARITA = [-2233.5, -1617, 40, 11, 1.33];
  // edificações do mapa que dão lugar às desenhadas aqui: [x, y, raio]
  const CEDE = [[...P3, 20], [...P4, 22], [2133, 2415, 12], [2099, 2412, 12], [...P5, 14], [SILAO[0], SILAO[1], 20], [2796, 2308, 14], [TAGUARE[0], TAGUARE[1], 12], [3037.5, 2125.5, 6], [3070, 2133, 6], [3063, 2113, 6], [2757.5, 2453.5, 6], [2721.5, 2441.5, 6]];
  const cede = (x, y) => CEDE.some(c => Math.hypot(x - c[0], y - c[1]) < c[2]) || dentro(PATIO, x, y);
  const naFaixa = (() => { const m = O.muros[0][3], p = [...m, [3122, 2700], [905, 2720]]; return (x, y) => x > 900 && x < 3125 && y > 2380 && dentro(p, x, y); })();
  const noSilo = (x, y) => dentro(area('PAR25'), x, y);

  // peças reutilizáveis; m = malha, giro t em radianos
  function pecas(K) {
    const { rgb } = K, COR = { azul: rgb(0x2a5db0), laranja: rgb(0xe08a35), branco: rgb(0xf4f3ee), concreto: rgb(0xb9b4a6), oliva: rgb(0x9b978a), vidro: rgb(0x4b6a78), cinza: rgb(0xa9b2b8), escuro: rgb(0x5d6468), amarelo: rgb(0xe5b524) };
    const P = (x, n, t) => { const c = Math.cos(t), s = Math.sin(t); return (a, b, y) => [x + a * c - b * s, y, -(n + a * s + b * c)]; };
    const cx = (m, x, n, t, a, b, w, h, y0, y1, cor, kp = 5, topo = cor, kt = 5) => m.cx(x + a * Math.cos(t) - b * Math.sin(t), n + a * Math.sin(t) + b * Math.cos(t), w, h, t, y0, y1, cor, kp, topo, kt);
    // cobertura de concreto com testeira em arcos, marca da arquitetura da antiga Appa (sede, prédio Dom Pedro II e portões)
    function arcos(m, x, n, L, H, t, y, alt, N) { const q = P(x, n, t), a = L / 2, b = H / 2, c = COR.oliva, S = 6; m.q(q(-a, -b, y + alt), q(a, -b, y + alt), q(a, b, y + alt), q(-a, b, y + alt), rgb(0xaaa699), 5);
      for (const [s, l, half, n2] of [[0, L, b, N], [1, H, a, Math.max(1, Math.round(N * H / L))]]) for (const v of [-1, 1]) for (let i = 0; i < n2 * S; i++) { const f = j => -l / 2 + l * j / (n2 * S), g = j => y + Math.sin((j % S) / S * Math.PI) * alt * .62, u0 = f(i), u1 = f(i + 1), z0 = g(i), z1 = i % S === S - 1 ? y : g(i + 1), k = (u, z) => s ? q(half * v, u * v, z) : q(u * -v, half * v, z); m.q(k(u0, z0), k(u1, z1), k(u1, y + alt), k(u0, y + alt), c, 5); }
      m.q(q(-a, b, y + alt * .3), q(a, b, y + alt * .3), q(a, -b, y + alt * .3), q(-a, -b, y + alt * .3), rgb(0xa06a45), 5); }
    // prédio com cobertura em arcos: [x, n, comprimento, largura, giro]
    function sede(m, [x, n, L, H, t], alt = 7.4) { cx(m, x, n, t, 0, 0, L * .93, H * .72, 0, alt, COR.branco, 10); const nc = Math.round(L / 9); for (let i = 0; i <= nc; i++) for (const v of [-1, 1]) cx(m, x, n, t, -L * .47 + L * .94 * i / nc, v * H * .43, 1.1, 1.3, 0, alt + .8, COR.oliva); arcos(m, x, n, L, H, t, alt, 2.9, nc); }
    // portão com balanças: 4 pistas, cabine central, caixa-d'água
    function portao(m, x, n, t, alto) { arcos(m, x, n, 34, 13, t, 5.6, 3, 5); for (const a of [-15.5, -7.8, 0, 7.8, 15.5]) for (const b of [-5, 5]) cx(m, x, n, t, a, b, 1.1, 1.1, 0, 6.2, COR.oliva); cx(m, x, n, t, 0, 0, 4.6, 6, 0, 4.4, COR.branco, 10); for (const a of [-11.6, -4.6, 4.6, 11.6]) { cx(m, x, n, t, a, 0, 3.6, 19, .3, .5, rgb(0x5e666b)); cx(m, x, n, t, a, a < 0 ? -7.6 : 7.6, 5.4, .35, 1.4, 1.8, rgb(0xe2412f)); }
      m.cil(x - 25 * Math.cos(t), n - 25 * Math.sin(t) + 3, 2.6, 0, 12, COR.branco, rgb(0xdedbd4), 5, 12, .8); if (alto) cx(m, x, n, t, 19.5, 2, 2.2, 3.4, 0, 21, COR.oliva); }
    // torre de transferência com escada em zigue-zague amarela
    function torre(m, x, n, t, alto, lado = 12, base = 13) { for (const a of [-1, 1]) for (const b of [-1, 1]) cx(m, x, n, t, a * lado * .4, b * lado * .4, 1.5, 1.5, 0, base, COR.concreto); cx(m, x, n, t, 0, 0, lado, lado, base, alto, COR.cinza, 2, rgb(0x8f989e)); cx(m, x, n, t, 0, -lado / 2 - .1, 1.1, .5, base, alto, COR.branco);
      const q = P(x, n, t), e = lado / 2 + 1.1; let y = 0, s = 1; while (y < alto - 4) { const y1 = Math.min(alto - 3, y + 4.2), a = s * lado * .3; m.q(q(e, -a, y), q(e, a, y1), q(e, a, y1 + 1.1), q(e, -a, y + 1.1), COR.amarelo, 5); m.q(q(e, a, y1), q(e, -a, y), q(e, -a, y + 1.1), q(e, a, y1 + 1.1), COR.amarelo, 5); cx(m, x, n, t, e, a, 2.2, 2.6, y1 - .3, y1, COR.amarelo); y = y1; s = -s; } }
    function poste(m, x, n, h = 26) { m.cx(x, n, .8, .8, 0, 0, h, rgb(0x77808a), 5); m.cil(x, n, 2.6, h - .7, h, rgb(0xe9e7de), rgb(0xf7f3dd), 5, 8); }
    function duasAguas(m, x, n, L, H, t, z, dz, telha, parede, kp) { const q = P(x, n, t), a = L / 2, b = H / 2, e = .7; cx(m, x, n, t, 0, 0, L, H, 0, z, parede, kp); m.q(q(-a - e, -b - e, z), q(a + e, -b - e, z), q(a + e, 0, z + dz), q(-a - e, 0, z + dz), telha, 4); m.q(q(a + e, b + e, z), q(-a - e, b + e, z), q(-a - e, 0, z + dz), q(a + e, 0, z + dz), telha, 4); m.t(q(a, -b, z), q(a, b, z), q(a, 0, z + dz), parede, 5); m.t(q(-a, b, z), q(-a, -b, z), q(-a, 0, z + dz), parede, 5); }
    return { COR, P, cx, arcos, sede, portao, torre, poste, duasAguas };
  }

  // ---------- muros ----------
  // corta cada lance onde passa trilho, rua ou portão; devolve lances contínuos
  function lances(K) {
    const segs = []; for (const t of K.D.trilhos) { const p = K.pares(t[1]); for (let i = 1; i < p.length; i++) segs.push([p[i - 1], p[i], 3.4]); } for (const v of K.vias) if (v.c !== 5 && v.c !== 7) for (let i = 1; i < v.p.length; i++) segs.push([v.p[i - 1], v.p[i], v.c < 4 ? 6.4 : 4.6]);
    for (const k of ['g204', 'g208', 'g212']) { const p = K.rotas[k].p; for (let i = Math.max(1, p.length - 6); i < p.length; i++) segs.push([p[i - 1], p[i], 5]); }
    const G = O.portoes.map(([n, p]) => [p, /^Portão/.test(n) ? 18.5 : 9]), saida = [], pilares = [];
    for (const [nome, tipo, fechado, pts] of O.muros) { const p = fechado ? [...pts, pts[0]] : tipo === 'faixa' ? pts.slice(4) : pts, novos = []; /* na faixa, os 4 primeiros pontos do PDZ caem na água da linha de costa do OpenStreetMap */  let atual = [];
      const fecha = () => { if (atual.length > 1) novos.push(atual); atual = []; };
      for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); if (L < .5) continue; const cortes = [];
        for (const [c, d, r] of segs) { const ex = d[0] - c[0], ey = d[1] - c[1], z = dx * ey - dy * ex; if (Math.abs(z) < .3 * L * Math.hypot(ex, ey)) continue; const u = ((c[0] - a[0]) * ey - (c[1] - a[1]) * ex) / z, w = ((c[0] - a[0]) * dy - (c[1] - a[1]) * dx) / z; if (u < 0 || u > 1 || w < 0 || w > 1) continue; const f = r / Math.max(.45, Math.abs(z) / L / Math.hypot(ex, ey)) / L; cortes.push([u - f, u + f]); }
        for (const [g, r] of G) { const u = Math.max(0, Math.min(1, ((g[0] - a[0]) * dx + (g[1] - a[1]) * dy) / L / L)), d = Math.hypot(a[0] + dx * u - g[0], a[1] + dy * u - g[1]); if (d < (r > 10 ? 14 : 17)) cortes.push([u - r / L, u + r / L]); }
        cortes.sort((q, w) => q[0] - w[0]); let u = 0; if (!atual.length) atual = [a]; for (const [q, w] of cortes) { if (w <= u) continue; if (q > u) { const e = [a[0] + dx * q, a[1] + dy * q]; if (!atual.length) atual = [[a[0] + dx * u, a[1] + dy * u]]; atual.push(e); pilares.push([e, tipo]); fecha(); } else atual = []; u = Math.min(1, w); if (u < 1) pilares.push([[a[0] + dx * u, a[1] + dy * u], tipo]); }
        if (u < 1) { if (!atual.length) atual = [[a[0] + dx * u, a[1] + dy * u]]; atual.push(b); } else fecha(); }
      fecha(); for (const l of novos) saida.push({ nome, tipo, p: l }); }
    return { lances: saida, pilares };
  }
  function muro(m, p, h, e, cor, faixa, topo, k = 5) { // parede com espessura e coroamento
    for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < .3) continue; const ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, q = (s, v, y) => [a[0] + ux * s - uy * v, y, -(a[1] + uy * s + ux * v)], z = faixa ? h * .74 : h;
      for (const v of [-1, 1]) { const A = v < 0 ? -.4 : L + .4, B = v < 0 ? L + .4 : -.4; m.q(q(A, v * e, 0), q(B, v * e, 0), q(B, v * e, z), q(A, v * e, z), cor, k); if (faixa) m.q(q(A, v * e, z), q(B, v * e, z), q(B, v * e, h), q(A, v * e, h), faixa, 5); }
      m.q(q(-.4, -e * 1.5, h), q(L + .4, -e * 1.5, h), q(L + .4, e * 1.5, h), q(-.4, e * 1.5, h), topo, 5); } }
  const alambrado = (m, p, h, cor) => { for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < .5) continue; m.q([a[0], 0, -a[1]], [b[0], 0, -b[1]], [b[0], h, -b[1]], [a[0], h, -a[1]], cor, 15); m.q([b[0], 0, -b[1]], [a[0], 0, -a[1]], [a[0], h, -a[1]], [b[0], h, -b[1]], cor, 15); } };

  function monta(K) {
    const { Malha, rgb, hash, poeMalha, matDuplo, galeria, cena, moegao, trens } = K, F = pecas(K), { COR, cx } = F, m = new Malha(90000), chao = new Malha(6000), arv = [], nomeP = {};
    // ---------- pisos dos pátios ----------
    const piso = (n, y, cor, i = 0) => chao.poli([area(n, i)], y, rgb(cor)); piso('PAR11', .2, 0xb3b1ad); piso('PAR07', .2, 0x9ea09d); piso('PAR12', .2, 0xa9a69f); piso('PAR10', .2, 0x9a9b98); piso('PAR01', .2, 0xb9b5ad); piso('PAR14', .2, 0x8fb868, 2); piso('PAR13', .2, 0x5b9270); piso('PAR80', .16, 0xa9bd8a); piso('PAR50', .16, 0xb9b8a4); piso('PAR45', .16, 0xb5ae9f);

    // ---------- muros da área alfandegada ----------
    const { lances: L, pilares } = lances(K); const EST = { faixa: [4.4, .55, COR.azul, null, rgb(0xdfe5ee)], tcp: [4.2, .55, rgb(0x3f74b4), null, rgb(0xe6e9ec)], term: [4, .5, rgb(0xd7d1c3), COR.azul, rgb(0xf0ede4)] };
    for (const l of L) { const [h, e, c, f, t] = EST[l.tipo]; muro(m, l.p, h, e, c, f, t); } for (const [[x, y], tp] of pilares) m.cx(x, y, 1.7, 1.7, 0, 0, EST[tp][0] + .9, COR.branco, 5, COR.laranja);

    // ---------- portões da faixa ----------
    const tw = (() => { const p = O.muros[0][3]; return ([x, y]) => { let d = 1e9, t = 0; for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 40) continue; const u = Math.max(0, Math.min(1, ((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / l / l)), q = Math.hypot(a[0] + u * (b[0] - a[0]) - x, a[1] + u * (b[1] - a[1]) - y); if (q < d) { d = q; t = Math.atan2(b[1] - a[1], b[0] - a[0]); } } return t; }; })();
    F.portao(m, ...P3, tw(P3)); F.portao(m, ...P4, tw(P4), true); F.portao(m, ...P5, tw(P5));
    { const g = por('TCP'), t = -1.44; cx(m, ...g, t, 0, 2, 40, 16, 6, 8.2, COR.branco, 5, rgb(0x3f74b4)); for (const a of [-18, -9, 0, 9, 18]) { cx(m, ...g, t, a, 2, 1.4, 6, 0, 6, COR.concreto); } cx(m, ...g, t, 40, 26, 30, 17, 0, 15, COR.branco, 10, rgb(0xd5d8d8)); cx(m, ...g, t, 27, 26, 5, 18, 0, 17, rgb(0x3f74b4)); }
    // sede (Palácio Taguaré) e prédio Dom Pedro II, onde se faz o credenciamento
    F.sede(m, TAGUARE, 8.2); F.sede(m, PEDRO, 7.4); m.cx(PEDRO[0], PEDRO[1] - 11, 22, 6, PEDRO[4], 3.4, 3.8, COR.branco);

    // ---------- Silão: células amarelas e torre azul ----------
    { const [x, n, W, H, t] = SILAO, am = rgb(0xdf9f38), am2 = rgb(0xc98a2c), az = rgb(0x3d63a4); const c = Math.cos(t), s = Math.sin(t), q = (a, b) => [x + a * c - b * s, n + a * s + b * c]; cx(m, x, n, t, -20, 0, 88, H - 5, 0, 34, am2, 5);
      for (let i = 0; i < 11; i++) for (const v of [-1, 1]) m.cil(...q(-60 + i * 8, v * (H / 2 - 4.4)), 4.3, 0, 34, am, am, 14, 10); cx(m, x, n, t, -20, 0, 92, H + 1, 34, 36, rgb(0x8f8a80)); cx(m, x, n, t, -20, 0, 90, H - 9, 36, 44, az, 14, rgb(0xa89f8d), 4); cx(m, x, n, t, 45, 0, 40, H + 8, 0, 56, az, 14, rgb(0x9b9283)); cx(m, x, n, t, 38, 6, 12, 10, 56, 61, rgb(0x8f8a80)); }
    // Silos de concreto e metálicos do PAR25 já vêm do mapa; aqui, a galeria sobre eles
    galeria(m, [[2857, 2372], [2935, 2384]], 24, 4, 0xa79c8a); galeria(m, [[3071, 2350], [3112, 2351]], 42, 4.4, 0xa79c8a);

    // ---------- correias existentes ----------
    O.correias.forEach((p, i) => { const y = [22, 17, 19, 21, 18, 17, 20, 21, 19, 19][i]; if (i < 1) { for (const v of [-13, 0, 13]) galeria(m, p.map(([a, b]) => [a + v, b]), y + (v ? 0 : 2), 5, 0xb0a698); } else if (i === 1) { for (const v of [-7, 5]) galeria(m, p.map(([a, b]) => [a, b + v]), y, 5, 0x9a7258); } else galeria(m, p, y, 4.6, 0xb6aa9c); });
    // carregadores de navios do corredor leste, no tom de ferrugem que têm nas fotos
    { const r = new K.Rota(O.correias[1]), o = {}; for (let i = 0; i < 6; i++) { r.em(40 + i * (r.L - 80) / 5, o); const t = Math.atan2(o.dy, o.dx), x = o.x, n = o.y, c1 = rgb(0xb5652f), c2 = rgb(0x8d4d27); for (const a of [-6, 6]) for (const b of [-1, 11]) cx(m, x, n, t, a, b, 1.6, 1.6, 0, 20, c2); cx(m, x, n, t, 0, 5, 15, 15, 20, 24, c1); cx(m, x, n, t, 0, 5, 8, 8, 24, 38, c2, 2, c1); cx(m, x, n, t, 0, 30, 3.6, 46, 25, 28.5, c1); cx(m, x, n, t, 0, 52, 2.6, 2.6, 13, 25, rgb(0xb9b5aa)); cx(m, x, n, t, 0, -9, 3, 18, 27, 29, c1); } }
    // guindastes móveis e carga geral na faixa
    for (const [x, d, c] of [[1060, 0, 0xe0a92e], [1370, .5, 0x2f6fa8], [1620, -.4, 0xe0a92e], [1850, .3, 0xe0a92e], [2020, 0, 0x2f6fa8], [2330, .4, 0xe0a92e]]) { const n = K.nCais(x) - 26, k = rgb(c), a = 1.2 + d; m.cx(x, n, 11, 11, .1, .6, 4, rgb(0x55595c)); m.cx(x, n, 5, 5, a, 4, 22, k); m.cx(x - 4 * Math.cos(a), n - 4 * Math.sin(a), 9, 6, a, 9, 14, k); const q = F.P(x, n, a); for (const v of [-1.1, 1.1]) { m.q(q(2, v, 18), q(44, v * .4, 46), q(44, v * .4, 47.6), q(2, v, 21), k, 5); m.q(q(44, v * .4, 46), q(2, v, 18), q(2, v, 21), q(44, v * .4, 47.6), k, 5); } }
    for (let i = 0; i < 46; i++) { const x = [1480, 1850, 2110, 2200][i % 4] + (hash(i + 3) - .5) * 90, n = K.nCais(x) - 44 - hash(i + 9) * 34, g = i % 3; if (g === 0) m.cx(x, n, 12.2, 2.5, .05, 0, 2.6 * (1 + i % 2), K.cont(hash(i)), 11, K.cont(hash(i))); else m.cx(x, n, 6 + 5 * hash(i + 1), 5, .05, 0, 2 + 2 * hash(i + 2), rgb([0xe9e4d6, 0xc9b28a, 0xa9b0b2][i % 3])); }
    for (const x of [1010, 1250, 1500, 1740, 1960, 2180, 2420, 2640, 2860, 3060]) F.poste(m, x, K.nCais(x) - 62, 28);

    // ---------- TCP: pilhas em três blocos, pórticos de pátio, armazém ferroviário ----------
    { const [A, B, , D] = area('PAR11'), ux = [(B[0] - A[0]), (B[1] - A[1])], uy = [(D[0] - A[0]), (D[1] - A[1])], Lu = Math.hypot(...ux), Lv = Math.hypot(...uy), t = Math.atan2(ux[1], ux[0]), c = Math.cos(t), s = Math.sin(t), em = (u, v) => [A[0] + ux[0] * u + uy[0] * v, A[1] + ux[1] * u + uy[1] * v]; let k = 0;
      for (const [u0, u1, v0, v1] of [[.075, .375, .03, .56], [.4, .69, .03, .62], [.71, .975, .03, .95]]) for (let v = v0 + 10 / Lv, f = 0; v < v1; v += 25 / Lv, f++) { for (let u = u0 + 7 / Lu; u < u1; u += 12.9 / Lu) for (let q = 0; q < 6; q++) { const [x, n] = em(u, v), h = Math.floor(hash(++k) * 5.6); if (!h || (v1 > .7 && v > .82 && q > 2)) continue; const K1 = K.cont(hash(k + .3)); K.lote(x, n).cx(x + (q * 2.6 - 6.5) * s, n - (q * 2.6 - 6.5) * c, 12.2, 2.45, t, .2, .2 + h * 2.6, K1, 11, K1); }
        if (f % 2 === 0) { const [x, n] = em(u0 + (u1 - u0) * hash(f + u0 * 9), v), z = rgb(0x2f5fb0), y = COR.amarelo; for (const a of [-5, 5]) for (const b of [-11, 11]) cx(m, x, n, t, a, b, 1.3, 1.3, 0, 19, b < 0 ? y : z); for (const a of [-5, 5]) cx(m, x, n, t, a, 0, 1.6, 26, 19, 21, z); cx(m, x, n, t, 0, 4, 9, 4, 20, 22.4, COR.branco); } }
      for (let u = .08; u < .69; u += 13 / Lu) for (let q = 0; q < 2; q++) { const [x, n] = em(u, .945); if (hash(u * 99 + q) > .2) cx(m, x, n, t, 0, q * 2.7, 12.2, 2.45, .2, 2.8 + (hash(u * 77) > .5 ? 2.6 : 0), K.cont(hash(u * 55 + q)), 11, K.cont(hash(u * 55 + q))); }
      for (let i = 0; i < 9; i++) for (const v of [.3, .66, .985]) { const [x, n] = em(.05 + i * .115, v); F.poste(m, x, n, 30); } }

    // ---------- pátios de veículos ----------
    { const C = [0xf2f2ef, 0xd9dbdb, 0x33383d, 0xa92f28, 0x8b9196, 0x2f5f94, 0xf2f2ef, 0x5f666c].map(rgb), carros = (p, u0, u1, v0, v1, cheio) => { const [A, B, , D] = p, dx = B[0] - A[0], dy = B[1] - A[1], ex = D[0] - A[0], ey = D[1] - A[1], Lu = Math.hypot(dx, dy), Lv = Math.hypot(ex, ey), t = Math.atan2(ey, ex); for (let v = v0, i = 0; v < v1; v += (i++ % 2 ? 11 : 5.4) / Lv) for (let u = u0; u < u1; u += 2.75 / Lu) { const x = A[0] + dx * u + ex * v, n = A[1] + dy * u + ey * v; if (hash(x * 1.7 + n) > cheio) continue; const k = C[Math.floor(hash(x + n * 3.1) * 8)]; m.cx(x, n, 4.4, 1.85, t, .3, 1.15, k); m.cx(x, n, 2.3, 1.65, t, 1.15, 1.75, rgb(0x46545c), 5, k); } };
      carros(p4('PAR07'), .82, .985, .05, .93, .9); carros(p4('PAR07'), .06, .3, .55, .93, .7); const q = area('PAR12'); carros([q[0], q[1], q[2], [q[0][0] + q[2][0] - q[1][0], q[0][1] + q[2][1] - q[1][1]]], .42, .96, .1, .9, .92); const g = area('PAR10'); carros([[g[2][0] - 118, g[2][1] - 16], [g[2][0] - 8, g[2][1] - 2], g[4], [g[2][0] - 100, g[2][1] - 170]], .1, .95, .08, .9, .85);
      function p4(n) { return area(n); } for (const n of ['PAR07', 'PAR12', 'PAR10']) { const p = area(n), z = meio(p); for (const w of p) if (hash(w[0]) > .25) F.poste(m, w[0] * .82 + z[0] * .18, w[1] * .82 + z[1] * .18, 26); } }

    patio(K, F, m, chao, arv);
    moega(K, F, matDuplo);
    // cerca da pera ferroviária, entre os trilhos e a rua
    { const r = trens.pera, o = {}, s0 = r.perto(2700, 2040).s, s1 = r.perto(3140, 2230).s, a = Math.min(s0, s1), b = Math.max(s0, s1), p = []; for (let s = a; s <= b; s += 14) { r.em(s, o); const e = o.x - o.dy * 16, f = o.y + o.dx * 16, g = o.x + o.dy * 16, h = o.y - o.dx * 16, fora = Math.hypot(e - 2950, f - 2170) > Math.hypot(g - 2950, h - 2170) ? [e, f] : [g, h]; if (Math.hypot(fora[0] - K.centro[0], fora[1] - K.centro[1]) < 82) { alambrado(m, p, 3, COR.branco); p.length = 0; } else p.push(fora); } alambrado(m, p, 3, COR.branco); }
    poeMalha(chao, { mat: matDuplo }); poeMalha(m, { sombra: true, mat: matDuplo });
    return { muros: L, arv, camadas: camadas(K, L) };
  }

  // ---------- Pátio de Triagem ----------
  function patio(K, F, m, chao, arv) {
    const { rgb, hash } = K, { COR, cx } = F, T = O.patio, pt = T.pontos, azul = rgb(0x3a3f8c), telha = rgb(0x8d8478); chao.poli([T.cont], .17, rgb(0x94be6b));
    // piso de concreto das vagas: do primeiro ao último canteiro, com folga
    const a0 = T.cant[0], az = T.cant.at(-1), hull = [...T.cant.map(c => c[0]), ...T.cant.map(c => c[1]).reverse()], c0 = meio(hull); chao.poli([hull.map(([x, y]) => { const d = Math.hypot(x - c0[0], y - c0[1]), k = (d + 24) / d; return [c0[0] + (x - c0[0]) * k, c0[1] + (y - c0[1]) * k]; })], .21, rgb(0xb1ada5));
    T.cant.forEach(([a, b], i) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), larg = i === 5 ? 9 : 4.6; chao.fita([a, b], larg + 1, .3, rgb(0xd9d4c8), 5, 1); chao.fita([a, b], larg, .36, rgb(0x7fb257), 5); for (let s = 8; s < L - 6; s += 13 + hash(i * 31 + s) * 9) if (hash(i * 7 + s) > .18) arv.push([a[0] + (b[0] - a[0]) * s / L, a[1] + (b[1] - a[1]) * s / L, 3]); for (const s of [.2, .8]) if (i % 2 === 0) F.poste(m, a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s, 30); });
    // muro azul em volta, aberto na entrada e na saída
    const p = [...T.cont, T.cont[0]], e = GUARITA; for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(L / 6); let l = []; for (let j = 0; j <= n; j++) { const q = [a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n]; if (Math.hypot(q[0] - e[0], q[1] - e[1]) < 46) { if (l.length > 1) muro(m, [l[0], l.at(-1)], 3.6, .5, rgb(0x2f62b5), null, rgb(0xdfe5ee)); l = []; } else l.push(q); } if (l.length > 1) muro(m, [l[0], l.at(-1)], 3.6, .5, rgb(0x2f62b5), null, rgb(0xdfe5ee)); }
    // prédio da entrada: bloco branco suspenso sobre as pistas, faixa de vidro em forma de lente, cabeceiras de pastilha azul
    { const [x, n, L, H, t] = GUARITA; cx(chao, x, n, t, 0, 0, L + 14, 62, .2, .24, rgb(0xb1ada5)); cx(m, x, n, t, 0, 0, L + 10, H, 6.4, 12.4, COR.branco, 5, rgb(0xd9d8d2)); for (const v of [-1, 1]) { const q = F.P(x, n, t), N = 14, b = v * (H / 2 + .12); for (let i = 0; i < N; i++) { const u = j => -1 + 2 * j / N, h = j => (1 - u(j) ** 2) * 1.5, X = j => u(j) * L * .44 * -v; m.q(q(X(i), b, 9.5 - h(i)), q(X(i + 1), b, 9.5 - h(i + 1)), q(X(i + 1), b, 9.5 + h(i + 1)), q(X(i), b, 9.5 + h(i)), COR.vidro, 5); } }
      for (const v of [-1, 1]) cx(m, x, n, t, v * (L / 2 + 6), 0, 4.4, H + 2.4, 0, 14.6, azul, 5); cx(m, x, n, t, L / 2 + 8.4, H / 2, .5, .5, 0, 14, rgb(0xc8362c)); for (let i = 0; i < 6; i++) { const a = -L / 2 + 1 + i * (L - 2) / 5; for (const b of [-3.6, 3.6]) m.cil(x + a * Math.cos(t) - b * Math.sin(t), n + a * Math.sin(t) + b * Math.cos(t), .7, 0, 6.4, COR.branco, COR.branco, 5, 8); if (i < 5) cx(m, x, n, t, a + 3.8, 0, 1.9, 6.5, 0, 2.9, azul, 5, COR.branco); }
      m.cil(x + (L / 2 + 17) * Math.cos(t), n + (L / 2 + 17) * Math.sin(t), 3.2, 0, 14, COR.branco, rgb(0xdedbd4), 5, 12, 1); }
    // apoio: administração em pastilha azul e telha de fibrocimento, sala dos motoristas, galpão de classificação, caixa-d'água
    { const d = T.cant[6][1], g = T.cant[11][1], t = Math.atan2(d[1] - g[1], d[0] - g[0]), ao = (a, b) => [pt.sede[0] + a * Math.cos(t) - b * Math.sin(t), pt.sede[1] + a * Math.sin(t) + b * Math.cos(t)], [x, n] = ao(0, 10); F.duasAguas(m, x, n, 48, 11, t, 3.6, 2.4, telha, azul, 1); F.duasAguas(m, ...ao(46, 11), 20, 10, t, 3.4, 2, telha, rgb(0x4b8fd0), 1); F.duasAguas(m, ...ao(78, 14), 24, 12, t, 3.6, 2.2, telha, rgb(0x4b8fd0), 1);
      const y = [pt.praca[0] - 40, pt.praca[1] - 6]; F.duasAguas(m, y[0], y[1], 44, 18, -.32, 8, 3.2, rgb(0x6d7478), COR.branco, 2); alambrado(m, [[x - 40, n - 2], [x - 20 + 6, n - 12 + 6], [x + 30, n + 8]], 2.6, COR.branco); m.cil(...pt.caixa, 6, 0, 9, COR.branco, rgb(0xdedbd4), 6, 16, 1); m.cil(...pt.praca, 9, .2, .7, rgb(0xe8e2d3), rgb(0x7fb257), 5, 18); m.cil(...pt.rotula, 11, .2, .7, rgb(0xe8e2d3), rgb(0x7fb257), 5, 18); for (const q of ['q1', 'q2', 'q3']) m.cx(...pt[q], 7, 7, .6, 0, 3.2, COR.branco, 1, rgb(0xb9573a)); for (let i = 0; i < 16; i++) arv.push([pt.caixa[0] - 60 + i * 15 + hash(i) * 6, pt.caixa[1] - 52 + i * 9.4 + hash(i + 4) * 8, 3]); }
  }

  // ---------- Moegão: traçado da figura 40 do PDZ, volumes das fotos da entrega ----------
  const GAL = [['T22', 'T01', 'T02', 'T03', 'T04', 'T05', 'T06', 'E01'], ['T06', 'T15'], ['T06', 'T16', 'T17'], ['E01', 'T07', 'T08', 'T09'], ['T09', 'T10', 'T11', 'T12', 'T13', 'T14', 'T20', 'T21'], ['T09', 'T19']];
  const RAMO = { T22: [2374, 2392, 'Cargill (PAR15)'], T02: [2744, 2436, 'BTG Pactual (PAR14)'], T03: [2948, 2474, 'Amaggi e LDC (PAR25)'], T15: [3062, 2346, ''], T17: [2838, 2250, ''], T10: [2392, 2098, 'Cotriguaçu'], T08: [2850, 2084, 'Coamo (PAR40 e 41)'], T09: [2640, 1962, 'Rocha'], T19: [2746, 1892, ''], T20: [1978, 1936, 'AGTL'], T21: [1790, 1962, ''] };
  function moega(K, F, mat) {
    const { rgb, Malha, galeria, trens } = K, { COR, cx } = F, g = new Malha(30000), M = O.moe, [x, n] = K.centro, t = K.tMoega, q = F.P(x, n, t), esc = rgb(0x565c5f), Y = { E01: 40 }, y = k => Y[k] ?? 25, W = 78, H = 32;
    // galpão da descarga: revestimento grafite com frisos brancos, laje escura com guarda-corpo amarelo, trens atravessando
    cx(g, x, n, t, 0, 0, W, H, 0, 13, esc, 13, rgb(0x4c4a46)); for (const v of [-1, 1]) { cx(g, x, n, t, 0, v * (H / 2 - .3), W, .35, 13, 14.3, COR.amarelo); cx(g, x, n, t, v * (W / 2 - .3), 0, .35, H, 13, 14.3, COR.amarelo); for (const l of [-8.6, 0, 8.6]) cx(g, x, n, t, v * (W / 2 + .1), l, .4, 5.6, .4, 7.6, rgb(0x25292b)); }
    for (let i = 0; i < 6; i++) { const [a, , b] = q(6 + i * 3.6, 7, 0); g.cil(a, -b, 1.1, 13, 20, rgb(0x8b9296), rgb(0x6d7478), 5, 8); }
    // pátio de concreto das entradas de via
    for (const v of [-1, 1]) cx(g, x, n, t, v * (W / 2 + 20), 0, 40, H, .16, .2, rgb(0xd5d3cd));
    const [ex, en] = M.E01; F.torre(g, ex, en, t, 31, 4, 1); cx(g, ex, en, t, 0, 0, 21, 15, 0, 47, esc, 13, rgb(0x57534d)); cx(g, ex, en, t, 0, -11, 14, 8, 14, 22, rgb(0xc77a3a), 14, rgb(0x9aa0a3));
    // prédio de comando e subestação
    const cd = [(M.T06[0] + ex) / 2 + 12, (M.T06[1] + en) / 2 - 2], tc = Math.atan2(M.T06[1] - en, M.T06[0] - ex); g.cx(...cd, 30, 11, tc, 0, 7.4, COR.branco, 10, rgb(0xe9e8e2)); const [sx, sn] = [M.T06[0] - 34, M.T06[1] - 44]; F.duasAguas(g, sx, sn, 38, 14, tc, 5.4, 2.4, rgb(0x9aa3a8), COR.branco, 2);
    for (const l of GAL) for (let i = 1; i < l.length; i++) galeria(g, [M[l[i - 1]], M[l[i]]], [y(l[i - 1]), y(l[i])], 6.6, 0xa9b1b5, 9);
    for (const k in M) if (k !== 'moega' && k !== 'E01') { const v = GAL.find(l => l.includes(k)), i = v.indexOf(k), a = M[v[Math.max(0, i - 1)]], b = M[v[Math.min(v.length - 1, i + 1)]]; F.torre(g, ...M[k], Math.atan2(b[1] - a[1], b[0] - a[0]), 36, 11.5); }
    for (const k in RAMO) galeria(g, [M[k], RAMO[k]], [24, 17], 4.4, 0xa9b1b5, 9);
    // balanças ferroviárias
    for (const [a, b] of [[2300, 2196], [3030, 2318]]) { const r = trens.pera, o = {}; r.em(r.perto(a, b).s, o); g.cx(o.x, o.y, 58, 15, Math.atan2(o.dy, o.dx), .3, .6, rgb(0x57b6bd)); }
    K.poeMalha(g, { em: K.moegao, sombra: true, mat });
  }

  // ---------- camadas: poligonal, arrendamentos e linha dos muros ----------
  function camadas(K, L) {
    const { cena, uLarg } = K, [X0, X1, Y0, Y1] = K.lim, lisa = (listas, cor, larg, min, y, op, frente) => { const P = [], N = [], I = []; let z = 0; for (const pts of listas) for (let i = 0; i < pts.length; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; for (const s of [-1, 1]) { P.push(pts[i][0], y, -pts[i][1]); N.push(nx * s, 0, -ny * s); } if (i) I.push(z - 2, z, z + 1, z - 2, z + 1, z - 1); z += 2; }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('n', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false, depthTest: !frente, uniforms: { c: { value: new THREE.Color(cor) }, op: { value: op }, w: uLarg, L: { value: larg }, mi: { value: min } }, vertexShader: 'attribute vec3 n;uniform float w,L,mi;void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position+n*max(L*.5*w,mi),1.);}', fragmentShader: 'uniform vec3 c;uniform float op;void main(){gl_FragColor=vec4(c,op);}' })); m.frustumCulled = false; m.renderOrder = frente ? 8 : 4; m.visible = false; cena.add(m); return m; };
    const denso = p => { const o = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); o.push(a); if (l > 12) o.push([a[0] + (b[0] - a[0]) * 3 / l, a[1] + (b[1] - a[1]) * 3 / l], [b[0] - (b[0] - a[0]) * 3 / l, b[1] - (b[1] - a[1]) * 3 / l]); } return o; };
    // recorte da poligonal na borda da maquete (ela segue pela baía)
    const corta = p => [[0, X0, 1], [0, X1, -1], [1, Y0, 1], [1, Y1, -1]].reduce((r, [e, v, s]) => { const o = []; for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length], da = (a[e] - v) * s, db = (b[e] - v) * s; if (da >= 0) o.push(a); if (da * db < 0) { const t = da / (da - db); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } return o; }, p);
    const chapa = (p, y, cor, op, ordem) => { const g = new THREE.ShapeGeometry(new THREE.Shape(p.map(q => new THREE.Vector2(q[0], q[1])))); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: op, depthTest: false, depthWrite: false, side: THREE.DoubleSide })); m.position.y = y; m.renderOrder = ordem; m.visible = false; m.frustumCulled = false; cena.add(m); return m; };
    const pol = new Set(), bord = (a, b) => [[0, X0], [0, X1], [1, Y0], [1, Y1]].some(([e, v]) => Math.abs(a[e] - v) < 1 && Math.abs(b[e] - v) < 1), linhas = [];
    for (const [, r] of O.pol) { const p = r.map(q => [...q]); const f = p[0], u = p.at(-1); if (f[0] === u[0] && f[1] === u[1]) p.pop(); const c = corta(p); if (c.length < 3) continue; pol.add(chapa(c, 1, 0xd32615, .13, 5)); let l = []; for (let i = 0; i <= c.length; i++) { const a = c[i % c.length], b = c[(i + 1) % c.length]; l.push(a); if (bord(a, b)) { if (l.length > 1) linhas.push(l); l = []; } } if (l.length > 1) linhas.push(l); }
    pol.add(lisa(linhas.map(denso), 0xc4170c, 5, 2, 2, .95, true));
    const A = window.AREAS, arr = O.par.map(([id, p]) => { const i = A.lista[id], cor = A.perfis[i.f][1], prev = i.t === 'd'; return { id, i, p, c: meio(p), a: chapa(p, 1.5, cor, prev ? .3 : .55, 6), l: lisa([denso([...p, p[0], p[1]])], prev ? cor : 0xffffff, prev ? 3 : 2.2, .8, 3, .95, true), op: prev ? .3 : .55 }; });
    return { pol: [...pol], arr, muros: [lisa(L.map(l => denso(l.p)), 0x173f86, 2.6, .6, 4.6, .95, false)], murosFortes: [lisa(L.map(l => denso(l.p)), 0x1b4fc0, 5, 1.4, 5, 1, true)], dentro };
  }
  return { cede, naFaixa, noSilo, monta, GAL, RAMO, dados: O, dentro };
})();
