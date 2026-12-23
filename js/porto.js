// porto.js — arquitetura do porto: muros, portões, pátios, Silão, Moegão, Pátio de Triagem e as camadas de áreas. Chamado por mundo.js.
'use strict';
const Porto = (() => {
  const O = window.PORTO, por = (n) => O.portoes.find(p => p[0] === n)[1], area = (n, i = 0) => O.par.filter(p => p[0] === n)[i][1];
  const dentro = (p, x, y) => { let d = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) d = !d; return d; };
  const meio = p => { let A = 0, X = 0, Y = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], c = a[0] * b[1] - b[0] * a[1]; A += c; X += (a[0] + b[0]) * c; Y += (a[1] + b[1]) * c; } return [X / 3 / A, Y / 3 / A]; };
  // os portões de caminhões ficam no eixo das coberturas (o mapa traz cada cobertura como se fosse um prédio): [x, n, largura, profundidade, giro]
  const COBERTURA = { 'Portão 3': [1677, 2462, 30, 36, -.09], 'Portão 4': [2133, 2415, 29, 19, .04], 'Portão 5': [2614.5, 2493, 27, 34, .14] };
  for (const [k, p] of [['Portão 3', [1677, 2430.4]], ['Portão 4', [2133, 2399.6]], ['Portão 5', [2618, 2467]]]) O.portoes.find(q => q[0] === k)[1] = p;
  const SILAO = [2761, 2233.5, 130, 35, .15], TAGUARE = [2126.5, 2231, 77.5, 30.5, -2.18], PEDRO = [1621, 2453, 68, 18.6, -.09], OSIRIS = [2098.5, 2411, 27.7, 16.6, .02], PATIO = O.patio.cont, GUARITA = [-2233.5, -1617, 35.1, 11.2, 1.314];
  // edificações do mapa que dão lugar às desenhadas aqui: [x, y, raio]
  const CEDE = [...Object.values(COBERTURA).map(c => [c[0], c[1], 9]), [PEDRO[0], PEDRO[1], 8], [1577.5, 2453, 6], [2099, 2412, 12], [SILAO[0], SILAO[1], 20], [2796, 2308, 14], [TAGUARE[0], TAGUARE[1], 12], [3037.5, 2125.5, 6], [3070, 2133, 6], [3063, 2113, 6], [2757.5, 2453.5, 6], [2721.5, 2441.5, 6], [2682.5, 1800.5, 6]];
  // quiosques e prédios nas cabeceiras dos canteiros da Triagem: nenhuma vaga por cima deles
  const QUIOSQUES = [[-2205.3, -1517], [-1999.7, -1219.8], [-2056.6, -1545.3], [-1780.1, -1367.1], [-2148.8, -1403.8], [-2076.6, -1305], [-1843.4, -1097.2], [-1963.3, -1485.4], [-1607.2, -1254.9], [-1919.8, -1148.6], [-1747.9, -1033.5], [-2150.6, -1605.4], [-1868.1, -1425.7], [-1700.7, -1316.5]], OPER = [-2207.8, -1584.5, -.998];
  const vagaLivre = ([x, y, c, s]) => [-9, 0, 9].every(d => { const X = x + c * d, Y = y + s * d, u = X - OPER[0], v = Y - OPER[1], co = Math.cos(OPER[2]), si = Math.sin(OPER[2]); return QUIOSQUES.every(q => Math.hypot(X - q[0], Y - q[1]) > 10.5) && !(Math.abs(u * co + v * si) < 26 && Math.abs(v * co - u * si) < 5); });
  // caminho do caminhão sob a cobertura: pista de entrada interna, à direita da cabine
  const pista = k => { const [x, n, L, H, t] = COBERTURA[k], c = Math.cos(t), s = Math.sin(t), a = L * .16, e = b => [x + a * c - b * s, n + a * s + b * c]; return [e(-H / 2 - 9), e(-H / 2 + 2), e(H / 2 - 2), e(H / 2 + 12)]; };
  // muro da faixa: contorna por trás o Palácio Osiris e encosta nas laterais do Palácio Dom Pedro II, que tem a frente aberta para a avenida
  const MUROS = O.muros.flatMap(m => m[1] !== 'faixa' ? [m] : [[m[0], 'faixa', 0, [...m[3].slice(4, 9), [1583.5, 2438.2], [1586, 2450]]], [m[0], 'faixa', 0, [[1656, 2445], [1655.4, 2431.6], ...m[3].slice(9, 13), [2061.8, 2397.1], [2082.4, 2398.4], [2082.4, 2421.5], [2113.6, 2422], [2114.6, 2400], ...m[3].slice(18)]]]);
  // o mapa junta o prédio de controle do Portão 4 ao armazém vizinho; aqui o armazém começa 12 m adiante
  const ajusta = D => { const R = D.R, U = D.u; for (let i = 0; i < R.length; i += 6) if (R[i + 5] === 3 && Math.hypot(R[i] * U - 2198, R[i + 1] * U - 2427) < 5) { R[i] += 6 / U; R[i + 1] += .9 / U; R[i + 2] -= 12 / U; } };
  const cede = (x, y) => CEDE.some(c => Math.hypot(x - c[0], y - c[1]) < c[2]) || dentro(PATIO, x, y);
  const naFaixa = (() => { const m = O.muros[0][3], p = [...m, [3122, 2700], [905, 2720]]; return (x, y) => x > 900 && x < 3125 && y > 2380 && dentro(p, x, y); })();
  const noSilo = (x, y) => dentro(area('PAR25'), x, y);

  // peças reutilizáveis; m = malha, giro t em radianos
  function pecas(K) {
    const { rgb } = K, COR = { azul: rgb(0x2a5db0), laranja: rgb(0xe08a35), branco: rgb(0xf4f3ee), concreto: rgb(0xb9b4a6), oliva: rgb(0x9b978a), vidro: rgb(0x4b6a78), cinza: rgb(0xa9b2b8), escuro: rgb(0x5d6468), amarelo: rgb(0xe5b524) };
    const P = (x, n, t) => { const c = Math.cos(t), s = Math.sin(t); return (a, b, y) => [x + a * c - b * s, y, -(n + a * s + b * c)]; };
    const cx = (m, x, n, t, a, b, w, h, y0, y1, cor, kp = 5, topo = cor, kt = 5) => m.cx(x + a * Math.cos(t) - b * Math.sin(t), n + a * Math.sin(t) + b * Math.cos(t), w, h, t, y0, y1, cor, kp, topo, kt);
    // cobertura de concreto com testeira inclinada em arcos, marca dos palácios Taguaré, Dom Pedro II e Osiris e dos portões
    const CONC = rgb(0xb0aca2), CONC2 = rgb(0xa39f95), FORRO = rgb(0x7f7a72);
    function arcos(m, x, n, L, H, t, y, alt, N, nos) { const q = P(x, n, t), a = L / 2, b = H / 2, S = 6, r = Math.min(1.1, H * .07), topo = (u, v) => q(u * (a - r) / a, v * (b - r) / b, y + alt); m.q(topo(-a, -b), topo(a, -b), topo(a, b), topo(-a, b), CONC, 5);
      for (const [s, l, half, n2] of [[0, L, b, N], [1, H, a, Math.max(1, Math.round(N * H / L))]]) for (const v of [-1, 1]) for (let i = 0; i < n2 * S; i++) { const d = !s && nos, w = d ? Math.floor(i / S) : 0, reto = d && (w === 0 || w === n2 - 1), f = j => (d ? nos[w] + (nos[w + 1] - nos[w]) * (j - w * S) / S : -l / 2 + l * j / (n2 * S)) * (s ? v : -v), g = j => reto ? y : y + Math.sin((j % S) / S * Math.PI) * alt * .48, u0 = f(i), u1 = f(i + 1), z0 = g(i), z1 = i % S === S - 1 ? y : g(i + 1), rc = z => (half - r * (z - y) / alt) * v, k = (u, z) => { const e = u * (1 - r * (z - y) / alt / (l / 2)); return s ? q(rc(z), e, z) : q(e, rc(z), z); }, T = u => s ? topo(half * v, u) : topo(u, half * v); m.q(k(u0, z0), k(u1, z1), T(u1), T(u0), CONC2, 5); }
      m.q(q(1 - a, b - 1, y + alt * .5), q(a - 1, b - 1, y + alt * .5), q(a - 1, 1 - b, y + alt * .5), q(1 - a, 1 - b, y + alt * .5), FORRO, 5); }
    // palácio: dois andares envidraçados atrás de colunas que sobem até a marquise. o = { vaos, ponta: largura dos vãos das pontas (sem arco), faces: [-1 frente, 1 fundos], portas: vãos de entrada,
    // marquises: [centro, vãos] de cada marquise em arcos, livre: 1 deixa aberto o último vão e 2 os dois das pontas, rampas: escada e rampas nas duas fachadas, z: altura das colunas, alt: altura da testeira, topo: [a, b, larg, prof, altura, cor, detalhe] }
    function palacio(m, [x, n, L, H, t], o) { const Z = o.z || 6.7, alt = o.alt || 2.5, rec = H * .16, C = L - 2.6, N = o.vaos, col = [...Array(N + 1)].map((_, i) => o.ponta ? i === 0 ? -C / 2 : i === N ? C / 2 : -C / 2 + o.ponta + (C - 2 * o.ponta) * (i - 1) / (N - 2) : -C / 2 + C * i / N), em = u => { const i = Math.min(N - 1, Math.floor(u)); return col[i] + (col[i + 1] - col[i]) * (u - i); }, vao = col[2] - col[1], lv = o.livre ? vao : 0, W = C - lv * (o.livre || 0), ax = o.livre === 1 ? -lv / 2 : 0, D = H - 2 * rec, B = .8, A = (Z + .2 - B) / 2, q = (a, b, w, h, y0, y1, c, k) => cx(m, x, n, t, a, b, w, h, y0, y1, c, k); q(ax, 0, (o.livre ? C : W) + 1.4, D + 1.4, 0, B, CONC); q(ax, 0, W, D, B, Z + .8, COR.branco, 10);
      for (const v of o.faces) { const b = v * (D / 2 + .15); q(ax, b, W, .3, B, Z + .7, COR.branco); for (const e of [0, 1]) q(ax, b + v * .18, W - .6, .16, B + A * e + .95, B + A * (e + 1) - .3, COR.vidro); q(ax, b + v * .2, W, .3, B + A - .2, B + A + .25, CONC2); for (let a = -W / 2 + .3; a <= W / 2; a += 1.75) q(ax + a, b + v * .32, .2, .2, B, Z + .3, COR.branco);
        if (v < 0 || o.rampas) for (const e of o.portas || []) { const a = em(e + .5); q(a, b + v * .4, vao * .86, .7, B, B + A, rgb(0x858a8c)); q(a, b + v * .8, vao * .6, .2, B, B + 2.7, rgb(0x2f3f47)); if (o.rampas) { for (let i = 0; i < 4; i++) q(a, b + v * (3.4 + i * .6), vao, .65, 0, B - i * .2, rgb(0xc7c3b9)); for (const s of [-1, 1]) { const l = L * .27, c = a + s * (vao / 2 + 1.5 + l / 2); q(c, b + v * 4.4, l, 1.5, 0, .45, rgb(0xc7c3b9)); q(c, b + v * 5.2, l, .14, 0, 1.5, rgb(0x7d8790)); } } } 
        if (v < 0) for (const [i, k] of o.marquises || []) { const a = em(i + .5), w = vao * k, y0 = B + A - .5, g = P(x, n, t), J = k * 12, u = b - Math.max(3, rec * .7); q(a, (b + u) / 2, w, b - u, y0 + .95, y0 + 1.15, CONC); for (let j = 0; j < J; j++) { const f = c => a - w / 2 + w * c / J, z = c => y0 + Math.abs(Math.sin(c / 6 * Math.PI)) * .6; m.q(g(f(j), u, z(j)), g(f(j + 1), u, z(j + 1)), g(f(j + 1), u, y0 + 1.15), g(f(j), u, y0 + 1.15), CONC2, 5); } } }
      for (const c of col) for (const v of [-1, 1]) q(c, v * (H / 2 - .9), .8, 1.5, 0, Z + .7, CONC2); if (lv) for (const v of o.livre === 2 ? [-1, 1] : [1]) q(v * (C / 2 - lv / 2), -D / 2 + .3, lv - 1, .4, B, B + 2.4, COR.branco);
      const nos = o.ponta && [-(L + 2.4) / 2, ...col.slice(1, -1), (L + 2.4) / 2]; arcos(m, x, n, L + 2.4, H + 1.6, t, Z, alt, N, nos); for (const [a, b, w, h, y, c, k] of o.topo || []) q(a, b, w, h, Z + alt - .1, Z + alt + y, c, k); }
    // portão com balanças: cobertura funda de concreto, cabine central de dois andares e quatro pistas
    function portao(m, [x, n, L, H, t], tanque) { const q = (a, b, w, h, y0, y1, c, k, c2) => cx(m, x, n, t, a, b, w, h, y0, y1, c, k, c2), nb = Math.max(2, Math.round(H / 7)), l = [-.38, -.16, .16, .38].map(v => v * L); arcos(m, x, n, L + 2, H + 1.4, t, 6, 3.6, 5); for (const a of [-L / 2 + .9, -L * .27, L * .27, L / 2 - .9]) for (let i = 0; i <= nb; i++) q(a, -H / 2 + 1.4 + (H - 2.8) * i / nb, .8, .8, 0, 6.9, CONC2);
      q(0, -H * .2, L * .13, 8, 0, 6.3, COR.branco, 10); q(0, H * .22, L * .11, 5, 0, 3.4, COR.branco, 10); for (const a of l) { q(a, 0, L * .13, Math.min(H * .7, 21), .3, .46, rgb(0x5e666b)); q(a, a < 0 ? H * .3 : -H * .36, L * .19, .3, 1.3, 1.65, rgb(0xe2412f)); q(a - L * .11, -H * .36, .6, .6, 0, 1.7, COR.amarelo); } if (tanque) { const [tx, , tn] = P(x, n, t)(tanque[0], tanque[1], 0); m.cil(tx, -tn, 2.5, 0, 14, COR.branco, rgb(0xdedbd4), 5, 14, .5); m.cil(tx, -tn, 2.7, 13, 13.6, rgb(0x8d9598), rgb(0x8d9598), 5, 14); } }
    // passarela de pedestres: treliça amarela sobre a avenida e rampas em zigue-zague nas duas pontas
    function passarela(m, x, n, t, b0, b1) { const c = rgb(0xd8a12f), c2 = rgb(0xb9862a), pi = rgb(0x8c8f8c), g = P(x, n, t), q = (a, b, w, h, y0, y1, k) => cx(m, x, n, t, a, b, w, h, y0, y1, k), y = 6.6, L = b1 - b0; q(0, (b0 + b1) / 2, 2.6, L, y, y + .35, pi); q(0, (b0 + b1) / 2, 3, L, y + 3, y + 3.2, c2);
      const barra = (a, u0, z0, u1, z1) => { const e = .16; for (const s of [1, -1]) { const A = g(a, u0, z0 - e), B = g(a, u1, z1 - e), C = g(a, u1, z1 + e), D = g(a, u0, z0 + e); s > 0 ? m.q(A, B, C, D, c, 5) : m.q(B, A, D, C, c, 5); } }; for (const a of [-1.4, 1.4]) { for (const z of [y, y + 1.2, y + 2.9]) q(a, (b0 + b1) / 2, .22, L, z, z + .3, c); const N = Math.round(L / 3.4); for (let i = 0; i <= N; i++) { const u = b0 + L * i / N; q(a, u, .2, .24, y, y + 3, c); if (i < N) barra(a, i % 2 ? u : u + L / N, y + .2, i % 2 ? u + L / N : u, y + 3); } }
      for (const [b, v] of [[b0, -1], [b1, 1]]) { q(0, b, 1.3, 1.3, 0, y, rgb(0xb7b3a8)); const R = 34, h = y / 3; for (let i = 0; i < 3; i++) { const u0 = i % 2 ? -R : -1.5, u1 = i % 2 ? -1.5 : -R, k = b + (i % 2 ? .1 : 2.2) * v, za = y - i * h, zb = za - h, e = 1, F = (u, s, z) => g(u, k + s * e, z), lados = (A, B, C, D, cor, d) => { m.q(A, B, C, D, cor, d); m.q(B, A, D, C, cor, d); }; lados(F(u0, -1, za), F(u1, -1, zb), F(u1, 1, zb), F(u0, 1, za), pi, 5); for (const s of [-1, 1]) { lados(F(u0, s, za - .3), F(u1, s, zb - .3), F(u1, s, zb + .15), F(u0, s, za + .15), c, 5); lados(F(u0, s, za + 1), F(u1, s, zb + 1), F(u1, s, zb + 1.2), F(u0, s, za + 1.2), c, 5); lados(F(u0, s, za + .1), F(u1, s, zb + .1), F(u1, s, zb + 1), F(u0, s, za + 1), c, 15); } } for (const a of [-1.5, -12, -23, -R]) q(a, b + 1.15 * v, .7, .7, 0, y * (a < -30 ? .66 : .95), rgb(0xb7b3a8)); } }
    // casa de transferência antiga das correias: caixa de chapa sobre pernas de concreto
    function casa(m, x, n, t, L, H, y0, y1, cor = rgb(0xada294)) { for (const a of [-1, 1]) for (const b of [-1, 1]) cx(m, x, n, t, a * (L / 2 - .9), b * (H / 2 - .9), 1.4, 1.4, 0, y0, COR.concreto); cx(m, x, n, t, 0, 0, L, H, y0, y1, cor, 2, rgb(0x8f8780)); }
    // torre de transferência com escada em zigue-zague amarela
    function torre(m, x, n, t, alto, lado = 12, base = 13) { for (const a of [-1, 1]) for (const b of [-1, 1]) cx(m, x, n, t, a * lado * .4, b * lado * .4, 1.5, 1.5, 0, base, COR.concreto); cx(m, x, n, t, 0, 0, lado, lado, base, alto, COR.cinza, 2, rgb(0x8f989e)); cx(m, x, n, t, 0, -lado / 2 - .1, 1.1, .5, base, alto, COR.branco);
      const q = P(x, n, t), e = lado / 2 + 1.1; let y = 0, s = 1; while (y < alto - 4) { const y1 = Math.min(alto - 3, y + 4.2), a = s * lado * .3; m.q(q(e, -a, y), q(e, a, y1), q(e, a, y1 + 1.1), q(e, -a, y + 1.1), COR.amarelo, 5); m.q(q(e, a, y1), q(e, -a, y), q(e, -a, y + 1.1), q(e, a, y1 + 1.1), COR.amarelo, 5); cx(m, x, n, t, e, a, 2.2, 2.6, y1 - .3, y1, COR.amarelo); y = y1; s = -s; } }
    function poste(m, x, n, h = 26) { m.cx(x, n, .8, .8, 0, 0, h, rgb(0x77808a), 5); m.cil(x, n, 2.6, h - .7, h, rgb(0xe9e7de), rgb(0xf7f3dd), 5, 8); }
    function duasAguas(m, x, n, L, H, t, z, dz, telha, parede, kp) { const q = P(x, n, t), a = L / 2, b = H / 2, e = .7; cx(m, x, n, t, 0, 0, L, H, 0, z, parede, kp); m.q(q(-a - e, -b - e, z), q(a + e, -b - e, z), q(a + e, 0, z + dz), q(-a - e, 0, z + dz), telha, 4); m.q(q(a + e, b + e, z), q(-a - e, b + e, z), q(-a - e, 0, z + dz), q(a + e, 0, z + dz), telha, 4); m.t(q(a, -b, z), q(a, b, z), q(a, 0, z + dz), parede, 5); m.t(q(-a, b, z), q(-a, -b, z), q(-a, 0, z + dz), parede, 5); }
    return { COR, P, cx, arcos, palacio, portao, passarela, casa, torre, poste, duasAguas };
  }

  // ---------- muros ----------
  // corta cada lance onde passa trilho, rua ou portão; devolve lances contínuos
  function lances(K) {
    const segs = []; for (const t of K.D.trilhos) { const p = K.pares(t[1]); for (let i = 1; i < p.length; i++) segs.push([p[i - 1], p[i], 3.4]); } for (const v of K.vias) if (v.c !== 5 && v.c !== 7) for (let i = 1; i < v.p.length; i++) segs.push([v.p[i - 1], v.p[i], v.c < 4 ? 6.4 : 4.6]);
    for (const k of ['g204', 'g208', 'g212']) { const p = K.rotas[k].p; for (let i = Math.max(1, p.length - 6); i < p.length; i++) segs.push([p[i - 1], p[i], 5]); }
    const G = O.portoes.map(([n, p]) => [p, /^Portão/.test(n) ? 15.5 : 9]), saida = [], pilares = [];
    for (const [nome, tipo, fechado, pts] of MUROS) { const p = fechado ? [...pts, pts[0]] : pts, novos = [];  let atual = [];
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
    F.portao(m, COBERTURA['Portão 3'], [19.5, -20]); F.portao(m, COBERTURA['Portão 4']); F.portao(m, COBERTURA['Portão 5']);
    // muretas azuis que levam do muro até a cobertura
    for (const k in COBERTURA) { const [x, n, L, H, t] = COBERTURA[k], q = F.P(x, n, t), [gx, gn] = por(k); for (const v of [-1, 1]) { const [a, , b] = q(v * (L / 2 + .6), -H / 2 + 3, 0); muro(m, [[gx + v * 15.5 * Math.cos(t), gn + v * 15.5 * Math.sin(t)], [a, -b]], 3.4, .5, COR.azul, null, rgb(0xdfe5ee)); } }
    // ao lado do Portão 4, o prédio de controle com volume curvo sobre a marquise
    F.palacio(m, [2154.5, 2408, 12.1, 14, .06], { vaos: 2, faces: [-1] }); m.cil(2154.5, 2408.5, 4.6, 9, 13.5, rgb(0xb3afa5), rgb(0x9b978d), 14, 20);
    { const g = por('TCP'), t = -1.44; cx(m, ...g, t, 0, 2, 40, 16, 6, 8.2, COR.branco, 5, rgb(0x3f74b4)); for (const a of [-18, -9, 0, 9, 18]) { cx(m, ...g, t, a, 2, 1.4, 6, 0, 6, COR.concreto); } cx(m, ...g, t, 40, 26, 30, 17, 0, 15, COR.branco, 10, rgb(0xd5d8d8)); cx(m, ...g, t, 27, 26, 5, 18, 0, 17, rgb(0x3f74b4)); }
    for (const [x, n, rr, h] of [[2455, 1522, 15, 20], [2689, 1820, 17, 19], [2722, 1796, 17, 19], [2750, 1771, 17, 19]]) m.cil(x, n, rr, 0, h, rgb(0xe3e2da), rgb(0xcfcdc4), 6, 20, rr * .42);
    // palácios da administração
    { const f = rgb(0x6f7373), l = rgb(0xdcd9cd), e = rgb(0x4d5150), a = rgb(0x8f8c84); // telhados vistos de cima: painéis de fibrocimento, claraboia e jardins internos
      F.palacio(m, TAGUARE, { vaos: 11, ponta: 10, z: 6.4, alt: 2.3, faces: [-1, 1], portas: [3.5, 8.5], marquises: [[3.5, 2], [8.5, 2]], topo: [[-8, -2.5, 22, 12, .9, l, 4], [-31, -4, 12, 17, .25, f, 4], [-8, -11.2, 24, 4.4, .25, f, 4], [13, -8, 8, 12, .25, a, 4], [31, -6, 11, 15, .25, f, 4], [-8, 4.8, 24, 1, .5, a, 5], [21.5, 0, 9, 7, .15, e, 5]] });
      F.palacio(m, PEDRO, { vaos: 11, z: 7, alt: 2.6, faces: [-1, 1], portas: [5], rampas: 1, livre: 2, topo: [[-11, .5, 7, 5, 1.6, COR.branco, 5], [-20, 3.8, 24, 6.5, .22, a, 4], [16, -4.2, 32, 6, .22, a, 4], [14, 4, 26, 1.6, .5, l, 5]] });
      F.palacio(m, OSIRIS, { vaos: 4, z: 6.6, alt: 2.4, faces: [-1, 1], portas: [1], marquises: [[1, 1]], topo: [[-6.5, 0, 12, 12, .25, f, 4], [7, 0, 11, 12, .25, f, 4], [1.2, 2, 3, 7, .6, l, 4]] }); }
    { const [x, n, L, H, t] = OSIRIS, q = F.P(x, n, t); alambrado(m, [[-L / 2 - 1.5, -H / 2 - 4], [L / 2 + 1.5, -H / 2 - 4]].map(([a, b]) => { const [X, , Z] = q(a, b, 0); return [X, -Z]; }), 2.6, COR.branco); const [bx, , bz] = q(L / 2 + 1.5, 6, 0); m.cx(bx, -bz, .3, .3, 0, 0, 19, rgb(0xdfe3e4)); m.cx(bx + 1.8, -bz, 3.4, .12, .2, 16.6, 18.8, rgb(0x2b8a4a)); m.cx(bx + 1.8, -bz, 1.5, .2, .2, 17.2, 18.2, rgb(0xf0cf3a)); }
    F.duasAguas(m, 1575.5, 2453.5, 17, 10, -.09, 3.6, 1.8, rgb(0xb3a888), COR.azul, 1);
    F.passarela(m, 1588, 2417, -.09, -13.4, 17);

    // ---------- Silão: células amarelas e torre azul ----------
    { const [x, n, W, H, t] = SILAO, am = rgb(0xdf9f38), am2 = rgb(0xc98a2c), az = rgb(0x3d63a4); const c = Math.cos(t), s = Math.sin(t), q = (a, b) => [x + a * c - b * s, n + a * s + b * c]; cx(m, x, n, t, -20, 0, 88, H - 5, 0, 34, am2, 5);
      for (let i = 0; i < 11; i++) for (const v of [-1, 1]) m.cil(...q(-60 + i * 8, v * (H / 2 - 4.4)), 4.3, 0, 34, am, am, 14, 10); cx(m, x, n, t, -20, 0, 92, H + 1, 34, 36, rgb(0x8f8a80)); cx(m, x, n, t, -20, 0, 90, H - 9, 36, 44, az, 14, rgb(0xa89f8d), 4); cx(m, x, n, t, 45, 0, 40, H + 8, 0, 56, az, 14, rgb(0x9b9283)); cx(m, x, n, t, 38, 6, 12, 10, 56, 61, rgb(0x8f8a80)); }
    // ---------- correias existentes: toda ponta chega a um armazém, silo, torre ou à linha de embarque ----------
    { const C = O.correias, BEGE = 0xb6aa9c, FER = 0x9a7258, fer = rgb(0x8d5a38), sobe = (x, y) => K.cumeeira(x, y), g = (p, larg, cor, dx = 0, dy = 0) => galeria(m, p.map(q => [q[0] + dx, q[1] + dy]), p.map(q => q[2]), larg, cor), z = (p, h) => [p[0], p[1], h];
      const casinha = ([x, n, y], t = .15) => cx(m, x, n, t, 0, 0, 7, 6, y - 3, y + 5.6, rgb(0xada294), 2, rgb(0x8f8780));
      const chega = p => { const q = sobe(...p); casinha(q); return q; };
      // corredor leste: três galerias da casa de transferência do Silão até a linha de embarque
      for (const v of [-13, 0, 13]) g([z(C[0][0], v ? 22 : 24), z(C[0][1], v ? 22 : 24)], 5, 0xb0a698, v); F.casa(m, 2836, 2297, .15, 44, 15, 15, 31); F.casa(m, C[0][1][0], C[0][1][1] - 4, .16, 42, 14, 13, 30, fer);
      g([[2836, 2299, 24], [2815, 2250, 34]], 5, BEGE); for (const v of [-7, 5]) g(C[1].map(p => z(p, 17)), 5, FER, 0, v); for (const p of [C[1][0], C[1][2]]) F.casa(m, p[0], p[1] - 1, .15, 9, 19, 12, 24, fer);
      // PAR15 e Cotriguaçu até o corredor
      const q15 = chega([2543, 2332]); g([q15, z(C[2][0], 22), z(C[2][1], 22), [2828, 2364, 22]], 4.6, BEGE); F.casa(m, C[2][0][0], C[2][0][1], .17, 10, 10, 15, 29); F.casa(m, 2817, 2362.8, .11, 9, 9, 15, 30);
      const c1 = chega([2277, 2063]), c2 = sobe(2334, 2140); g([c1, c2, z(C[8][1], 22), z(C[2][0], 22)], 4.6, BEGE); F.casa(m, ...C[8][1], .6, 9, 9, 15, 28);
      // linha do norte do Silão e linha da R. Des. Ermelino de Leão, que entra no topo do Silão
      g(C[3].map(p => z(p, 21)), 4.6, BEGE); g([z(C[3][0], 21), [2534, 2227.4, 21]], 4.6, BEGE); F.casa(m, ...C[3][0], .16, 9, 9, 15, 28); const T12 = O.moe.T12; g([z(T12, 22), z(C[6][1], 21), z(C[7][0], 21), [2703, 2225, 38]], 4.6, BEGE); F.casa(m, ...C[7][0], .14, 10, 10, 15, 28); F.casa(m, 2534, 2227.4, .14, 8, 8, 15, 27);
      // dela para o sul, até os armazéns da R. Barão do Rio Branco
      const q7 = chega([2592, 1925]); g([z(C[7][0], 21), z(C[7][1], 24), q7], 4.6, BEGE); F.casa(m, ...C[7][1], .6, 10, 10, 16, 31);
      // da Coamo, sobre a Av. da Costeira, até o armazém ao sul
      const q5 = chega([2708, 1863]); g([z(C[5][0], 24), z(C[5][1], 20), [2738, 1905, 22], q5], 4.6, BEGE); F.casa(m, ...C[5][1], .1, 10, 10, 13, 27); F.casa(m, 2738, 1905, .3, 8, 8, 15, 28);
      // Pasa: do armazém, por cima da avenida, até o berço
      const q4 = chega([1284, 2388]); g([q4, z(C[4][1], 17), z(C[4][2], 17)], 4.6, BEGE); F.casa(m, ...C[4][1], -.1, 9, 9, 12, 24); F.casa(m, ...C[4][2], -.1, 8, 8, 12, 24);
      // do Cais Leste até a linha de embarque dos berços 209 a 211, paralela ao cais
      const d = K.nCais(C[9][3][0]) - C[9][3][1], L9 = [2110, 2205, C[9][3][0], 2395, 2485].map(x => [x, K.nCais(x) - d, 17]); g([z(T12, 22), z(C[9][1], 19), z(C[9][2], 19), z(C[9][3], 17)], 4.6, BEGE); g(L9, 4.6, BEGE); for (const p of [C[9][1], C[9][2], C[9][3]]) F.casa(m, ...p, .5, 8.5, 8.5, 13, 25); for (const p of [L9[0], L9[4]]) F.casa(m, p[0], p[1], .15, 8, 8, 12, 24);
      // silos do PAR25: metálicos ligados ao corredor, de concreto ligados ao Moegão
      g([[2840, 2369.4, 24], [2935, 2384, 24]], 4, BEGE); g([[3071, 2350, 42], [3112, 2351, 42]], 4.4, BEGE);
      // carregadores de navios
      const carrega = (p, N, folga) => { const r = new K.Rota(p.map(q => [q[0], q[1]])), o = {}; for (let i = 0; i < N; i++) { r.em(folga + i * (r.L - 2 * folga) / (N - 1), o); const t = Math.atan2(o.dy, o.dx), x = o.x, n = o.y, c1 = rgb(0xb5652f), c2 = rgb(0x8d4d27); for (const a of [-6, 6]) for (const b of [-1, 11]) cx(m, x, n, t, a, b, 1.6, 1.6, 0, 20, c2); cx(m, x, n, t, 0, 5, 15, 15, 20, 24, c1); cx(m, x, n, t, 0, 5, 8, 8, 24, 38, c2, 2, c1); cx(m, x, n, t, 0, 30, 3.6, 46, 25, 28.5, c1); cx(m, x, n, t, 0, 52, 2.6, 2.6, 13, 25, rgb(0xb9b5aa)); cx(m, x, n, t, 0, -9, 3, 18, 27, 29, c1); } };
      carrega(C[1], 6, 40); carrega(C[4].slice(1), 2, 70); carrega(L9, 2, 110); }
    // guindastes móveis e carga geral na faixa
    for (const [x, d, c] of [[1060, 0, 0xe0a92e], [1370, .5, 0x2f6fa8], [1620, -.4, 0xe0a92e], [1850, .3, 0xe0a92e], [2020, 0, 0x2f6fa8], [1730, .4, 0x2f6fa8]]) { const n = K.nCais(x) - 26, k = rgb(c), a = 1.2 + d; m.cx(x, n, 11, 11, .1, .6, 4, rgb(0x55595c)); m.cx(x, n, 5, 5, a, 4, 22, k); m.cx(x - 4 * Math.cos(a), n - 4 * Math.sin(a), 9, 6, a, 9, 14, k); const q = F.P(x, n, a); for (const v of [-1.1, 1.1]) { m.q(q(2, v, 18), q(44, v * .4, 46), q(44, v * .4, 47.6), q(2, v, 21), k, 5); m.q(q(44, v * .4, 46), q(2, v, 18), q(2, v, 21), q(44, v * .4, 47.6), k, 5); } }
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
    // portal da entrada: bloco branco suspenso, vidro com o topo reto e a base em arco, cabeceiras de pastilha azul e cinco ilhas com guichê
    { const [x, n, L, H, t] = GUARITA, q = F.P(x, n, t); cx(chao, x, n, t, 0, 0, L + 14, 62, .2, .24, rgb(0xb1ada5)); cx(m, x, n, t, 0, 0, L, H - .6, 5.6, 10.7, COR.branco, 5, rgb(0xd9d8d2)); for (const v of [-1, 1]) { const N = 16, b = v * (H / 2 - .18); for (let i = 0; i < N; i++) { const u = j => -1 + 2 * j / N, h = j => 9.2 - (1 - u(j) ** 2) * 2.6, X = j => u(j) * 16 * -v; m.q(q(X(i), b, h(i)), q(X(i + 1), b, h(i + 1)), q(X(i + 1), b, 9.2), q(X(i), b, 9.2), COR.vidro, 5); } }
      for (const v of [-1, 1]) cx(m, x, n, t, v * (L / 2 + 1.4), 0, 2.8, H + .2, 0, 11.2, azul, 5); for (let i = 0; i < 5; i++) { const a = -12.4 + i * 6.15; m.poli([[[a - 1.2, 0], [a - .25, -7.7], [a + .25, -7.7], [a + 1.2, 0], [a + .25, 7.7], [a - .25, 7.7]].map(([u, w]) => { const [X, , Z] = q(u, w, 0); return [X, -Z]; })], .5, rgb(0xd9d4c8)); cx(m, x, n, t, a, .6, 2, 3.4, 0, 2.9, azul, 5, COR.branco); for (const b of [-3.4, 4]) cx(m, x, n, t, a, b, .5, .5, 0, 5.6, COR.branco); } }
    // edificações do levantamento da APPA (2014): quiosques nas cabeceiras dos canteiros, churrasqueiras, apoio ao motorista e classificação
    { const barro = rgb(0xb9573a), ps = rgb(0xe8e2d3), pav = (x, n, rr) => m.cil(x, n, rr, .2, .5, rgb(0xcfcabd), rgb(0xcfcabd), 5, 12), T2 = [.62, .785, .716, .628];
      [[-2205.3, -1517], [-1999.7, -1219.8], [-2056.6, -1545.3], [-1780.1, -1367.1]].forEach(([x, n], i) => { const t = T2[i]; pav(x, n, 10); F.duasAguas(m, x, n, 13.4, 9.2, t, 2.8, 2, barro, ps, 1); cx(m, x, n, t, 0, 0, 3.6, 10.2, 0, 4.9, ps, 1); F.duasAguas(m, x, n, 4.4, 10.6, t, 4.9, 1.1, barro, ps, 5); });
      for (const [x, n] of [[-2148.8, -1403.8], [-2076.6, -1305], [-1843.4, -1097.2], [-1963.3, -1485.4], [-1607.2, -1254.9], [-1916.4, -1498.8]]) { pav(x, n, 8.6); m.cil(x, n, 4.6, 0, 2.8, ps, ps, 1, 10); m.cil(x, n, 6.6, 2.7, 2.9, barro, barro, 3, 10, 2); }
      m.cil(-2011.6, -1510.9, 3.4, 0, 2.8, ps, ps, 1, 8); m.cil(-2011.6, -1510.9, 4.4, 2.7, 2.9, barro, barro, 3, 8, 1.5);
      for (const [x, n, a] of [[-1919.8, -1148.6, -1.01], [-1747.9, -1033.5, -1.01], [-2150.6, -1605.4, 2.15], [-1868.1, -1425.7, 2.24], [-1700.7, -1316.5, 2.15]]) { pav(x, n, 10); for (const d of [0, 1.98, -1.98]) F.duasAguas(m, x + Math.cos(a + d) * 5.4, n + Math.sin(a + d) * 5.4, 8, 5, a + d, 2.7, 1.3, telha, ps, 1); }
      for (const [x, n] of [[-1915.5, -1452.7], [-1817.7, -1389.8], [-1654.2, -1285.6], [-1744.7, -1344.1], [-2104.1, -1572.2], [-2036.6, -1259.7], [-1958.6, -1182.6], [-1885.8, -1125.3], [-1790.3, -1067]]) { F.duasAguas(m, x, n, 3.8, 3.8, .62, 2.4, .9, telha, ps, 5); m.cx(x, n, .8, .8, .62, 2, 4.4, rgb(0x9a5a43), 5); }
      F.duasAguas(m, -2207.8, -1584.5, 46.7, 3.9, -.998, 2.8, 1.2, telha, ps, 1); cx(m, -1959.3, -1525.6, .588, 0, 0, 19.8, 10.3, 0, 4.6, COR.branco, 1, rgb(0xd5d3cd)); F.duasAguas(m, -1893.4, -1481.5, 20.8, 11, .615, 3.2, 1.8, telha, rgb(0x4b8fd0), 1); F.duasAguas(m, -1879, -1466.5, 7.3, 6.8, .611, 2.7, 1.5, barro, ps, 1); F.duasAguas(m, -2073.2, -1594, 10.8, 7.2, .547, 3, 1.4, barro, ps, 1); m.cil(-1977.7, -1530.4, 1.75, 0, 7, COR.branco, rgb(0xdedbd4), 6, 12, .4);
      // classificação: passarela coberta sobre colunas, com cabines, e a cobertura ao lado
      { const [x, n, t] = [-2015.5, -1598.5, .586]; for (let a = -48; a <= 48; a += 12) for (const b of [-4.8, 4.8]) cx(m, x, n, t, a, b, .5, .5, 0, 5.4, COR.branco); for (let a = -42; a <= 42; a += 12) cx(m, x, n, t, a, 0, 5.4, 3.2, 0, 3.2, azul, 1, COR.branco); cx(m, x, n, t, 0, 0, 104, 12, 5.4, 5.9, rgb(0xdcdad3), 5, telha, 4); cx(m, x, n, t, -21.2, -9, 61, 6.5, 4.4, 4.8, rgb(0xdcdad3), 5, telha, 4); for (let a = -50; a <= 9; a += 9.8) cx(m, x, n, t, a, -11.8, .4, .4, 0, 4.4, COR.branco); }
      m.cil(...pt.rotula, 11, .2, .7, rgb(0xe8e2d3), rgb(0x7fb257), 5, 18); for (let i = 0; i < 16; i++) arv.push([pt.caixa[0] - 60 + i * 15 + hash(i) * 6, pt.caixa[1] - 52 + i * 9.4 + hash(i + 4) * 8, 3]); }
  }

  // ---------- Moegão: traçado da figura 40 do PDZ, volumes das fotos da entrega ----------
  const GAL = [['T22', 'T01', 'T02', 'T03', 'T04', 'T05', 'T06', 'E01'], ['T06', 'T15'], ['T06', 'T16', 'T17'], ['E01', 'T07', 'T08', 'T09'], ['T09', 'T10', 'T11', 'T12', 'T13', 'T14', 'T20', 'T21'], ['T09', 'T19', 'S1'], ['T08', 'S2', 'S3', 'S4'], ['T21', 'S5']];
  // torres dos ramos longos, que correm sobre a rua, e chegadas em cada terminal: mapa de berços e projetos da Portos do Paraná (jan/2026)
  Object.assign(O.moe, { T19: [2694, 1936], S1: [2436, 1574], S2: [2853, 1982], S3: [2742, 1971], S4: [2523, 1664], S5: [1780, 1884] });
  // chegada, terminal e, quando não é a cumeeira de um armazém, a altura (casa: a ponta ganha uma casa de transferência apoiada no chão)
  const RAMO = [['T22', 2372, 2369, 'Cargill (PAR15)'], ['T02', 2745, 2398, 'BTG Pactual (PAR14)'], ['T03', 2948, 2443, 'Amaggi e LDC (PAR25)'], ['T15', 3071, 2350, '', 42], ['T17', 2815, 2246, '', 30], ['T10', 2390, 2107, 'Cotriguaçu'], ['T08', 2836, 2116, 'Coamo (PAR40 e 41)', 16, 1], ['T09', 2588, 1967, 'Rocha'], ['T09', 2752, 1938, 'Coamo', 18, 1], ['S1', 2453, 1524, 'Gransol', 27.5, 2], ['S4', 2531, 1629, 'Interalli'], ['T20', 1931, 1978, 'AGTL', 18.5, 2], ['S5', 1745, 1884, 'Cimbessul']];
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
    for (const [k, rx, rn, , h, casa] of RAMO) { const f = h ? [rx, rn, h] : K.cumeeira(rx, rn), t = Math.atan2(f[1] - M[k][1], f[0] - M[k][0]); galeria(g, [M[k], f], [24, f[2]], 4.4, 0xa9b1b5, 9); if (casa === 1) F.casa(g, f[0], f[1], t, 9, 8, h - 6, h + 4, rgb(0x9fa7ab)); else if (!h || casa) cx(g, f[0], f[1], t, 0, 0, 7, 6, f[2] - 3, f[2] + 5.6, rgb(0x9fa7ab), 2, rgb(0x8f989e)); }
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
  return { vagaLivre, ajusta, cede, naFaixa, noSilo, pista, monta, GAL, RAMO, dados: O, dentro };
})();
