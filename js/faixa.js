// faixa.js — armazéns, silos, pátios e correias da faixa portuária e da retaguarda, forma por forma. Usado por porto.js, mundo.js e ferramentas/ruas.mjs.
// Posição e largura vêm dos contornos do OpenStreetMap; o tipo de cobertura, as cores e o que já foi demolido foram conferidos a olho em imagem aérea e nas ruas (dez/2026).
'use strict';
const Faixa = (() => {
  // tipos: abo = abóbada de graneleiro, agua = duas águas (N repete lado a lado), cob = cobertura aberta sobre pilares, plano = laje, obra = estrutura em construção
  // [tipo, x, n, comprimento, largura, giro em graus, altura total, cor, opções]
  const E = 0x6f665d, M = 0x877b70, C = 0xa59380, G = 0x9a978f, V = 0x83887b, B = 0xcbc6bb;
  const G0 = [
    // ---------- dentro da faixa ----------
    ['agua', 1232.5, 2525, 129, 95, -4.7, 15, 0x988c80, { par: 'klabin', z: 11.5, faixas: 11.2, lant: [-.2, .24] }],
    ['agua', 1367.5, 2511.5, 134, 90, -4, 15, 0x988c80, { par: 'klabin', z: 11.5, faixas: 11.2, lant: [-.34, -.02] }],
    ['plano', 1451, 2497, 31, 14, -3, 7, 0x9c8f80, { par: 0xd8d0c2 }],
    ['agua', 1760, 2454.5, 111, 62, -5, 11, 0xd2c8b6, { par: 'azul', z: 7.4, ponta: 0xd9a48e, faixas: 0, linhas: 6 }],
    ['agua', 2003, 2431.5, 101, 62, -5, 10.4, 0x84857b, { par: 'azul', z: 7, N: 4, remendo: 1 }],
    ['plano', 2071, 2451, 15, 14, -5, 5, 0xa9977f, { par: 0xcfc5b3 }],
    ['agua', 2212.5, 2428.5, 94, 40, 9, 11, 0x85877a, { par: 'azul', z: 7, remendo: .7 }],
    ['agua', 2771.5, 2574, 320, 37, 9, 12, 0xbfa88f, { par: 'azul', z: 8.4, linhas: 3 }],
    ['agua', 2780, 2516, 321, 41, 9, 11.5, 0x978878, { par: 'azul', z: 7.6, remendo: .35 }],
    ['plano', 2382, 2470, 20, 15, 9, 4.6, 0xa99a86, { par: 0xd6cdbd }],
    ['agua', 2527, 2466, 35, 7, 9, 4.6, 0xefece3, { par: 0xe6e2d8, z: 3.6 }],
    ['agua', 2481, 2462, 14, 14, 9, 6, 0xa57a68, { par: 0xc9b7a6, z: 4.4 }],
    ['agua', 3165, 2638, 50, 13, 9, 7, 0x8a7a6e, { par: 0xb3a798, z: 5.4 }],
    ['agua', 3166, 2553, 29, 22, 9, 8, 0x9a8a7a, { par: 0xc4baa9, z: 6, N: 2 }],
    ['agua', 3176, 2527, 40, 24, 9, 8, 0xd4cabb, { par: 0xd8d2c6, z: 6, N: 2 }],
    ['agua', 3190, 2423, 38, 40, 9, 9, 0xd6cbb9, { par: 0xdcd6ca, z: 6.6, N: 4 }],
    ['agua', 3355, 2277, 157, 67, 9, 14, 0xd6cbb9, { par: 0xdcd6ca, z: 9.5, linhas: 4 }],
    // ---------- PAR09, PAR08 e retaguarda oeste ----------
    ['agua', 1044.5, 2372.5, 108, 48, 85, 18, E, { z: 6, lant: [0] }],
    ['abo', 1149, 2364, 118, 48, 39, 23, C],
    ['abo', 1188, 2291, 96, 50, 40, 22, E],
    ['abo', 1208, 2145.5, 176, 50, -50, 23, E],
    ['abo', 1188, 2070.5, 273, 53, -50, 25, C],
    ['abo', 1342, 2392, 122, 42, 3, 21, E, { redonda: 1 }],
    ['agua', 1381, 2204, 52, 28, -85, 11, 0x5f5953, { z: 7 }],
    ['agua', 1272.5, 2185.5, 48, 19, -85, 10, E, { z: 7 }],
    ['agua', 1522.5, 2038, 84, 39, -36, 14, 0x625b54, { z: 6 }],
    ['abo', 1576, 2097.5, 166, 62, -44, 26, C],
    ['agua', 1663, 2122, 124, 78, -42, 11.5, E, { z: 7.4, N: 3 }],
    ['agua', 1604.5, 2320.5, 96, 18, 46, 6, 0x59605a, { z: 4.4 }],
    ['agua', 1691.5, 2246, 195, 55, -36, 12.4, 0x777069, { z: 7, N: 2, par: 0xb9b5ac }],
    ['agua', 1802.8, 2129.2, 85, 54, 54, 12.6, 0x6f6a62, { z: 7.4, N: 2, par: 0xb5afa4 }],
    ['agua', 1850.2, 2094.8, 85, 54, 54, 12.6, G, { z: 7.4, N: 2, par: 0xb5afa4 }],
    ['agua', 1550, 1971, 110, 78, 57, 11, 0x8a867f, { z: 7.2, N: 4 }],
    ['abo', 1709.5, 1880, 120, 100, 55, 24, E, { N: 2 }],
    ['agua', 1783, 1868, 186, 25, 56, 12, 0x66615b, { z: 8 }],
    ['plano', 1819, 1852, 180, 38, 56, 12, 0xa3a598, { par: 0xc3beb0, caixas: 1 }],
    ['obra', 1866, 1814, 150, 38, 56, 12, 0xcfc8ba],
    ['agua', 1902, 1787, 186, 24, 56, 10.5, 0xc9cbbd, { z: 8, par: 0xd9d6cb }],
    ['agua', 2098, 1936, 55, 38, 54, 12, 0x74695f, { z: 7.4 }],
    ['agua', 2001, 1977.5, 91, 43, 56, 13, 0x7b6f64, { z: 8, N: 2 }],
    // ---------- PAR15, PAR14 e PAR25 ----------
    ['agua', 2341.5, 2364.5, 121, 37, 9, 18, M, { z: 6.4, ponta: 0xa39a8e }],
    ['abo', 2495.5, 2387.5, 127, 32, 9, 17, C, { redonda: 1 }],
    ['agua', 2343, 2301, 131, 38, 9, 17, 0x7d7268, { z: 6.4, ponta: 0xa39a8e }],
    ['agua', 2482.5, 2322.5, 128, 40, 9, 17, M, { z: 6.4, ponta: 0xa39a8e }],
    ['abo', 2707, 2392.5, 168, 51, 9, 23, C],
    ['abo', 2913.5, 2438.5, 137, 52, 9, 24, M],
    ['abo', 3064, 2462.5, 124, 49, 9, 22, 0xb39d86],
    ['plano', 2935.5, 2327.5, 73, 31, 9, 8, 0x98938b, { par: 0xaaa296 }],
    ['agua', 2573, 2256.5, 69, 25, 6, 12, 0x9b8a7a, { z: 8, N: 2 }],
    ['cob', 2706, 2263, 146, 14, 9, 9.5, 0xa39180],
    ['cob', 2744, 2336, 150, 13, 9, 9.5, 0x9a8878],
    ['cob', 2746, 2317, 150, 13, 9, 9, 0xa8967f],
    ['cob', 2742, 2293, 140, 14, 9, 9.5, 0x958475],
    ['agua', 2875, 2315, 51, 25, 9, 11, 0x8f8072, { z: 8 }],
    ['agua', 2753.5, 2129, 140, 37, 9, 12.5, 0x68645f, { z: 7 }],
    ['abo', 2910.5, 2152, 140, 37, 9, 16, E],
    ['abo', 2927.5, 2080.5, 145, 44, 9, 20, C],
    ['agua', 2917, 1982, 58, 22, -28, 9, 0xb7b3aa, { z: 6, N: 2, par: 0xd6d2c8 }],
    // ---------- Cotriguaçu, Rocha e Coamo ----------
    ['abo', 2305, 2100.5, 103, 58, 54, 25, C], ['abo', 2359.5, 2064.5, 110, 43, 54, 22, C], ['abo', 2399, 2036, 109, 40, 54, 22, C],
    ['abo', 2234.5, 1993.5, 109, 50, 54, 24, M, { ponta: 0xc9c5bb }], ['abo', 2284, 1956, 105, 40, 54, 20, M, { ponta: 0xc9c5bb }], ['abo', 2323.5, 1928, 104, 40, 54, 20, M, { ponta: 0xc9c5bb }],
    ['agua', 2407, 1969, 48, 40, -36, 13, 0x7f766c, { z: 8 }],
    ['abo', 2545.5, 1959.5, 120, 49, -36, 24, M], ['abo', 2508, 1908, 122, 48, -36, 24, C], ['abo', 2470.5, 1857, 122, 45, -36, 23, M], ['abo', 2441, 1814, 122, 48, -36, 24, M, { ponta: 0xe3e0d8 }],
    ['agua', 2567.5, 2010, 38, 24, -36, 12, 0x80756a, { z: 8 }],
    ['abo', 2775, 1815, 169, 48, -36, 24, M],
    ['agua', 2682, 1830, 36, 24, 18, 13, 0x857a6f, { z: 9 }]
  ].map(g => { const o = g[8] || {}, t = g[5] * Math.PI / 180; return { tipo: g[0], x: g[1], n: g[2], L: g[3], W: g[4], t, c: Math.cos(t), s: Math.sin(t), H: g[6], cor: g[7], o }; });
  // silos de concreto junto à Av. Bento Rocha, um deles ainda em obra em dez/2026: [x, n, raio, altura, com telhado]
  const SILOS = [[1423, 2349, 24.5, 34, 1], [1472, 2322, 18.5, 33, 0], [1435, 2290, 24.5, 34, 1]];
  // contornos do mapa que já não existem (galpões demolidos, pátio) ou que viraram correia, torre ou vagão: [x, n, raio]
  const FORA = [[1884.5, 2442, 9], [2316.5, 2446, 9], [2460, 2469.5, 9], [2306.5, 2524.5, 5], [2205, 2455, 6], [1057.5, 2515.5, 9], [1102.5, 2520.5, 9], [1174, 2591, 5], [933, 2610, 7], [975, 2551.5, 9], [986, 2496, 9], [989, 2453, 9], [1020, 2475, 9], [1034, 2448, 5], [1215, 2467, 9], [1251, 2447, 5], [1248, 2414, 9],
    [1438, 2324, 34], [1486, 2316, 24], [1396, 2306, 8], [2546, 2357.5, 8], [2787, 2297, 12], [2826, 2440, 6], [1654, 2110, 9], [1815, 1834, 9], [1870, 1799.5, 9], [2111, 2496.5, 4], [1139, 2359, 9], [2473, 1816, 9], [2506, 1905.5, 9]];
  const local = (g, x, y) => [(x - g.x) * g.c + (y - g.n) * g.s, (y - g.n) * g.c - (x - g.x) * g.s];
  const sobre = (x, y, f = 0) => G0.some(g => { const [a, b] = local(g, x, y); return Math.abs(a) < g.L / 2 + f && Math.abs(b) < g.W / 2 + f; }) || SILOS.some(s => Math.hypot(x - s[0], y - s[1]) < s[2] + f);
  const cede = (x, y) => FORA.some(c => Math.hypot(x - c[0], y - c[1]) < c[2]) || sobre(x, y, .5);
  const zona = (x, y) => x > 880 && x < 3330 && y > 1690 && y < 2420 && !(x > 3130 && y > 2150); // terminais atrás do cais: telhado coberto de pó de grão e de adubo
  const poeira = (x, y) => zona(x, y) && (Math.hypot(x - 1950, y - 1995) < 75 || x < 1035 && y > 2170); // tanques de concreto que também guardam grão
  // ponto da cumeeira mais perto de (x, y), para as correias que chegam por cima
  const cumeeira = (x, y) => { let m = 1e9, r = null; for (const g of G0) { if (g.tipo !== 'abo' && g.tipo !== 'agua') continue; const N = g.o.N || 1, w = g.W / N, [a, b] = local(g, x, y), i = Math.max(0, Math.min(N - 1, Math.floor((b + g.W / 2) / w))), A = Math.max(3 - g.L / 2, Math.min(g.L / 2 - 3, a)), Q = -g.W / 2 + w * (i + .5), X = g.x + A * g.c - Q * g.s, Y = g.n + A * g.s + Q * g.c, d = Math.hypot(X - x, Y - y); if (d < m) { m = d; r = [X, Y, g.H + (g.tipo === 'abo' ? 1.6 : 0), d]; } } return r; };

  function monta(K, F, m) {
    const { rgb, hash, galeria } = K, { COR, P, cx } = F, h2 = (a, b) => hash(a * 1.31 + b * 2.17 + .7);
    const mix = (a, b, k) => { const f = s => Math.round((a >> s & 255) * (1 - k) + (b >> s & 255) * k); return f(16) << 16 | f(8) << 8 | f(0); };
    const AZUL = rgb(0x2b55a0), ZINCO = 0xb4afa5, CONC = 0xa8a297, VAO = rgb(0x2c3338);
    // ---------- paredes: retas, com base; 'azul' = armazém da faixa com cobogós no alto, 'klabin' = meia parede azul e chapa clara ----------
    function paredes(g, z, par) { const q = P(g.x, g.n, g.t), a = g.L / 2, b = g.W / 2, f = (y0, y1, c, k, e = 0) => { const A = a + e, D = b + e; m.q(q(-A, -D, y0), q(A, -D, y0), q(A, -D, y1), q(-A, -D, y1), c, k); m.q(q(A, -D, y0), q(A, D, y0), q(A, D, y1), q(A, -D, y1), c, k); m.q(q(A, D, y0), q(-A, D, y0), q(-A, D, y1), q(A, D, y1), c, k); m.q(q(-A, D, y0), q(-A, -D, y0), q(-A, -D, y1), q(-A, D, y1), c, k); };
      if (par === 'klabin') { f(0, 5, AZUL, 5, .1); f(5, z, rgb(0xd6d6d2), 2); return; }
      if (par === 'azul') { f(0, z, AZUL, 5); const n = Math.round(g.L / 11); for (let i = 0; i < n; i++) for (const v of [-1, 1]) { const u = -a + g.L * (i + .5) / n; cx(m, g.x, g.n, g.t, u, v * (b + .04), g.L / n - 2.2, .12, z - 2.1, z - .7, rgb(0x3f4a55)); cx(m, g.x, g.n, g.t, u + g.L / n / 2, v * (b + .1), .5, .3, 0, z, rgb(0x24498c)); if (i % 4 === 1) cx(m, g.x, g.n, g.t, u, v * (b + .06), 4.4, .16, 0, 4.6, rgb(0x77828c), 2); } return; }
      f(0, z, rgb(par), 2); f(0, Math.min(2.2, z * .3), rgb(mix(par, 0x8f8a80, .7)), 5, .06); }
    const portao = (g, l, u, w, h, c = VAO) => cx(m, g.x, g.n, g.t, l * (g.L / 2 + .08), u, .2, w, 0, h, c);
    // ---------- duas águas ----------
    function agua(g, aberta) { const { o } = g, N = o.N || 1, w = g.W / N, z = aberta ? g.H - 1.8 : o.z || g.H * .62, q = P(g.x, g.n, g.t), a = g.L / 2, e = .6, par = o.par ?? 0xbdb5a8, ponta = rgb(o.ponta || (par === 'azul' ? 0x3c64a8 : par === 'klabin' ? 0xd6d6d2 : par)), id = g.x + g.n; aberta ? pilares(g, z) : paredes(g, z, par);
      for (let i = 0; i < N; i++) { const b0 = -g.W / 2 + w * i, bm = b0 + w / 2, b1 = b0 + w, c1 = rgb(g.cor), c2 = rgb(mix(g.cor, 0xffffff, .05)), f0 = i ? 0 : e, f1 = i < N - 1 ? 0 : e; m.q(q(-a - e, b0 - f0, z), q(a + e, b0 - f0, z), q(a + e, bm, g.H), q(-a - e, bm, g.H), c1, 4); m.q(q(a + e, b1 + f1, z), q(-a - e, b1 + f1, z), q(-a - e, bm, g.H), q(a + e, bm, g.H), c2, 4);
        if (!aberta) for (const v of [-1, 1]) { const A = v * a; m.t(...(v > 0 ? [q(A, b0, z), q(A, b1, z)] : [q(A, b1, z), q(A, b0, z)]), q(A, bm, g.H), ponta, 2); if (par !== 'klabin') portao(g, v, bm, Math.min(6, w * .3), Math.min(5.5, z * .8), rgb(0x565b5e)); }
        const pano = (u0, u1, s0, s1, lado, c) => { const p = (u, s) => { const b = lado < 0 ? b0 + (bm - b0) * s : b1 + (bm - b1) * s; return q(u, b, z + (g.H - z) * s + .07); }; lado < 0 ? m.q(p(u0, s0), p(u1, s0), p(u1, s1), p(u0, s1), c, 5) : m.q(p(u1, s0), p(u0, s0), p(u0, s1), p(u1, s1), c, 5); };
        if (o.faixas) for (let u = -a + o.faixas; u < a - 2; u += o.faixas) for (const l of [-1, 1]) pano(u - .22, u + .22, 0, .99, l, rgb(0xd9d5cc));
        if (o.linhas) for (let j = 1; j < o.linhas; j++) for (const l of [-1, 1]) pano(-a, a, j / o.linhas - .008, j / o.linhas + .008, l, rgb(mix(g.cor, 0x6f665d, .35)));
        const nr = Math.round(g.L * w / 260 * (o.remendo ?? .3)); for (let j = 0; j < nr; j++) { const u = -a + 3 + h2(id + j, i) * (g.L - 8), s = Math.floor(h2(j, id + i) * 5) / 5, c = h2(id, j * 3 + i); pano(u, u + 1.2 + c * 3.4, s, s + .19, j % 2 ? 1 : -1, rgb(c > .45 ? mix(g.cor, 0xe6e0d2, .55) : mix(g.cor, 0x3a3a34, .35))); } // telhas trocadas
        cx(m, g.x, g.n, g.t, 0, bm, g.L + 1, .9, g.H - .12, g.H + .14, rgb(mix(g.cor, 0x4b463f, .25))); }
      for (const u of o.lant || []) cx(m, g.x, g.n, g.t, u * g.L, 0, 17, 2.6, g.H - .4, g.H + 1.5, rgb(0xb9ab9a), 5, rgb(0xcfc3b2)); }
    function pilares(g, z) { const n = Math.max(2, Math.round(g.L / 10)); for (let i = 0; i <= n; i++) for (const v of [-1, 1]) cx(m, g.x, g.n, g.t, -g.L / 2 + .5 + (g.L - 1) * i / n, v * (g.W / 2 - .5), .6, .6, 0, z, rgb(0x8f877c)); }
    // ---------- abóbada: base baixa de concreto e arco que clareia na cumeeira, onde assenta a poeira ----------
    function abobada(g) { const { o } = g, N = o.N || 1, w = g.W / N, q = P(g.x, g.n, g.t), a = g.L / 2, z0 = Math.min(5, g.H * .2), S = 12, ponta = o.ponta || ZINCO; paredes(g, z0, CONC);
      for (let i = 0; i < N; i++) { const bm = -g.W / 2 + w * (i + .5), arco = j => { const k = j / S * Math.PI, v = -Math.cos(k); return [bm + v * (w / 2 + (N > 1 ? 0 : .5)), z0 + (g.H - z0) * (o.redonda ? Math.sin(k) ** .85 : 1 - Math.abs(v) ** 1.9), Math.abs(v)]; };
        for (let j = 0; j < S; j++) { const [p, y, v] = arco(j), [p1, y1, v1] = arco(j + 1), k = (v + v1) / 2, c = rgb(mix(mix(g.cor, 0xcdb698, .38), mix(g.cor, 0x3d3833, .3), Math.min(1, k * 1.15))); m.q(q(-a - .6, p, y), q(a + .6, p, y), q(a + .6, p1, y1), q(-a - .6, p1, y1), c, 4);
          for (const [A, x0, h0, x1, h1] of [[a, p, y, p1, y1], [-a, p1, y1, p, y]]) m.q(q(A, x0, z0), q(A, x1, z0), q(A, x1, h1), q(A, x0, h0), rgb(ponta), 2); }
        for (const v of [-1, 1]) { for (const u of [-.3, -.1, .1, .3]) { const h = z0 + (g.H - z0) * (o.redonda ? Math.sqrt(1 - 4 * u * u) : 1 - Math.abs(2 * u) ** 1.9) - .5; cx(m, g.x, g.n, g.t, v * (a + .12), bm + u * w, .3, .5, 0, h, rgb(mix(ponta, 0x5f5a52, .45))); } portao(g, v, bm, 5, 5.2, rgb(0x4b5154)); }
        cx(m, g.x, g.n, g.t, 0, bm, g.L * .985, 2.3, g.H - .5, g.H + 1.6, rgb(0xb8a48d), 5, rgb(0xcbb79f)); for (let u = -a + 12; u < a - 6; u += 24) cx(m, g.x, g.n, g.t, u, bm + 1.6, 1.4, 1, g.H - .6, g.H + .9, rgb(0x7a7066)); } }
    function plano(g) { const p = g.o.par || 0xc9c2b5; cx(m, g.x, g.n, g.t, 0, 0, g.L, g.W, 0, g.H, rgb(p), 10, rgb(g.cor), 5); for (const v of [-1, 1]) { cx(m, g.x, g.n, g.t, 0, v * (g.W / 2 - .2), g.L, .4, g.H, g.H + .7, rgb(p)); cx(m, g.x, g.n, g.t, v * (g.L / 2 - .2), 0, .4, g.W, g.H, g.H + .7, rgb(p)); } if (g.o.caixas) for (const [u, v, l, d] of [[-.12, -.1, 34, 6], [.2, .1, 10, 8], [.36, -.2, 7, 6]]) cx(m, g.x, g.n, g.t, u * g.L, v * g.W, l, d, g.H, g.H + 3, rgb(0xb7b3a6)); }
    // galpão em obra: pilares, vigas e terças, sem telha
    function obra(g) { const n = Math.round(g.L / 10), k = 4, c = rgb(g.cor), d = rgb(0xb09a80); cx(m, g.x, g.n, g.t, 0, 0, g.L, g.W, 0, .25, rgb(0xb08f6f)); for (let i = 0; i <= n; i++) { const u = -g.L / 2 + g.L * i / n; for (let j = 0; j < k; j++) cx(m, g.x, g.n, g.t, u, -g.W / 2 + g.W * j / (k - 1), .7, .7, 0, g.H, c); if (i % 5 !== 2) cx(m, g.x, g.n, g.t, u, 0, .5, g.W, g.H - 1, g.H, c); } for (let j = 0; j < 10; j++) cx(m, g.x, g.n, g.t, j % 3 === 1 ? -g.L * .16 : 0, -g.W / 2 + g.W * j / 9, g.L * (j % 3 === 1 ? .66 : 1), .35, g.H, g.H + .4, d); }
    for (const g of G0) ({ abo: abobada, agua, cob: g => agua(g, 1), plano, obra })[g.tipo](g);

    // ---------- silos de concreto, torre laranja dos elevadores e correia de chapa clara ----------
    for (const [x, n, r, h, teto] of SILOS) { const S = 24; m.cil(x, n, r, 0, h, rgb(0xb3aa9d), rgb(teto ? 0xa0583d : 0x4a4640), 5, 28, teto ? r * .3 : 0); for (const y of [.34, .67, .985]) m.cil(x, n, r + .25, h * y - .4, h * y + .4, rgb(0x9b9286), rgb(teto || y < .9 ? 0x9b9286 : 0x4a4640), 5, 28); const a = r * .3; for (let i = 0; i < S; i++) { const t = i / S * 6.2832, d = .035, f = (R, k, y) => [x + R * Math.cos(t + k), y, -(n + R * Math.sin(t + k))]; if (teto) m.q(f(r, -d, h + .55), f(r, d, h + .55), f(2, d * 4, h + a * .92 + .4), f(2, -d * 4, h + a * .92 + .4), rgb(i % 2 ? 0xc87a55 : 0x7d3f2b), 5); } if (teto) m.cil(x, n, 3, h + a - .8, h + a + 2, rgb(0x7d3f2b), rgb(0xc87a55), 5, 12); }
    function trelica(x, n, l, h, cor, y0 = 0) { const c = rgb(cor), t = .4, q = P(x, n, t), e = l / 2; for (const a of [-e, e]) for (const b of [-e, e]) cx(m, x, n, t, a, b, .7, .7, y0, h, c); const N = Math.round((h - y0) / 5); for (let i = 0; i <= N; i++) { const y = y0 + (h - y0) * i / N, y1 = y0 + (h - y0) * (i + 1) / N; for (const v of [-e, e]) { cx(m, x, n, t, 0, v, l, .4, y - .4, y, c); cx(m, x, n, t, v, 0, .4, l, y - .4, y, c); } if (i < N) for (const [A, B] of [[[-e, -e], [e, -e]], [[e, -e], [e, e]], [[e, e], [-e, e]], [[-e, e], [-e, -e]]]) { const [p, r] = i % 2 ? [A, B] : [B, A], z = .3, f = (o, y) => q(o[0], o[1], y); m.q(f(p, y - z), f(r, y1 - z), f(r, y1 + z), f(p, y + z), c, 5); m.q(f(r, y1 - z), f(p, y - z), f(p, y + z), f(r, y1 + z), c, 5); } } cx(m, x, n, t, 0, 0, l + 2, l + 2, h, h + .5, c); cx(m, x, n, t, 0, 0, l * .6, l * .6, h, h + 4, rgb(0xb9b2a6), 2); }
    trelica(1449, 2318.5, 7, 54, 0xd2512c); galeria(m, [[1449, 2318.5], [1423, 2349]], [48, 45], 3.4, 0xd2512c); galeria(m, [[1449, 2318.5], [1435, 2290]], [48, 45], 3.4, 0xd2512c); galeria(m, [[1449, 2318.5], [1472, 2322]], [47, 38], 3.4, 0xd2512c);
    { const c = cumeeira(1392, 2394); galeria(m, [[1449, 2318.5], [1412, 2384], [c[0], c[1]]], [30, 26, c[2]], 4, 0xc3c7c8); F.casa(m, 1412, 2384, .5, 8, 8, 18, 32, rgb(0xc3c7c8)); }
    // elevadores e tombadores amarelos da Cargill
    for (const [x, n, d] of [[2540, 2362, 0], [2549, 2358, 1], [2557, 2364, 0]]) galeria(m, [[x, n + 20], [x + 5, n - 26]], d ? [4, 19] : [17, 5], 3, 0xd9ab35); trelica(2422, 2378, 5, 33, 0x9a6b42); { const c = cumeeira(2440, 2380), d = cumeeira(2395, 2369); galeria(m, [[2422, 2378], [c[0], c[1]]], [27, c[2]], 3, 0x9a6b42); galeria(m, [[2422, 2378], [d[0], d[1]]], [29, d[2]], 3, 0x9a6b42); }

    // ---------- correias do lado oeste: píer de fertilizante, avenida e Rocha ----------
    const cais = K.nCais, BE = 0xa99a8a, liga = (p, y, l = 4.6, c = BE) => galeria(m, p, y, l, c);
    liga([[929, 2594], [993, 2569], [1158, 2555]], [13, 13, 13], 5); liga([[929, 2584], [990, 2559], [1158, 2545]], [13, 13, 13], 4); liga([[993, 2566], [980, 2468]], [15, 15]); liga([[980, 2466], [1100, 2452], [1251, 2437]], [15, 15, 15]); liga([[1251, 2437], [1303, 2470]], [17, 17], 4);
    for (const [x, n, l, d, y0, y1] of [[927, 2592, 17, 22, 7, 25], [1158, 2550, 10, 17, 8, 22], [993, 2565, 9, 13, 10, 23], [980, 2466, 10, 10, 10, 24], [1251, 2440, 11, 13, 9, 23], [1249, 2415, 9, 12, 9, 21]]) F.casa(m, x, n, -.09, l, d, y0, y1, rgb(0x8f8378)); cx(m, 962, 2537, -.09, 0, 0, 14, 28, 0, 13, rgb(0x9a8d80), 2, rgb(0x857a6f), 4);
    { const c = cumeeira(1190, 2398); liga([[1249, 2415], [c[0], c[1]]], [16, c[2]], 4); }
    // correia da Rocha: do cais, por cima da avenida, até os armazéns da Av. Gov. Manoel Ribas
    { const T = [1937, 2502], y = 17; liga([T, [1938.5, 2362], [1829, 2217], [1722, 2090]], [y, y, y, y], 5); F.casa(m, ...T, -.05, 9, 9, 13, 26); F.casa(m, 1938.5, 2362, .3, 9, 9, 13, 25); F.casa(m, 1829, 2217, .9, 9, 9, 13, 25); F.casa(m, 1722, 2090, .9, 10, 10, 13, 26); for (const p of [[1770, 2205], [1690, 2055], [1800, 2150]]) { const c = cumeeira(...p), o = p[1] > 2190 ? [1829, 2217] : [1722, 2090]; liga([o, [c[0], c[1]]], [19, c[2]], 4); }
      liga([T, [1980, 2497], [2098, 2487], [2110, cais(2110) - (cais(2302.8) - 2521.4)]], [y, y, y, y], 4.6); }
    // treliça dos berços 206 e 208
    { const p = [1716, 1770, 1826, 1880].map(x => [x, cais(x) - 47.5]); liga(p, 11, 3.6, 0x76879a); for (const q of [p[0], p[3]]) { F.casa(m, ...q, -.13, 7, 8, 9, 18, rgb(0x76879a)); } }
    // prédios pequenos do pátio, com sombra própria
    for (const [x, n, l, d, h, t, c] of [[1491, 2517, 13, 13, 5, -.09, 0x6f6a64], [1500, 2470, 60, 12, .5, -.09, 0xc7bda9], [2621, 2555, 4, 4, 10, .16, 0x8f959a], [2624, 2546, 4, 4, 10, .16, 0x8f959a]]) cx(m, x, n, t, 0, 0, l, d, 0, h, rgb(c), 5); m.cil(1457, 2482, 4.4, 0, 11, rgb(0x6b645c), rgb(0x7a7168), 6, 16, 1.4);

    // ---------- pátios: carretas, funis, guindastes estacionados, contêineres-escritório ----------
    const LONA = [0x2f5f8f, 0xa9412e, 0x3f4348, 0x6b6258, 0xe4e0d5, 0x8a5b3c].map(rgb), CAB = [0xf0efe9, 0xf0efe9, 0xb23a2c, 0x2f5fa0, 0xd9a02f].map(rgb);
    function carreta(x, n, t, k) { const L = K.lote ? m : m; cx(L, x, n, t, 8.2, 0, 2.5, 2.4, .5, 3.3, CAB[Math.floor(k * 5) % 5], 5); cx(L, x, n, t, 9.1, 0, .8, 2.1, 1.9, 2.9, rgb(0x2f3d47)); cx(L, x, n, t, 0, 0, 13.6, 2.5, 1.1, k > .3 ? 3.2 : 1.6, LONA[Math.floor(k * 37) % 6], 5); for (const a of [-5, -3.7, 3.4, 8]) cx(L, x, n, t, a, 0, 1, 2.5, 0, 1, rgb(0x2b2d2f)); }
    const fila = (x, n, t, qt, passo, semente) => { for (let i = 0; i < qt; i++) { const k = hash(semente + i * 1.7); if (k > .12) carreta(x + passo[0] * i, n + passo[1] * i, t + (k - .5) * .03, k); } };
    for (let i = 0; i < 4; i++) fila(1846 + i * 23, 2466 - i * 2, -.08, 4, [.4, -5.2], 11 + i * 9); fila(1842, 2428, -.08, 3, [22, -1.9], 71); // antigo armazém ao lado da Blue Mar
    fila(1062, 2535, 1.35, 6, [5.2, .3], 5); fila(1088, 2512, .9, 7, [6.4, 2.2], 31); fila(1420, 2446, -.08, 1, [0, 0], 3); // pátio do cais oeste
    for (const [x, n, l, d, c] of [[1868, 2416, 10, 9, 0xb9a98f], [1868, 2406, 18, 4, 0xe3ddd0], [1922, 2408, 13, 7, 0xa99a88], [1840, 2417, 12.2, 2.5, 0x6d6257]]) cx(m, x, n, -.085, 0, 0, l, d, 0, 3.2, rgb(c), 5);
    for (const [u, c] of [[0, 0xa4452f], [13, 0xcfc8ba], [26, 0xe5e1d7], [50, 0xb9472c], [72, 0xa9a196], [84, 0x9a4535]]) cx(m, 2163, 2445, .157, u, 0, 11, 6, 0, 3, rgb(c), 11);
    function funil(x, n, t, cor, h = 8, l = 7) { const c = rgb(cor), q = P(x, n, t), e = l / 2, f = 1; for (const a of [-1, 1]) for (const b of [-1, 1]) cx(m, x, n, t, a * (e - .4), b * (e - .4), .5, .5, 0, h, c); for (const [A, D] of [[[-1, -1], [1, -1]], [[1, -1], [1, 1]], [[1, 1], [-1, 1]], [[-1, 1], [-1, -1]]]) { m.q(q(A[0] * f, A[1] * f, h * .45), q(D[0] * f, D[1] * f, h * .45), q(D[0] * e, D[1] * e, h), q(A[0] * e, A[1] * e, h), c, 5); m.q(q(A[0] * e, A[1] * e, h), q(D[0] * e, D[1] * e, h), q(D[0] * e, D[1] * e, h + .9), q(A[0] * e, A[1] * e, h + .9), c, 5); } m.q(q(-e, -e, h - .1), q(e, -e, h - .1), q(e, e, h - .1), q(-e, e, h - .1), rgb(mix(cor, 0x2b2622, .6)), 5); }
    for (const [x, n, c, h] of [[1905, 2428, 0xc56a34, 9], [1893, 2430, 0xc56a34, 9], [2352, 2463, 0xb7aa96, 8], [2330, 2458, 0xb7aa96, 7], [2436, 2492, 0xc9b38a, 8], [2502, 2512, 0xc9b38a, 8], [2504, 2494, 0xb7aa96, 7], [3012, 2566, 0x3f6b57, 6], [3023, 2568, 0x3f6b57, 6], [3002, 2556, 0x3f6b57, 6], [3032, 2558, 0x3f6b57, 6], [3041, 2526, 0x3f6b57, 6], [3051, 2528, 0x3f6b57, 6], [2989, 2519, 0x3f6b57, 6]]) funil(x, n, .16, c, h, h < 7 ? 5 : 7.4);
    function guindaste(x, n, t, cor, el = .95) { const c = rgb(cor), z = rgb(0x50575c), q = P(x, n, t); cx(m, x, n, t, 0, 0, 13, 9, 1, 3, z); for (const a of [-7, 7]) for (const b of [-6, 6]) cx(m, x, n, t, a, b, 2.6, 2.6, 0, 1.4, z); cx(m, x, n, t, -2, 0, 9, 5, 3, 7.4, c, 10); cx(m, x, n, t, 1.6, 0, 2.8, 2.8, 7, 27, c); cx(m, x, n, t, 2.8, 1.8, 2.4, 2, 17, 19.6, rgb(0x33424c)); const L = 42, u = Math.cos(el), v = Math.sin(el), f = (s, w, o) => q(3 + s * u - o * v, w, 14 + s * v + o * u); for (const w of [-.9, .9]) for (const o of [-.8, .8]) for (const d of [1, -1]) { const p = [f(0, w - .18, o), f(L, w * .4 - .18, o * .4), f(L, w * .4 + .18, o * .4), f(0, w + .18, o)]; m.q(...(d > 0 ? p : p.reverse()), c, 5); const r = [f(0, w, o - .18), f(L, w * .4, o * .4 - .18), f(L, w * .4, o * .4 + .18), f(0, w, o + .18)]; m.q(...(d > 0 ? r : r.reverse()), c, 5); } for (let s = 0; s < 14; s++) { const k = s * 3, e = 1 - s / 14 * .6; for (const d of [1, -1]) { const p = [f(k, -.9 * e, -.8 * e), f(k + 3, .9 * e, -.8 * e), f(k + 3.4, .9 * e, -.8 * e), f(k + .4, -.9 * e, -.8 * e)]; m.q(...(d > 0 ? p : p.reverse()), c, 5); } } for (const w of [-.6, .6]) for (const d of [1, -1]) { const p = [q(1.6, w - .07, 27), f(L * .8, w * .5 - .07, .5), f(L * .8, w * .5 + .07, .5), q(1.6, w + .07, 27)]; m.q(...(d > 0 ? p : p.reverse()), z, 5); } }
    guindaste(2412, 2486, 2.4, 0x3c4a57, 1.15); guindaste(2478, 2490, 2, 0xc8892c, 1.1); guindaste(2556, 2500, 2.3, 0xc8892c, 1.2); guindaste(2455, 2478, .6, 0x3c4a57, 1.05);
    for (let i = 0; i < 26; i++) { const x = 2395 + hash(i * 3.3) * 150, n = 2470 + (x - 2395) * .16 + hash(i * 5.1) * 26; if ([[2412, 2486], [2478, 2490], [2556, 2500], [2455, 2478], [2382, 2470], [2481, 2462], [2436, 2492], [2502, 2512], [2504, 2494]].some(g => Math.hypot(x - g[0], n - g[1]) < 13) || sobre(x, n, 3)) continue; cx(m, x, n, .16 + (i % 3 ? 0 : 1.57), 0, 0, 3 + hash(i) * 6, 2.4, 0, 1.4 + hash(i * 2.2) * 1.6, rgb([0xc4b08c, 0x9d8f7d, 0x9a5a45, 0xd8d1c2, 0x5d6b74][i % 5]), 5); }
    fila(3072, 2590, 1.7, 2, [22, -2], 41); fila(3108, 2570, 1.7, 3, [5, .4], 53); fila(3104, 2535, 1.7, 3, [5, .4], 61);
    // vagões graneleiros parados no desvio entre o muro da faixa e a avenida
    { const comboio = (p, vaz, sem) => { const N = p.length; let s = 0; for (let i = 1; i < N; i++) { const [a, b] = [p[i - 1], p[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), t = Math.atan2(b[1] - a[1], b[0] - a[0]); for (const v of [-.8, .8]) cx(m, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, t, 0, v, L, .16, .1, .3, rgb(0x6d6258)); for (let u = 8; u < L - 7; u += 15.4, s++) { const k = hash(sem + s); if (k < vaz) continue; const c = rgb([0x5c6b66, 0x5c6b66, 0x75706a, 0x8d4a38, 0xc9c6bd][Math.floor(k * 41) % 5]), x = a[0] + (b[0] - a[0]) * u / L, n = a[1] + (b[1] - a[1]) * u / L; cx(m, x, n, t, 0, 0, 14.2, 2.9, 1.1, 3.9, c, 11, rgb(0x4f524f)); cx(m, x, n, t, 0, 0, 12.6, .9, 3.9, 4.2, rgb(0x8f8d86)); for (const e of [-5, 5]) cx(m, x, n, t, e, 0, 2.6, 2.3, .2, 1.1, rgb(0x33312f)); } } };
      comboio([[1006, 2470], [1158, 2457.5], [1286, 2456]], .25, 5); comboio([[1296, 2460.6], [1536, 2438]], .1, 40); }
  }
  return { G: G0, SILOS, FORA, cede, sobre, zona, poeira, cumeeira, monta };
})();
