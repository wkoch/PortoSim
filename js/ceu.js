// ceu.js — sol e lua pela data e hora em Paranaguá, clima sorteado e iluminação noturna. Usa Mundo; app.js chama passo() e aplica().
'use strict';
const Ceu = (() => {
  const W = Mundo, U = W.uni, G = Math.PI / 180, LAT = -25.507, LON = -48.52, FUSO = 3; // horário de Brasília, UTC-3
  const mist = (a, b, t) => a + (b - a) * t, lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), suave = (a, b, x) => { const t = lim((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const cor3 = (a, b, t) => a.map((v, i) => mist(v, b[i], t));

  // ---------- posição do sol e da lua ----------
  // fórmulas de baixa precisão de Meeus (sol: erro perto de 0,01°; lua: perto de 0,5°). az é medido do norte para o leste
  function noCeu(ra, dec, d) { const tsl = (280.46062 + 360.98564737 * d + LON) * G, H = tsl - ra, f = LAT * G; const sh = Math.sin(f) * Math.sin(dec) + Math.cos(f) * Math.cos(dec) * Math.cos(H); return { h: Math.asin(sh) / G, az: ((Math.atan2(-Math.cos(dec) * Math.sin(H), Math.sin(dec) * Math.cos(f) - Math.cos(dec) * Math.cos(H) * Math.sin(f)) / G) + 360) % 360 }; }
  const ecl = (l, b, e) => [Math.atan2(Math.sin(l) * Math.cos(e) - Math.tan(b) * Math.sin(e), Math.cos(l)), Math.asin(Math.sin(b) * Math.cos(e) + Math.cos(b) * Math.sin(e) * Math.sin(l))];
  const dias = ms => ms / 86400000 - 10957.5, obl = d => (23.4393 - 3.563e-7 * d) * G; // dias desde J2000
  const lonSol = d => { const g = (357.5291 + .98560028 * d) * G; return (280.4665 + .98564736 * d + 1.9146 * Math.sin(g) + .02 * Math.sin(2 * g) - .0057) * G; };
  const sol = ms => { const d = dias(ms); return noCeu(...ecl(lonSol(d), 0, obl(d)), d); };
  const lua = ms => { const d = dias(ms), M = (134.963 + 13.064993 * d) * G, F = (93.272 + 13.22935 * d) * G, l = (218.316 + 13.176396 * d) * G + 6.289 * G * Math.sin(M), b = 5.128 * G * Math.sin(F), r = noCeu(...ecl(l, b, obl(d)), d); r.fase = (1 - Math.cos(b) * Math.cos(l - lonSol(d))) / 2; return r; };

  // ---------- relógio ----------
  const hoje = (() => { const a = new Date(Date.now() - FUSO * 36e5); return Date.UTC(a.getUTCFullYear(), a.getUTCMonth(), a.getUTCDate()); })();
  const E = { dia: hoje, epoca: 'hoje', seg: 9 * 3600, ritmo: 'sim', clima: 'auto', agora: 'limpo', nuvem: 0, chuva: 0, molhado: 0, h: 0, az: 0 };
  const instante = (seg = E.seg, dia = E.dia) => dia + seg * 1000 + FUSO * 36e5;
  function epoca(k) { const a = new Date(hoje).getUTCFullYear(); E.epoca = k; E.dia = k === 'jun' ? Date.UTC(a, 5, 21) : k === 'dez' ? Date.UTC(a, 11, 21) : hoje; }
  let memo = ''; let ef = null; // nascer, meio-dia solar e pôr do dia, em segundos
  function efemerides() { if (memo === '' + E.dia) return ef; memo = '' + E.dia; const h = s => sol(instante(s)).h + .833, corta = (a, b) => { for (let i = 0; i < 30; i++) { const m = (a + b) / 2; (h(a) > 0) === (h(m) > 0) ? a = m : b = m; } return (a + b) / 2; }; let a = 39600, b = 50400; for (let i = 0; i < 40; i++) { const p = a + (b - a) / 3, q = b - (b - a) / 3; h(p) < h(q) ? a = p : b = q; } const meio = (a + b) / 2; return ef = { nasce: corta(10800, meio), meio, poe: corta(meio, 79200) }; }

  // ---------- clima sorteado (ilustrativo: não é previsão nem estatística) ----------
  const CLIMA = { limpo: { n: 'Limpo', nuvem: 0, chuva: 0, d: [100, 200] }, nublado: { n: 'Nublado', nuvem: .6, chuva: 0, d: [40, 90] }, chuva: { n: 'Chuva', nuvem: .85, chuva: .5, d: [60, 110] }, temporal: { n: 'Temporal', nuvem: 1, chuva: 1, d: [40, 80] } };
  const SEGUE = { limpo: [['nublado', .65], ['chuva', .35]], nublado: [['chuva', .48], ['temporal', .12], ['limpo', .4]], chuva: [['nublado', .3], ['temporal', .2], ['limpo', .5]], temporal: [['chuva', .7], ['nublado', .3]] };
  let falta = 45 + Math.random() * 45, raio = 0, proxRaio = 6;
  const molha = () => CLIMA[E.agora].chuva > 0 || E.chuva > .05; // começa quando o tempo fecha e acaba com a última gota
  function sorteia() { let r = Math.random(); const [k] = SEGUE[E.agora].find(([, p]) => (r -= p) < 0) || SEGUE[E.agora][0]; E.agora = k; const [a, b] = CLIMA[k].d; falta = a + Math.random() * (b - a); }
  function clima(k) { E.clima = k; if (k === 'auto') falta = 4; else E.agora = k; }

  // ---------- pontos de luz ----------
  const L = []; { // [leste, norte, altura, raio no chão, tipo]: 0 âmbar (ruas), 1 branca (avenidas e porto), 2 sinal vermelho no alto
    const cel = new Map(), vago = (x, n, d) => { const i = Math.floor(x / d), j = Math.floor(n / d); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const q of cel.get((i + a) * 9999 + j + b) || []) if (Math.hypot(q[0] - x, q[1] - n) < d) return false; const k = i * 9999 + j; cel.has(k) ? cel.get(k).push([x, n]) : cel.set(k, [[x, n]]); return true; };
    const o = {}, LARG = [9.5, 11, 9, 8, 6.8]; W.postes = [];
    for (const v of [...W.vias].sort((a, b) => a.c - b.c)) { if (v.c > 4) continue; const r = new W.Rota(v.p), passo = v.c < 4 ? 34 : 38; let lado = 1; for (let s = Math.min(8, r.L / 2); s < r.L; s += passo) { r.em(s, o); const d = LARG[v.c] / 2 + 1, x = o.x + o.dy * d * lado, n = o.y - o.dx * d * lado; if (vago(x, n, 21)) { const t = v.c < 4 ? 1 : 0, bx = -o.dy * lado, bn = o.dx * lado; W.postes.push([x, n, bx, bn]); L.push([x + bx * 2.6, n + bn * 2.6, 8.3, t ? 24 : 20, t]); } lado = -lado; } }
    L.push(...W.luzes); for (const [x, n, h] of Porto.POSTES) L.push([x, n, h, 74, 1]);
    for (const [, [x, n]] of Porto.dados.portoes) L.push([x, n, 5, 34, 1]); for (const [x, n, r] of [...Porto.FACHADAS, ...Marcos.FACHADAS]) L.push([x, n, 0, r, 0]); L.push([...W.centroMoega, 0, 80, 1]);
  }
  // mapa de luz visto de cima: todo material consulta esta textura, então milhares de postes custam uma leitura
  { const [X0, X1, Y0, Y1] = W.lim, movel = /Android|iPhone|iPad/.test(navigator.userAgent), w = movel ? 2048 : 4096, h = Math.round(w * (Y1 - Y0) / (X1 - X0)), c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { alpha: false }), k = w / (X1 - X0); g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'lighter';
    const mancha = cor => { const s = document.createElement('canvas'); s.width = s.height = 64; const q = s.getContext('2d'), d = q.createRadialGradient(32, 32, 0, 32, 32, 32); for (const [p, a] of [[0, .85], [.2, .62], [.45, .27], [.7, .09], [1, 0]]) d.addColorStop(p, cor + a + ')'); q.fillStyle = d; q.fillRect(0, 0, 64, 64); return s; }, M = [mancha('rgba(255,0,0,'), mancha('rgba(0,255,0,')];
    for (const [x, n, , r, t] of L) if (r) g.drawImage(M[t], (x - X0 - r) * k, (Y1 - n - r) * k, r * 2 * k, r * 2 * k);
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4; U.tLuz.value = t; }
  // brilho das lâmpadas
  { const P = [], K = []; for (const [x, n, y, , t] of L) if (y) { P.push(x, y, -n); K.push(t); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('t', new THREE.Float32BufferAttribute(K, 1));
    const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uAc: U.uAc, uT: U.uT, w: W.uLarg, dpr: U.uDpr }, vertexShader: 'attribute float t;uniform float w,dpr,uT,uAc;varying vec3 c;varying float a;void main(){vec4 p=modelViewMatrix*vec4(position,1.);p.z+=2.;gl_Position=projectionMatrix*p;float s=(t>.5&&position.y>20.?9.:5.5)/w;gl_PointSize=clamp(s,2.2,34.)*dpr;a=uAc*mix(.95,.42,smoothstep(1.5,7.,w));c=t>1.5?vec3(1.,.12,.08):t>.5?vec3(.9,.96,1.):vec3(1.,.70,.36);if(t>1.5)a*=.35+.65*step(.5,fract(uT*.45+position.x*.01));}', fragmentShader: 'varying vec3 c;varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;float k=pow(1.-d,2.2);gl_FragColor=vec4(mix(c,vec3(1.),smoothstep(.55,.9,k))*k*a,1.);}' })); m.frustumCulled = false; m.renderOrder = 2; W.cena.add(m); W.brilhos = m; }
  // postes das ruas, só de perto
  { const f = W.caixas([[.22, 8.4, .22, 0, 4.2, 0, 0x7d8488], [2.7, .16, .16, 1.3, 8.3, 0, 0x7d8488], [.95, .14, .36, 2.5, 8.2, 0, 0xe9ecea]]), m = new THREE.InstancedMesh(f, W.comLuz(new THREE.MeshLambertMaterial({ vertexColors: true })), W.postes.length), a = m.instanceMatrix.array; W.postes.forEach(([x, n, bx, bn], i) => a.set([bx, 0, -bn, 0, 0, 1, 0, 0, bn, 0, bx, 0, x, 0, -n, 1], i * 16)); m.frustumCulled = false; m.visible = false; W.cena.add(m); W.hastes = m; }

  // ---------- chuva: riscos na tela, em três profundidades ----------
  const chuva = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { uT: U.uT, q: U.uChuva, uDia: U.uDia, dpr: U.uDpr }, vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `uniform float uT,q,dpr;uniform vec3 uDia;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
      float risco(vec2 p,float larg,float alt,float vel,float dens){p.x+=p.y*.16;float x=p.x/larg,i=floor(x),r=h(vec2(i,larg));float y=p.y/alt+uT*vel*(.85+.3*r)+r*17.,j=floor(y);float on=step(h(vec2(i,j)),dens);float cx=.2+.6*h(vec2(j,i));float a=1.-smoothstep(.0,.9/larg*1.3,abs(fract(x)-cx));float f=fract(y);return on*a*smoothstep(0.,.12,f)*(1.-smoothstep(.12,.42,f));}
      void main(){vec2 p=gl_FragCoord.xy/dpr;float a=risco(p,7.,120.,3.4,q*.55)*.30+risco(p+31.,13.,190.,3.1,q*.5)*.42+risco(p+77.,26.,280.,2.9,q*.42)*.55;vec3 v=uDia*vec3(.60,.68,.72);float n=q*.17;vec3 c=mix(vec3(.35,.40,.46),vec3(.92,.96,1.),uDia.g);float t=a+n*(1.-a);gl_FragColor=vec4((c*a+v*n*(1.-a))/max(t,.001),t);}` })); chuva.frustumCulled = false; chuva.renderOrder = 20; chuva.visible = false; W.cena.add(chuva);

  // ---------- passo e aplicação ----------
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, dir = new THREE.Vector3(); let ultimo = [0, 0, 0];
  function passo(dt, vel, roda) {
    if (roda && E.ritmo !== 'parado') { E.seg += E.ritmo === 'rapido' ? dt * 86400 / 180 : dt * vel; if (E.seg >= 86400) { E.seg -= 86400; if (E.epoca === 'hoje') E.dia += 86400000; } }
    if (roda && E.clima === 'auto' && (falta -= dt) < 0) sorteia();
    const a = CLIMA[E.agora], v = calmo ? 1 : dt / 7, vai = (x, y, k) => x + lim(y - x, -k, k); E.nuvem = vai(E.nuvem, a.nuvem, v); E.chuva = vai(E.chuva, E.nuvem > .4 || !a.chuva ? a.chuva : 0, v); E.molhado = vai(E.molhado, E.chuva > .05 ? 1 : 0, E.chuva > .05 ? v * 1.2 : v * .16);
    // relâmpago: clarão único e espaçado; não existe com movimento reduzido
    raio = Math.max(0, raio - dt * 2.4); if (!calmo && roda && E.agora === 'temporal' && E.chuva > .8 && (proxRaio -= dt) < 0) { raio = 1; proxRaio = 9 + Math.random() * 14; }
  }
  // devolve true quando a sombra precisa ser refeita
  function aplica() {
    const t = instante(), s = sol(t), h = s.h + (s.h > -3 ? .017 / Math.tan((s.h + 10.3 / (s.h + 5.11)) * G) * suave(-3, -1, s.h) : 0); E.h = h; E.az = s.az; const N = E.nuvem, Q = E.chuva;
    // luz direta: sol acima do horizonte, lua quando o sol já se foi
    const noite = h < -3.5, l = noite ? lua(t) : null, b = noite ? l : { h, az: s.az }, alt = Math.max(1.2, b.h) * G; dir.set(Math.sin(b.az * G) * Math.cos(alt), Math.sin(alt), -Math.cos(b.az * G) * Math.cos(alt));
    const quente = h < 7 ? cor3([1, .42, .18], [1, .74, .48], lim(h / 7)) : cor3([1, .74, .48], [1, .953, .863], lim((h - 7) / 20)); let c = noite ? [.62, .74, 1] : quente, I = noite ? .17 * l.fase * suave(0, 12, l.h) * suave(-3.5, -8, h) : Math.min(.64, .47 / Math.sin(alt)) * suave(-.9, 5, h);
    I *= 1 - .93 * suave(0, .9, N); W.sol.color.setRGB(...cor3(c, [.8, .85, .9], N * .6)); W.sol.intensity = Math.PI * I;
    const d = suave(-7, 9, h), cr = suave(-12, -1, h) * (1 - suave(0, 14, h)), A = (mist(.2, .66, d) + .09 * cr) * (1 + .12 * N * d - .16 * Q) + raio * .5 * (1 - d * .6), ceu = cor3(cor3([.42, .56, .92], [.91, .957, 1], d), [.90, .72, .68], cr * .45), chao = cor3(cor3([.26, .3, .42], [.824, .769, .659], d), [.76, .60, .50], cr * .45);
    W.ceu.color.setRGB(...cor3(ceu, [.80, .86, .90], N * d)); W.ceu.groundColor.setRGB(...cor3(chao, [.68, .69, .68], N * d)); W.ceu.intensity = Math.PI * A;
    U.uDia.value.setRGB(...cor3(cor3(cor3([.13, .19, .30], [1, 1, 1], d), [.74, .54, .54], cr * .7), cor3([.11, .15, .22], [.66, .67, .66], d), N * .85).map(x => x + raio * .25 * (1 - d)));
    W.cena.background.setRGB(...cor3(cor3([.018, .055, .085], [.059, .239, .271], d), cor3([.03, .05, .065], [.13, .24, .27], d), N));
    const pena = lim(Q * 1.2) * (1 - suave(14, 34, h)); U.uAc.value = Math.max(suave(1.5, -4, h), pena * .8);
    // janelas acesas por hora do dia: casas e comércio
    const H = E.seg / 3600, curva = P => { for (let i = 1; i < P.length; i++) if (H <= P[i][0]) return mist(P[i - 1][1], P[i][1], (H - P[i - 1][0]) / (P[i][0] - P[i - 1][0])); return 0; }; const esc = Math.max(suave(4, -4, h), pena * .55);
    U.uJan.value.set(curva([[0, .30], [1.5, .12], [4.5, .10], [6, .42], [8, .35], [17, .4], [19.5, .72], [22, .62], [24, .30]]) * esc, curva([[0, .16], [5, .14], [7, .4], [17, .75], [20, .7], [22.5, .3], [24, .16]]) * esc);
    U.uChuva.value = Q; U.uMolh.value = E.molhado; U.uNuv.value = N * (1 - N) * 3.2 * d; chuva.visible = Q > .01;
    const m = Math.hypot(dir.x - ultimo[0], dir.y - ultimo[1], dir.z - ultimo[2]) > .004; if (m) ultimo = dir.toArray(); return m;
  }
  const PONTOS = ['norte', 'nordeste', 'leste', 'sudeste', 'sul', 'sudoeste', 'oeste', 'noroeste'], ponto = a => PONTOS[Math.round(a / 45) % 8];
  const hm = s => { const m = Math.round(s / 60) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
  return { E, CLIMA, molha, dir, sol, lua, instante, efemerides, epoca, clima, passo, aplica, ponto, hm, luzes: L.length };
})();
