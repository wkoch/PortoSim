// predios.js — altura, cor de telhado e torres medidas por satélite (dados/predios.js) e o desenho de prédios altos. Usado por mundo.js e marcos.js.
'use strict';
const Predios = (() => {
  const P = window.PREDIOS, bin = atob(P.b), B = Uint8Array.from(bin, c => c.charCodeAt(0)), T = new Map();
  for (let i = 0; i < P.t.length; i += 7) { const j = P.t[i]; T.has(j) || T.set(j, []); T.get(j).push(P.t.slice(i + 1, i + 7)); }
  // classes de cor gravadas por ferramentas/predios.mjs: 0–3 telha de barro, 4–5 telha queimada, 6–11 do escuro ao branco, 12 ardósia, 13 azul, 14 verde
  const TETO = [0xa04e34, 0xbb5b3b, 0xcc6e47, 0xdc8a64, 0x8f6b59, 0xb18c77, 0x716f6c, 0x8b8882, 0xa39f96, 0xbab5ab, 0xd2cec4, 0xf0ede5, 0x808890, 0x4f7fb0, 0x80a88c];
  const FERRUGEM = [0xa3705c, 0xb58269, 0xc4957c, 0xd3ab95, 0x94786a, 0xb0917e]; // telha metálica avermelhada dos galpões
  const PAR = [0xf3eee2, 0xe8dfcf, 0xe2e6e4, 0xf1e2c9, 0xddd3c6, 0xead5c3], ACENTO = [0xb5573f, 0x6f8fa6, 0xc98a4b, 0x8a6f5c, 0x4f6f84, 0xa39c92, 0x6d8a72], pega = (a, h) => a[Math.floor(h * a.length) % a.length];
  // torres com a cor conferida na rua: [x, n, raio, parede, detalhe]; as outras têm cor sorteada
  const VISTOS = [[2482.5, 1080, 6, 0xe3e5e4, 0x6f8f8a], [2493, 1021, 5, 0xa9c9b4, 0x7fa894], [2522, 938, 7, 0xe9e4e0, 0xb0664e], [2928, 716, 10, 0xe6b63c, 0x7d7358], [2921, 699, 8, 0xb9c6d4, 0x8fa3b5], [2740, 525, 10, 0xcfc9c4, 0xb8463c], [3186, 1178, 22, 0xf4f3ee, 0x5d9a86], [3191, 1265, 22, 0xf2f3f2, 0x4a7fb0], [2340, 1081, 14, 0xf6f6f4, 0x3f6fd0]], visto = (x, y) => VISTOS.find(v => Math.hypot(x - v[0], y - v[1]) < v[2]);
  const serve = D => P.n === D.R.length / 6 + D.P.length;
  const alt = j => (B[j * 2] || 0) / 4, classe = j => B[j * 2 + 1], torres = j => T.get(j) || [], barro = j => classe(j) < 6;
  const teto = (rgb, j, h, galpao) => { const c = (galpao ? FERRUGEM[classe(j)] : 0) || (TETO[classe(j)] ?? TETO[8]), f = .94 + h * .12, q = s => Math.min(255, Math.round((c >> s & 255) * f)); return rgb(q(16) << 16 | q(8) << 8 | q(0)); };
  // a altura medida inclui o telhado; casa pequena sai mais baixa na imagem, por isso o corte maior
  const andares = (H, A) => H ? H < (A < 60 ? 6.8 : 6) ? 1 : H < 9.2 ? 2 : Math.round(H / 3.05) : 0;
  // galpão: parede e subida do telhado que somam a altura medida
  const galpao = (H, w, h) => { let z = Math.min(12, 5 + Math.sqrt(w * h) * .075), dz = h > 24 ? Math.min(17, h * .26) : h * .16; if (H > 3) { dz = Math.min(dz, H * .42); z = Math.max(3.4, H - dz * .75); } return { z, dz }; };
  // prédio alto: sacadas, faixa vertical colorida, casa de máquinas e caixa-d'água; ind = torre industrial
  function torre(m, rgb, { x, y, w, h, t, z, y0 = 0, H, H2, F = 0, ind }) {
    const c = Math.cos(t), s = Math.sin(t), cx = (u, v, l, d, a, b, cor, k = 5, top = cor, kt = 5) => m.cx(x + u * c - v * s, y + u * s + v * c, l, d, t, a, b, cor, k, top, kt);
    if (ind) { const cor = rgb(pega([0xb9b4aa, 0xa9a59c, 0xc9c3b6, 0x9aa1a4], H)); cx(0, 0, w, h, y0, z, cor, 2, rgb(0x98938a)); if (w * h > 60) { cx(w * .2, 0, w * .35, h * .5, z, z + 2.6, rgb(0x8c8780), 2); cx(-w / 2 + .4, 0, 1, Math.min(3, h * .5), y0, z + 1.4, rgb(0x7f7b74), 5); } return; }
    const vista = visto(x, y), par = rgb(vista ? vista[3] : pega(PAR, H)), ac = rgb(vista ? vista[4] : pega(ACENTO, H2)), claro = rgb(0xf8f5ee), lj = rgb(0xc7c2b7), longo = w >= h, L = longo ? w : h, W = longo ? h : w, bl = (u, v, l, d, a, b, cor, k) => longo ? cx(u, v, l, d, a, b, cor, k) : cx(v, u, d, l, a, b, cor, k);
    cx(0, 0, w, h, y0, z, par, 1 + F, lj, 5 + F); cx(0, 0, w + .3, h + .3, z, z + .9, par, 5, lj); bl(0, 0, Math.min(4.2, L * .16), W + .6, y0, z + 1.5, ac);
    if (H2 < .3) { bl(0, 0, L + .5, W * .3, y0, z + 1.1, ac); }
    const n = Math.floor((z - y0) / 3); if (L > 9) for (let i = 1; i < n; i++) for (const u of L > 26 ? [-.36, -.18, .18, .36] : [-.29, .29]) for (const l of [-1, 1]) bl(u * L, l * (W / 2 + .5), Math.min(4.4, L * .2), 1.1, y0 + i * 3 - .1, y0 + i * 3 + .95, H < .5 ? claro : ac);
    bl(0, 0, Math.min(6.5, L * .34), Math.min(5.5, W * .5), z + .9, z + 3.7, par); bl(L * .06, 0, 3, 2.8, z + 3.7, z + 5.4, claro); }
  // contorno irregular alto: platibanda, casa de máquinas e, quando a cor é conhecida, faixas de janelas
  function cume(m, rgb, p, cx, cy, z) { const v = visto(cx, cy), par = rgb(v ? v[3] : 0xe4ddd0), t = Math.atan2(p[1][1] - p[0][1], p[1][0] - p[0][0]), faixa = (y0, y1, cor, f) => p.forEach((a, i) => { const b = p[(i + 1) % p.length], e = q => [cx + (q[0] - cx) * f, cy + (q[1] - cy) * f], [A, C] = [e(a), e(b)]; m.q([A[0], y0, -A[1]], [C[0], y0, -C[1]], [C[0], y1, -C[1]], [A[0], y1, -A[1]], cor, 5); });
    if (v) { faixa(0, z, par, 1.01); for (let y = 5; y < z - 2; y += 3.2) faixa(y, y + 1.4, rgb(v[4]), 1.018); } faixa(z, z + 1, par, 1.01); m.cx(cx, cy, 6, 5, t, z, z + 3, par, 5); }
  return { cume, serve, alt, classe, barro, torres, teto, andares, galpao, torre };
})();
