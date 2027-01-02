// mundo.js — desenha a cidade: terreno, vias, trilhos, prédios, navios, moega. Unidade: metro. x = leste, z = -norte, y = altura.
'use strict';
const Mundo = (() => {
  const D = window.CIDADE, U = D.u, { LA0, LO0, KX, KY } = D.ref;
  THREE.ColorManagement.enabled = false;
  const geo = (la, lo) => [(lo - LO0) * KX, (la - LA0) * KY];           // lat/lon -> metros (leste, norte)
  const paraGeo = (x, y) => [y / KY + LA0, x / KX + LO0];
  const pares = a => { const o = []; for (let i = 0; i < a.length; i += 2) o.push([a[i] * U, a[i + 1] * U]); return o; };
  let semente = 11; const rnd = () => (semente = (semente * 16807) % 2147483647) / 2147483647;
  const hash = n => { const s = Math.sin(n * 12.9898) * 43758.5453; return s - Math.floor(s); };
  const rgb = h => [(h >> 16 & 255), (h >> 8 & 255), (h & 255)];

  // ---------- construtor de malhas ----------
  class Malha {
    constructor(n = 1024) { this.n = 0; this.m = 0; this.p = new Float32Array(n * 3); this.no = new Int8Array(n * 4); this.c = new Uint8Array(n * 4); this.d = new Float32Array(n * 4); this.i = new Uint32Array(n * 2); }
    cresce(nv, ni) {
      if (this.c.length >= (this.n + nv) * 4 && this.p.length >= (this.n + nv) * 3 && this.i.length >= this.m + ni) return;
      const g = (a, t, k) => { if (a.length >= t) return a; const b = new a.constructor(Math.max(t, a.length * 2)); b.set(a); return b; };
      this.p = g(this.p, (this.n + nv) * 3); this.no = g(this.no, (this.n + nv) * 4); this.c = g(this.c, (this.n + nv) * 4); this.d = g(this.d, (this.n + nv) * 4); this.i = g(this.i, this.m + ni);
    }
    v(x, y, z, nx, ny, nz, c, u, w, l, k) { const n = this.n++, { p, no, c: co, d } = this; let i = n * 3; p[i] = x; p[i + 1] = y; p[i + 2] = z; i = n * 4; no[i] = nx * 127; no[i + 1] = ny * 127; no[i + 2] = nz * 127; co[i] = c[0]; co[i + 1] = c[1]; co[i + 2] = c[2]; co[i + 3] = 255; d[i] = u; d[i + 1] = w; d[i + 2] = l; d[i + 3] = k; return n; }
    // quadrilátero a,b,c,d anti-horário visto de fora; u = comprimento, v = altura
    q(a, b, c, d, cor, k = 0, v0 = 0, v1 = null) {
      this.cresce(4, 6); const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], e = Math.abs(d[0] - a[0]) + Math.abs(d[1] - a[1]) + Math.abs(d[2] - a[2]) < 1e-3 ? c : d, vx = e[0] - a[0], vy = e[1] - a[1], vz = e[2] - a[2];
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const L = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; nx /= L; ny /= L; nz /= L;
      const l = Math.sqrt(ux * ux + uy * uy + uz * uz), h = v1 ?? v0 + Math.sqrt(vx * vx + vy * vy + vz * vz), n = this.n;
      const { p, no, c: co, d: de } = this, X = nx * 127, Y = ny * 127, Z = nz * 127, r0 = cor[0], g0 = cor[1], b0 = cor[2]; let i = n * 3; // escrita direta: esta função roda quase um milhão de vezes ao abrir
      p[i] = a[0]; p[i + 1] = a[1]; p[i + 2] = a[2]; p[i + 3] = b[0]; p[i + 4] = b[1]; p[i + 5] = b[2]; p[i + 6] = c[0]; p[i + 7] = c[1]; p[i + 8] = c[2]; p[i + 9] = d[0]; p[i + 10] = d[1]; p[i + 11] = d[2];
      i = n * 4; for (let j = i; j < i + 16; j += 4) { no[j] = X; no[j + 1] = Y; no[j + 2] = Z; co[j] = r0; co[j + 1] = g0; co[j + 2] = b0; co[j + 3] = 255; de[j + 2] = l; de[j + 3] = k; }
      de[i] = de[i + 12] = 0; de[i + 4] = de[i + 8] = l; de[i + 1] = de[i + 5] = v0; de[i + 9] = de[i + 13] = h; this.n = n + 4;
      const I = this.i, m = this.m; I[m] = I[m + 3] = n; I[m + 1] = n + 1; I[m + 2] = I[m + 4] = n + 2; I[m + 5] = n + 3; this.m += 6;
    }
    t(a, b, c, cor, k = 0) { this.q(a, b, c, c, cor, k); }
    // caixa orientada: centro (x,norte), comprimento w, largura h, rotação t, de y0 a y1
    cx(x, n, w, h, t, y0, y1, cor, kp = 0, topo = cor, kt = 5) {
      const c = Math.cos(t), s = Math.sin(t), P = (a, b, y) => [x + a * c - b * s, y, -(n + a * s + b * c)], a = w / 2, b = h / 2;
      this.q(P(-a, -b, y0), P(a, -b, y0), P(a, -b, y1), P(-a, -b, y1), cor, kp); this.q(P(a, -b, y0), P(a, b, y0), P(a, b, y1), P(a, -b, y1), cor, kp);
      this.q(P(a, b, y0), P(-a, b, y0), P(-a, b, y1), P(a, b, y1), cor, kp); this.q(P(-a, b, y0), P(-a, -b, y0), P(-a, -b, y1), P(-a, b, y1), cor, kp);
      this.q(P(-a, -b, y1), P(a, -b, y1), P(a, b, y1), P(-a, b, y1), topo, kt);
    }
    cil(x, n, r, y0, y1, cor, topo, k = 6, N = 14, cone = 0) {
      for (let i = 0; i < N; i++) { const a = i / N * 6.2832, b = (i + 1) / N * 6.2832, A = [x + r * Math.cos(a), -(n + r * Math.sin(a))], B = [x + r * Math.cos(b), -(n + r * Math.sin(b))];
        this.q([A[0], y0, A[1]], [B[0], y0, B[1]], [B[0], y1, B[1]], [A[0], y1, A[1]], cor, k); this.t([A[0], y1, A[1]], [B[0], y1, B[1]], [x, y1 + cone, -n], topo, 5); }
    }
    poli(aneis, y, cor, k = 5) { // polígono com furos, no plano
      const V = aneis.map(r => r.map(p => new THREE.Vector2(p[0], p[1]))), T = THREE.ShapeUtils.triangulateShape(V[0], V.slice(1)), all = V.flat();
      this.cresce(all.length, T.length * 3); const b = this.n; for (const p of all) this.v(p.x, y, -p.y, 0, 1, 0, cor, p.x, p.y, 0, k);
      for (const f of T) { const [i, j, l] = f, A = all[i], B = all[j], C = all[l], s = (B.x - A.x) * (C.y - A.y) - (B.y - A.y) * (C.x - A.x); this.i.set(s > 0 ? [b + i, b + j, b + l] : [b + i, b + l, b + j], this.m); this.m += 3; }
    }
    fita(p, larg, y, cor, k, ext = 0) { // faixa contínua com juntas em esquadria
      const n = p.length; if (n < 2) return; this.cresce(n * 2, n * 6); let s = -ext; const b = this.n;
      for (let i = 0; i < n; i++) { const a = p[Math.max(0, i - 1)], c = p[Math.min(n - 1, i + 1)], q = p[i];
        let d1 = [q[0] - a[0], q[1] - a[1]], d2 = [c[0] - q[0], c[1] - q[1]]; const l1 = Math.hypot(...d1), l2 = Math.hypot(...d2); if (!l1) d1 = d2; if (!l2) d2 = d1;
        const u = v => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; }; const e1 = u(d1), e2 = u(d2); let t = u([e1[0] + e2[0], e1[1] + e2[1]]); if (!t[0] && !t[1]) t = e1;
        const m = Math.min(1.7, 1 / Math.max(.3, t[0] * e1[0] + t[1] * e1[1])), h = larg / 2 * m; if (i) s += l1; const e = i === 0 ? -ext : i === n - 1 ? ext : 0;
        const X = q[0] + t[0] * e, Y = q[1] + t[1] * e, uu = i === n - 1 ? s + ext : s; this.v(X + t[1] * h, y, -(Y - t[0] * h), 0, 1, 0, cor, uu, -1, larg, k); this.v(X - t[1] * h, y, -(Y + t[0] * h), 0, 1, 0, cor, uu, 1, larg, k);
        if (i) { const z = b + i * 2; this.i.set([z - 2, z, z + 1, z - 2, z + 1, z - 1], this.m); this.m += 6; } }
    }
    geom() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.p.subarray(0, this.n * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(this.no.subarray(0, this.n * 4), 4, true)); g.setAttribute('color', new THREE.BufferAttribute(this.c.subarray(0, this.n * 4), 4, true)); g.setAttribute('det', new THREE.BufferAttribute(this.d.subarray(0, this.n * 4), 4)); g.setIndex(new THREE.BufferAttribute(this.i.subarray(0, this.m), 1)); g.computeBoundingSphere(); return g; }
  }
  // códigos de detalhe (det.w): 1 parede casa, 2 parede galpão, 3 telha, 4 telha metálica, 5 liso, 6 tanque, 7 via c/ faixa, 8 trilho, 9 correia, 10 parede comercial, 11 contêiner, 12 vidro que acende à noite (v = semente, acima de 2 é vitrine); +16 perto da rota de caminhões, +32 perto do trilho
  const uLarg = { value: 4 }; // metros por pixel
  const [X0, X1, Y0, Y1] = D.cx, preta = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); preta.needsUpdate = true;
  // uAc lâmpadas acesas, uJan fração de janelas acesas (casas, comércio), uMolh chão molhado, uNuv sombra de nuvens, uDia tom da água; quem muda é ceu.js
  const uni = { uT: { value: 0 }, uImp: { value: 0 }, uMoeg: { value: 0 }, tLuz: { value: preta }, uLim: { value: new THREE.Vector4(X0, Y0, X1 - X0, Y1 - Y0) }, uAc: { value: 0 }, uJan: { value: new THREE.Vector2() }, uChuva: { value: 0 }, uMolh: { value: 0 }, uNuv: { value: 0 }, uDia: { value: new THREE.Color(1, 1, 1) }, uDpr: { value: 1 }, uVer: { value: new THREE.Vector2(.7, .7) } };
  const LUZ = `uniform sampler2D tLuz;uniform vec4 uLim;uniform vec2 uJan;uniform float uT,uAc,uMolh,uNuv,uChuva;
    float az(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
    float ruido(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(az(i),az(i+vec2(1,0)),f.x),mix(az(i+vec2(0,1)),az(i+vec2(1,1)),f.x),f.y);}
    vec2 mapaLuz(vec2 w){return texture2D(tLuz,(vec2(w.x,-w.y)-uLim.xy)/uLim.zw).rg;}
    vec3 lampadas(vec3 w,float ny){if(uAc<.001)return vec3(0.);vec2 g=mapaLuz(w.xz);float a=(1.-smoothstep(5.,12.,w.y))*mix(1.,.4,step(2.6,w.y)*max(ny,0.)),b=1.-smoothstep(16.,38.,w.y);return (vec3(1.,.62,.28)*g.r*a*1.2+vec3(.80,.90,1.)*g.g*b)*uAc;}
    float nuvens(vec2 w){return uNuv<.001?1.:1.-uNuv*.34*smoothstep(.42,.68,ruido(w/620.+uT*vec2(.016,.006)));}`;
  // materiais simples (árvores, veículos, postes) também recebem a luz das lâmpadas; o atributo lu marca farol (1) e lanterna (2)
  function comLuz(m, farol) { m.onBeforeCompile = s => { Object.assign(s.uniforms, uni); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;' + (farol ? 'attribute float lu;varying float vL;' : '')).replace('#include <begin_vertex>', '#include <begin_vertex>\nvec4 wL=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwL=instanceMatrix*wL;\n#endif\nvW=(modelMatrix*wL).xyz;' + (farol ? 'vL=instanceMatrix[3].y>.45?lu:0.;' : '')); // parado na vaga fica em y=.4, com o farol apagado
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;' + (farol ? 'varying float vL;' : '') + LUZ).replace('#include <color_fragment>', '#include <color_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*lampadas(vW,.4);diffuseColor.rgb*=nuvens(vW.xz);' + (farol ? 'if(vL>.5)totalEmissiveRadiance+=(vL>1.5?vec3(.95,.08,.05):vec3(1.,.96,.82))*uAc;' : '')); }; m.customProgramCacheKey = () => farol ? 'luzF' : 'luz'; return m; }
  function caixas(cx) { const P = [], N = [], C = [], F = []; for (const [w, h, d, x, y, z, c, lu = 0] of cx) { const g = new THREE.BoxGeometry(w, h, d).toNonIndexed(), p = g.attributes.position, n = g.attributes.normal, k = new THREE.Color(c); for (let i = 0; i < p.count; i++) { P.push(p.getX(i) + x, p.getY(i) + y, p.getZ(i) + z); N.push(n.getX(i), n.getY(i), n.getZ(i)); C.push(k.r, k.g, k.b); F.push(lu); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('lu', new THREE.Float32BufferAttribute(F, 1)); return g; }
  function material(extra = {}, vaz = false) { // vaz: com vãos de grade; fica à parte porque o descarte de pontos impede a placa de pular o que está coberto
    const m = new THREE.MeshLambertMaterial({ vertexColors: true, ...extra });
    m.onBeforeCompile = s => { Object.assign(s.uniforms, uni);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 det;varying vec4 vD;varying vec3 vW,vN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvD=det;vW=(modelMatrix*vec4(position,1.)).xyz;vN=normal;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vD;varying vec3 vW,vN;uniform float uImp,uMoeg;' + LUZ).replace('#include <color_fragment>', `#include <color_fragment>
        float k=floor(vD.w+.5),fl=floor(k/16.);k-=fl*16.;vec2 px=fwidth(vD.xy);float p=max(px.x,px.y);vec3 c=diffuseColor.rgb,E=vec3(0.);float mu=az(vec2(floor(vD.z*8.+.5),floor(dot(vN.xz,vW.xz)/4.+.37)));
        float borda=(1.-smoothstep(.0,.35+p,min(vD.x,vD.z-vD.x)))*(1.-smoothstep(.5,2.2,p));
        if(k<1.5&&k>.5){float f=1.-smoothstep(.35,1.3,p);vec2 g=vec2(fract(vD.x/2.9),fract(vD.y/3.));float j=step(.28,g.x)*step(g.x,.72)*step(.34,g.y)*step(g.y,.74);c=mix(c,vec3(.23,.31,.37),j*f*.85);float q=az(vec2(floor(vD.x/2.9)+mu*91.,floor(vD.y/3.)+mu*37.));vec3 lu=mix(vec3(1.,.70,.34),vec3(1.,.90,.70),fract(q*57.));E+=lu*mix(.17*uJan.x*step(mu,.8),j*step(q,uJan.x)*(.75+.35*fract(q*31.)),f);c*=1.-.22*borda;c*=1.-.18*f*(1.-smoothstep(0.,.5,vD.y));}
        else if(k>1.5&&k<2.5){float f=1.-smoothstep(.5,2.,p);c*=1.-.16*f*step(fract(vD.x/2.2),.18);float g=step(.35,fract(vD.x/24.))*step(fract(vD.x/24.),.6)*step(vD.y,5.);c=mix(c,vec3(.33,.33,.34),g*.8*(1.-smoothstep(1.5,5.,p)));c*=1.-.2*borda;vec2 r=vec2((fract(vD.x/24.)-.475)*24.,vD.y-5.4);r.y*=r.y>0.?2.2:.75;E+=c*vec3(1.,.82,.55)*exp(-dot(r,r)/9.)*1.1*uAc;}
        else if(k>2.5&&k<3.5){float f=1.-smoothstep(.3,1.1,p);c*=1.-.2*f*step(fract(vD.y/.85),.3);c*=1.-.1*f*step(fract(vD.x/1.1),.25);}
        else if(k>3.5&&k<4.5){float f=1.-smoothstep(.6,2.6,p);c*=1.-.13*f*step(fract(vD.x/3.),.16);float t=step(.8,fract(vD.x/18.));c=mix(c,vec3(.86,.87,.82),t*.28*(1.-smoothstep(2.,7.,p)));}
        else if(k>5.5&&k<6.5){float f=1.-smoothstep(.5,2.,p);c*=1.-.12*f*step(fract(vD.y/2.4),.12);}
        else if(k>6.5&&k<7.5){float f=1.-smoothstep(.25,1.4,p);float m=step(abs(vD.y),.035)*step(fract(vD.x/9.),.5);float e=step(.88,abs(vD.y))*step(abs(vD.y),.93);c=mix(c,vec3(.96,.93,.8),(m+e*.6)*f);}
        else if(k>7.5&&k<8.5){float f=1.-smoothstep(.25,1.,p);float r=step(.42,abs(vD.y))*step(abs(vD.y),.58);float d=step(fract(vD.x/1.6),.4)*step(abs(vD.y),.8);c=mix(c,vec3(.36,.29,.25),d*f*.7);c=mix(c,vec3(.82,.83,.85),r*max(f,.25));}
        else if(k>8.5&&k<9.5){float s=step(fract((vD.x-uT*26.)/16.),.5);c=mix(c,mix(vec3(.93,.70,.22),vec3(1.,.9,.55),s),uMoeg);c*=1.-.14*step(fract(vD.x/4.),.14)*(1.-smoothstep(.6,2.5,p));E+=c*.55*uMoeg*uAc;}
        else if(k>9.5&&k<10.5){float f=1.-smoothstep(.5,2.,p);float j=step(.3,fract(vD.y/3.4))*step(fract(vD.y/3.4),.75)*step(.08,fract(vD.x/2.2));c=mix(c,vec3(.25,.38,.46),j*f*.75);float q=az(vec2(floor(vD.x/2.2)+mu*91.,floor(vD.y/3.4)+mu*37.));vec3 lu=mix(vec3(1.,.84,.58),vec3(.86,.94,1.),step(.45,fract(mu*13.)));E+=lu*mix(.26*uJan.y,j*step(q,uJan.y)*(.65+.3*fract(q*31.)),f);c*=1.-.22*borda;}
        else if(k>10.5&&k<11.5){float f=1.-smoothstep(.4,1.6,p);c*=1.-.25*f*max(step(fract(vD.x/12.2),.05),step(fract(vD.y/2.6),.1));}
        else if(k>11.5&&k<12.5){float lj=step(1.5,vD.y),q=fract(vD.y*7.13);float a=step(q,mix(uJan.x,uJan.y,lj));c=mix(c,vec3(.62,.74,.82),.22*step(.5,fract(vD.x*.9+vW.y*.45)));E+=mix(vec3(1.,.72,.36),vec3(1.,.92,.74),max(lj,fract(q*57.)))*a*(.62+.3*fract(q*31.));}
        else if(k>12.5&&k<13.5){float f=1.-smoothstep(1.,5.,p);c=mix(c,vec3(.90,.91,.90),step(fract(vD.x/6.5+.1),.24)*max(f,.45));c*=1.-.12*step(fract(vD.x/1.1),.3)*(1.-smoothstep(.3,1.,p));}
        else if(k>13.5&&k<14.5){float f=1.-smoothstep(1.,5.,p);c*=1.-.2*f*step(fract(vD.x/8.),.12);c*=1.-.07*step(fract(vD.y/6.),.08)*f;}
        ${vaz ? `else if(k>14.5){float f=1.-smoothstep(.12,.5,p);float v=step(fract(vD.x/2.5),.07),h=step(fract(vD.y/.42),.3);if(f>.1){if(v<.5&&h<.5&&vD.y<vD.y+1.)discard;}else if(mod(gl_FragCoord.x+gl_FragCoord.y,3.)>.9)discard;}` : ''}
        if(uImp>.5&&fl>.5){float a=mod(fl,2.);vec3 h=a>.5?vec3(.95,.36,.16):vec3(.52,.24,.66);c=mix(c,h,.82);}
        else if(uImp>.5){c=mix(c,vec3(dot(c,vec3(.33))),.55)*1.04;}
        // chão e telhados molhados: mais escuros, com poças que refletem o céu e as lâmpadas
        float ch=max(vN.y,0.),po=uMolh<.001?0.:uMolh*ch*smoothstep(.45,.72,ruido(vW.xz/11.))*step(vW.y,1.4);c*=1.-uMolh*(.07+.16*ch);c=mix(c,vec3(.60,.67,.72),po*.30);
        if(uChuva>.02&&ch>.9)c+=.10*uChuva*step(.975,az(floor(vW.xz*1.5)+floor(uT*9.)))*(1.-smoothstep(.2,.8,p));
        totalEmissiveRadiance+=E+c*lampadas(vW,vN.y)*(1.+po*1.1);c*=nuvens(vW.xz);
        diffuseColor.rgb=c;`); };
    m.customProgramCacheKey = () => vaz ? 'detV' : 'det'; return m;
  }

  // face de costas para o sol já fica sem luz direta: não precisa consultar a sombra
  { const C = THREE.ShaderChunk, t = 'directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap'; C.lights_fragment_begin = C.lights_fragment_begin.replace(t, t.replace('receiveShadow', 'receiveShadow && dot( geometryNormal, directLight.direction ) > 0.0')); }
  const cena = new THREE.Scene(); cena.background = new THREE.Color(0x0f3d45);
  const sol = new THREE.DirectionalLight(0xfff3dc, Math.PI * .60), ceu = new THREE.HemisphereLight(0xe8f4ff, 0xd2c4a8, Math.PI * .66);
  sol.position.set(-.55, .95, .62); cena.add(sol, sol.target, ceu);
  const mat = material(), matDuplo = material({ side: THREE.DoubleSide }); mat.vaz = material({}, true); matDuplo.vaz = material({ side: THREE.DoubleSide }, true);
  // Cada malha vira pedaços que dividem os mesmos vértices: por ladrilho de 1,6 km, para desenhar só os visíveis, e por tipo, porque só as grades têm vãos.
  // Dentro do pedaço, os triângulos vão do maior para o menor: de longe, os menores que um pixel ficam de fora (alcance).
  const LAD = 1600, ladrilho = (x, z) => (Math.floor(x / LAD) + 50) * 100 + Math.floor(z / LAD) + 50, CORTE = [12, 9, 6.5, 4.5, 3.2, 2.2, 1.5, 1, 0], alcances = [], solta = function () { this.array = null; }; // a cópia da placa de vídeo basta
  const partes = (g, lod) => { const I = g.index.array, P = g.attributes.position.array, K = g.attributes.det.array, N = I.length / 3, largo = N > 12000 && g.boundingSphere.radius > 1400, M = new Map(), de = new Uint16Array(N), cl = new Uint8Array(N), l2 = CORTE.map(c => c * c);
    for (let t = 0, i = 0; t < N; t++, i += 3) { const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3, d = (p, q) => { const x = P[p] - P[q], y = P[p + 1] - P[q + 1], z = P[p + 2] - P[q + 2]; return x * x + y * y + z * z; }; const L = lod ? Math.max(d(a, b), d(b, c), d(a, c)) : 1e9; let k = 0; while (L < l2[k]) k++; cl[t] = k;
      const u = (largo ? ladrilho(P[a], P[a + 2]) * 2 : 0) + (Math.round(K[I[i] * 4 + 3]) % 16 === 15 ? 1 : 0); let m = M.get(u); if (!m) M.set(u, m = { i: M.size, n: CORTE.map(() => 0), vaz: u % 2 }); m.n[k]++; de[t] = m.i; }
    const L = [...M.values()], um = L.length === 1 && !lod; for (const m of L) { let s = 0; m.ini = m.n.map(q => { const r = s; s += q; return r; }); m.fim = m.ini.map((q, k) => (q + m.n[k]) * 3); m.ix = um ? I : new Uint32Array(s * 3); }
    if (!um) for (let t = 0, i = 0; t < N; t++, i += 3) { const m = L[de[t]], o = m.ini[cl[t]]++ * 3; m.ix[o] = I[i]; m.ix[o + 1] = I[i + 1]; m.ix[o + 2] = I[i + 2]; }
    return L.map(m => { let ge = g; if (!um) { ge = new THREE.BufferGeometry(); for (const k in g.attributes) ge.setAttribute(k, g.attributes[k]); ge.setIndex(new THREE.BufferAttribute(m.ix, 1)); let a = 1e9, b = -1e9, c = 1e9, d = -1e9, e = 1e9, f = -1e9; for (const i of m.ix) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; if (x < a) a = x; if (x > b) b = x; if (y < c) c = y; if (y > d) d = y; if (z < e) e = z; if (z > f) f = z; } ge.boundingSphere = new THREE.Sphere(new THREE.Vector3((a + b) / 2, (c + d) / 2, (e + f) / 2), Math.hypot(b - a, d - c, f - e) / 2); } if (lod) alcances.push([ge, m.fim]); ge.index.onUpload(solta); return [ge, m.vaz]; }); };
  // peças que se movem: manda à placa só as que estão em uso
  const envia = (m, n) => { m.count = n; if (n) for (const [b, k] of [[m.instanceMatrix, 16], [m.instanceColor, 3]]) { b.clearUpdateRanges(); b.addUpdateRange(0, n * k); b.needsUpdate = true; } };
  const poeMalha = (m, o = {}) => { let pai = null; const ma = o.mat || mat, g0 = m.geom(); for (const k in g0.attributes) g0.attributes[k].onUpload(solta); for (const [ge, vaz] of partes(g0, !o.em)) { const g = new THREE.Mesh(ge, vaz && ma.vaz || ma); g.receiveShadow = true; g.castShadow = !!o.sombra; g.matrixAutoUpdate = false; g.renderOrder = o.sombra ? 0 : .5; /* o chão por último: o que já está coberto nem é calculado */ if (pai) pai.add(g); else { pai = g; (o.em || cena).add(g); } } m.p = m.no = m.c = m.d = m.i = null; return pai; };
  let corteAtual = -1; const alcance = mpp => { let k = CORTE.length - 1; while (k > 0 && CORTE[k - 1] <= mpp * .6) k--; if (k === corteAtual) return; corteAtual = k; for (const [g, f] of alcances) g.setDrawRange(0, f[k]); };

  // ---------- terreno ----------
  { const t = new Malha(60000), A = a => a.map(p => p.map(pares));
    // triângulos anti-horários de um polígono com furos e interseção de dois deles
    const tris = aneis => { const V = aneis.map(r => r.map(p => new THREE.Vector2(p[0], p[1]))), L = V.flat(); return THREE.ShapeUtils.triangulateShape(V[0], V.slice(1)).map(f => { const q = f.map(i => [L[i].x, L[i].y]); if ((q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) < (q[1][1] - q[0][1]) * (q[2][0] - q[0][0])) q.reverse(); const X = q.map(v => v[0]), N = q.map(v => v[1]); q.x0 = Math.min(...X); q.x1 = Math.max(...X); q.n0 = Math.min(...N); q.n1 = Math.max(...N); return q; }); };
    const corta = (a, b) => { let r = a; for (let i = 0; i < 3 && r.length; i++) { const A = b[i], B = b[(i + 1) % 3], lado = q => (B[0] - A[0]) * (q[1] - A[1]) - (B[1] - A[1]) * (q[0] - A[0]), o = []; for (let j = 0; j < r.length; j++) { const p = r[j], q = r[(j + 1) % r.length], u = lado(p), v = lado(q); if (u >= 0) o.push(p); if (u * v < 0) { const k = u / (u - v); o.push([p[0] + k * (q[0] - p[0]), p[1] + k * (q[1] - p[1])]); } } r = o; } return r; };
    const terra = A(D.terra); for (const p of terra) { t.poli(p, 0, rgb(0xc3c795)); for (const r of p) for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length]; t.q([a[0], -7, -a[1]], [b[0], -7, -b[1]], [b[0], 0, -b[1]], [a[0], 0, -a[1]], rgb(0xa89a80), 5); } }
    for (const p of A(D.mata)) t.poli(p, .05, rgb(0x6f9f58)); for (const i of Vilas.ILHAS) t.poli([terra[i][0]], .06, rgb(0x5b9270)); { const seco = terra.flatMap(tris), pinta = (p, y, cor) => { for (const a of tris([p])) for (const b of seco) { if (a.x1 <= b.x0 || a.x0 >= b.x1 || a.n1 <= b.n0 || a.n0 >= b.n1) continue; const r = corta(a, b); for (let i = 2; i < r.length; i++) { const P = q => [q[0], y, -q[1]]; if (Math.abs((r[i - 1][0] - r[0][0]) * (r[i][1] - r[0][1]) - (r[i - 1][1] - r[0][1]) * (r[i][0] - r[0][0])) > .5) t.t(P(r[0]), P(r[i - 1]), P(r[i]), cor, 5); } } }; for (const [tp, , p, fora] of Vilas.MATAS) { pinta(p, .06, rgb(tp === 'G' ? 0x5b9270 : 0x6f9f58)); if (fora) pinta(fora, .07, rgb(0xb9c189)); } } /* só a parte em terra firme */ for (const p of A(D.mangue)) t.poli(p, .08, rgb(0x5b9270)); for (const p of A(D.urb)) t.poli(p, .11, rgb(0xd9cfbd));
    const cp = window.PORTO.patio.cont, cpx = cp.reduce((a, q) => a + q[0], 0) / cp.length, cpy = cp.reduce((a, q) => a + q[1], 0) / cp.length; for (const p of A(D.porto)) if (!Porto.dentro(p[0], cpx, cpy)) t.poli(p, .14, rgb(0xbfb9b0)); for (const p of A(D.tcp)) t.poli(p, .17, rgb(0xa9a7a5)); for (const p of A(D.grama)) t.poli(p, .19, rgb(0x93bd68));
    // base da maquete
    const f = [[X0, Y0], [X1, Y0], [X1, Y1], [X0, Y1]]; for (let i = 0; i < 4; i++) { const a = f[i], b = f[(i + 1) % 4]; [[-3, -34, 0x2b7480], [-34, -80, 0x8a7358], [-80, -170, 0x6b5744]].forEach(([y1, y0, c]) => t.q([a[0], y0, -a[1]], [b[0], y0, -b[1]], [b[0], y1, -b[1]], [a[0], y1, -a[1]], rgb(c), 5)); }
    poeMalha(t, { mat: matDuplo }); }
  const agua = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, Y1 - Y0).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: uni, vertexShader: 'varying vec2 w;void main(){w=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 w;uniform vec3 uDia;uniform vec2 uVer;${LUZ}
      void main(){float p=max(fwidth(w.x),fwidth(w.y));float g=ruido(w/900.)*.6+ruido(w/260.)*.4;vec3 c=mix(vec3(.17,.50,.56),vec3(.28,.62,.64),smoothstep(.3,.75,g));float o=ruido(vec2(w.x/26.+uT*.12,w.y/7.-uT*.05));c+=.075*smoothstep(.72,.8,o)*(1.-smoothstep(1.5,7.,p));c=mix(c,vec3(dot(c,vec3(.36))),uMolh*.35)*uDia*nuvens(w);
      c+=.09*uDia*uChuva*step(.965,az(floor(w*.9)+floor(uT*8.)))*(1.-smoothstep(.4,1.6,p));
      if(uAc>.01){vec2 t=vec2(ruido(w/5.+uT*.3)-.5,ruido(w/5.-uT*.25+9.)-.5)*16.,l=vec2(0.);for(int i=0;i<5;i++){float d=float(i);l+=mapaLuz(w-uVer*(d*d*4.5+3.)+t*(.4+d*.3))*(1.-d*.17);}c+=(vec3(1.,.62,.28)*l.r+vec3(.78,.90,1.)*l.g)*uAc*.10*(.7+.6*o);}
      gl_FragColor=vec4(c,1.);}` }));
  agua.position.y = -3; agua.renderOrder = .6; cena.add(agua);

  // ---------- vias e trilhos ----------
  const LARG = [9.5, 11, 9, 8, 6.8, 5, 7, 5], CORV = [0x63666b, 0x676a6f, 0x74767a, 0x7e7f81, 0x969088, 0xa19b92, 0x6d7075, 0xc0b6a4];
  const vias = D.vias.map(v => ({ c: v[0], n: v[1] < 0 ? '' : D.nv[v[1]], um: v[2], ponte: v[3], p: pares(v[4]) }));
  { const m = new Malha(80000); for (const v of vias) { const y = .24 + .035 * (7 - v.c); if (v.ponte) m.fita(v.p, LARG[v.c] + 2, y - .03, rgb(0xd2cdc2), 5, 1); m.fita(v.p, LARG[v.c], y, rgb(CORV[v.c]), v.c < 4 ? 7 : 5, LARG[v.c] * .45); }
    poeMalha(m, { mat: matDuplo }); }

  // ---------- rotas ----------
  class Rota { constructor(p) { this.p = p; this.s = [0]; for (let i = 1; i < p.length; i++) this.s.push(this.s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); this.L = this.s.at(-1); }
    em(s, o) { const S = this.s, P = this.p; let a = 0, b = S.length - 1; s = Math.max(0, Math.min(this.L, s)); while (b - a > 1) { const m = (a + b) >> 1; S[m] <= s ? a = m : b = m; } const l = S[b] - S[a] || 1, t = (s - S[a]) / l; o.dx = (P[b][0] - P[a][0]) / l; o.dy = (P[b][1] - P[a][1]) / l; o.x = P[a][0] + (P[b][0] - P[a][0]) * t; o.y = P[a][1] + (P[b][1] - P[a][1]) * t; return o; }
    perto(x, y) { let m = 1e18, S = 0; for (let i = 1; i < this.p.length; i++) { const a = this.p[i - 1], b = this.p[i], l = this.s[i] - this.s[i - 1] || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / l / l)), e = x - a[0] - t * (b[0] - a[0]), f = y - a[1] - t * (b[1] - a[1]), d = e * e + f * f; if (d < m) { m = d; S = this.s[i - 1] + t * l; } } return { d: Math.sqrt(m), s: S }; } }
  const rotas = {}, trens = {}; for (const k in D.rotas) rotas[k] = new Rota(pares(D.rotas[k])); for (const k in D.trens) trens[k] = new Rota(pares(D.trens[k]));
  // o traçado calculado da pera segue além da agulha e dá uma segunda volta; aqui ele termina quando fecha a primeira
  { const r = trens.pera, [x, y] = geo(-25.50583, -48.51373), ate = (a, b) => new Rota(r.p.filter((_, i) => r.s[i] >= a && r.s[i] <= b)), i = r.s.find(s => s > 3000), v = ate(i, 5200); trens.pera = ate(0, i + v.perto(x, y).s); trens.pera.agulha = ate(0, 2600).perto(x, y).s; }
  // Moegão: dentro do prédio as linhas são retas; fora dele a rota volta aos poucos ao traçado do mapa. MOEGA dá o canto e o giro do prédio
  const suave = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, MG = Porto.MOEGA, cM = Math.cos(MG.t), sM = Math.sin(MG.t), daMoega = (u, v) => [MG.o[0] + u * cM - v * sM, MG.o[1] + u * sM + v * cM], naMoega = (x, y) => [(x - MG.o[0]) * cM + (y - MG.o[1]) * sM, -(x - MG.o[0]) * sM + (y - MG.o[1]) * cM];
  { const r = trens.pera, o = {}, c = daMoega(MG.L / 2, MG.eixo), s0 = r.perto(...c).s, ag = r.agulha, p = []; for (let s = 0; s < r.L; s += 6) { r.em(s, o); let q = [o.x, o.y]; if (Math.abs(s - s0) < 220) { const [u, v] = naMoega(...q), w = 1 - suave(MG.L / 2 + 14, MG.L / 2 + 90, Math.abs(u - MG.L / 2)); q = daMoega(u, v + (MG.eixo - v) * w); } p.push(q); } p.push(r.p.at(-1)); const a = r.em(ag, {}); trens.pera = new Rota(p); trens.pera.agulha = trens.pera.perto(a.x, a.y).s; if (trens.pera.agulha > 3000) trens.pera.agulha = ag; }
  // as três linhas da pera saem da agulha, abrem até 6 m e fecham na volta
  const abrePera = s => { const r = trens.pera; return suave(r.agulha + 10, r.agulha + 190, s) * (1 - suave(r.L - 190, r.L - 10, s)); };
  const trilhosV = []; // [desativado, pontos]: trilhos como são desenhados; simulacao.js prende os trens a eles
  { const r = trens.pera, o = {}, linhas = [-1, 0, 1].map(k => { const p = []; for (let s = r.agulha; s < r.L; s += 5) { r.em(s, o); const d = k * 6 * abrePera(s); p.push([o.x - o.dy * d, o.y + o.dx * d]); } p.push(r.p.at(-1)); return p; }), vol = new Rota(r.p.filter((_, i) => r.s[i] >= r.agulha)), dn = linhas.map(p => new Rota(p));
    const encosta = q => { let m = 1e9, b = q; for (const l of dn) { const z = l.perto(...q); if (z.d < m) { m = z.d; b = l.em(z.s, {}); b = [b.x, b.y]; } } return m < 9 ? [b] : []; };
    for (const [z, a] of D.trilhos) { const R = new Rota(pares(a)), pts = []; for (let s = 0; s < R.L; s += 4) { R.em(s, o); pts.push([o.x, o.y, o.dx, o.dy]); } R.em(R.L, o); pts.push([o.x, o.y, o.dx, o.dy]); let u = null; const solta = () => { if (u && u.length > 2) trilhosV.push([z, u]); u = null; };
      for (const q of pts) { const e = vol.perto(q[0], q[1]), g = vol.em(e.s, {}), fora = !(e.d < 6 * abrePera(e.s + r.agulha) + 2.6 && Math.abs(g.dx * q[2] + g.dy * q[3]) > .9); if (fora) { if (!u) u = q === pts[0] ? [] : encosta(q); u.push([q[0], q[1]]); } else if (u) { u.push(...encosta(q)); solta(); } } solta(); }
    for (const p of linhas) trilhosV.push([0, p]); }
  { const m = new Malha(60000); for (const [z, p] of trilhosV) m.fita(p, 3.4, z ? .52 : .56, rgb(z ? 0x9c9286 : 0x857a70), z ? 5 : 8); poeMalha(m, { mat: matDuplo }); }
  // os caminhões do cais entram pelos Portões 3, 4 e 5 (figuras 35 e 36 do PDZ)
  { const G = n => window.PORTO.portoes.find(p => p[0] === n)[1], ate = (r, x, y) => { const s = r.perto(x, y).s; return r.p.filter((_, i) => r.s[i] < s - 4); }, p3 = G('Portão 3'), p4 = G('Portão 4'), p5 = G('Portão 5'), g = rotas.g212.p;
    rotas.g204 = new Rota([...ate(rotas.g208, p3[0] - 14, p3[1] - 6), [p3[0] - 12, p3[1] - 5.5], [p3[0] - 2, p3[1] - 4.5], ...Porto.pista('Portão 3'), [p3[0] + 12, 2503]]);
    rotas.g208 = new Rota([...ate(rotas.g208, 2137, 2363), [2139, 2366], ...Porto.pista('Portão 4'), [p4[0] + 4, 2467]]);
    rotas.g212 = new Rota([...ate(rotas.g212, 2600.5, 2446.4), [p5[0] - 13, p5[1] - 20], ...Porto.pista('Portão 5'), [p5[0] - 8, p5[1] + 60]]); }

  // ---------- edificações ----------
  // grade de proximidade às rotas de caminhões e aos trilhos (impacto na cidade)
  const G = 25, gw = Math.ceil((X1 - X0) / G), gh = Math.ceil((Y1 - Y0) / G), prox = new Uint8Array(gw * gh);
  const marca = (p, bit, R) => { for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 20) || 1; for (let k = 0; k <= n; k++) { const x = a[0] + (b[0] - a[0]) * k / n, y = a[1] + (b[1] - a[1]) * k / n, r = Math.ceil(R / G), ci = Math.floor((x - X0) / G), cj = Math.floor((y - Y0) / G); for (let j = -r; j <= r; j++) for (let q = -r; q <= r; q++) { const I = ci + q, J = cj + j; if (I < 0 || J < 0 || I >= gw || J >= gh) continue; if (Math.hypot(X0 + (I + .5) * G - x, Y0 + (J + .5) * G - y) <= R) prox[J * gw + I] |= bit; } } } };
  for (const k of ['chegada', 'corredor', 'volta', 'tcp']) marca(rotas[k].p, 1, 100); for (const k in trens) marca(trens[k].p, 2, 100);
  const flag = (x, y) => { const i = Math.floor((x - X0) / G), j = Math.floor((y - Y0) / G); return i < 0 || j < 0 || i >= gw || j >= gh ? 0 : prox[j * gw + i]; };
  const TELHA = [0xc8693f, 0xbd5f3c, 0xd37c52, 0xb0563b, 0xc97550].map(rgb), FIBRO = [0xb0aca2, 0x9b9991, 0xc4bfb3].map(rgb), PAREDE = [0xf2ebdd, 0xf6efe0, 0xeadfc8, 0xdfe6e2, 0xf0dfc2, 0xe3d6d0, 0xdce4ea].map(rgb), COLON = [0xf3cf6b, 0x8fc0cf, 0xe9a78f, 0xf5efe2, 0xa8c79b, 0xe8bd7f].map(rgb), GALP = [0xc3a68f, 0xb0978a, 0xa89d95, 0xcdb59d, 0x9c9590, 0xbca191].map(rgb), PGALP = [0xd8cfc3, 0xc9c0b4, 0xe2dbd0].map(rgb);
  const AZULP = rgb(0x2f5ea8), LARANJA = rgb(0xdf8a3a), POEIRA = [0x8b8177, 0x9a8c7d, 0x7a736b, 0xa39685, 0x8f8d84, 0xb0a698].map(rgb), TFAIXA = [0xb9ad8e, 0xc6bda6, 0xaea489, 0xd9d6cc].map(rgb);
  const esc = (a, h) => a[Math.floor(h * a.length) % a.length];
  const QX = 7, QY = 5, lotes = Array.from({ length: QX * QY }, () => new Malha(30000)), lote = (x, y) => lotes[Math.min(QY - 1, Math.max(0, Math.floor((y - Y0) / (Y1 - Y0) * QY))) * QX + Math.min(QX - 1, Math.max(0, Math.floor((x - X0) / (X1 - X0) * QX)))];
  const hist = geo(-25.5207, -48.5075), noCentro = (x, y, k) => k === 3 && Math.hypot(x - hist[0], y - hist[1]) < 780 ? 2 : k; // no centro, prédio grande é comércio, não galpão
  const conta = { total: 0, casas: 0, cam: 0, tr: 0, ambos: 0 };
  const centroMoega = daMoega(MG.L / 2, MG.eixo), tMoega = MG.t;
  const conferir = (x, y, A, k) => { conta.total++; const f = flag(x, y); if (k !== 3 && k !== 4 && A < 700) { conta.casas++; if (f & 1) conta.cam++; if (f & 2) conta.tr++; if (f === 3) conta.ambos++; return f * 16; } return 0; };
  Porto.ajusta(D); Casario.prepara(D, vias, Marcos.zona); const nR = D.R.length / 6, medido = Predios.serve(D); if (!medido) console.warn('dados/predios.js não corresponde a cidade.js: rode ferramentas/predios.mjs');
  const po = (x, y, A, h, c) => A > 110 && Faixa.zona(x, y) ? POEIRA[Math.floor(h * 97) % POEIRA.length] : c; // cobertura escurecida pelo pó nos terminais
  const altM = j => medido ? Predios.alt(j) : 0, corM = (j, h, senao, g) => medido ? Predios.teto(rgb, j, h, g) : senao;
  const pertoTanque = (x, y, r) => { for (let i = 0; i < D.Tq.length; i += 4) { const a = D.Tq[i] * U - x, b = D.Tq[i + 1] * U - y, q = r + D.Tq[i + 2] * U; if (a * a + b * b < q * q) return true; } return false; };
  const industria = D.porto.map(p => pares(p[0])).map(p => { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const [x, y] of p) { a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, y); d = Math.max(d, y); } return [a, b, c, d, p]; }), naIndustria = (x, y) => y > 1250 && x < 2300 || y > 1700 || x < -1000 && y < -500 || x > -1010 && x < -300 && y > -2040 && y < -1500 || pertoTanque(x, y, 70) || industria.some(([a, b, c, d, p]) => x > a && x < b && y > c && y < d && Porto.dentro(p, x, y));
  const praia = D.terra.map(p => pares(p[0])), naPraia = praia.map(Porto.porFaixas), firme = (x, n) => naPraia.some(f => f(x, n)); // terra firme, para as árvores de quintal
  Quadras.prepara(D, vias, (x, y) => Faixa.zona(x, y) || Porto.naFaixa(x, y) || industria.some(([a, b, c, d, p]) => x > a && x < b && y > c && y < d && Porto.dentro(p, x, y)) || pertoTanque(x, y, 45));
  const altZ = (x, y, j) => { const z = Marcos.zona(x, y); return z === 7 ? Math.min(7.6, altM(j)) : z === 9 ? Math.min(8.6, altM(j)) : altM(j); }; // na ilha e no Palmital só há casas e sobrados: medida maior é copa de árvore
  const torres = (j, F) => { if (medido) for (const [a, b, c, d, t, z] of Predios.torres(j)) { const x = a * U, y = b * U; if (Porto.cede(x, y) || Marcos.cede(x, y) || Marcos.zona(x, y) > 6 || c * d * U * U < 250 && Quadras.bairro(x, y)) continue; Predios.torre(lote(x, y), rgb, { x, y, w: c * U, h: d * U, t: t / 100, z: z / 4, H: hash(j + 5.7), H2: hash(j + 9.1), F, ind: naIndustria(x, y) }); } };
  const silos = (x, y, A) => A > 600 && A < 1150 && x > -1010 && x < -440 && y > -2040 && y < -1640; // terminal de grãos ao lado da ferrovia: silos de concreto com topo em cone
  for (let i = 0, R = D.R; i < R.length; i += 6) {
    const x = R[i] * U, y = R[i + 1] * U, w = R[i + 2] * U, h = R[i + 3] * U, t = R[i + 4] / 100, k = noCentro(x, y, R[i + 5]), A = w * h, H = hash(i + 1), H2 = hash(i + 7.3), H3 = hash(i + 3.1), m = lote(x, y), j = i / 6, alt = A < 250 && k !== 3 && k !== 4 && Quadras.bairro(x, y) ? Math.min(8.6, altM(j)) : altZ(x, y, j)
   
    if (Porto.cede(x, y) || Math.hypot(x - centroMoega[0], y - centroMoega[1]) < 48) continue; // cede lugar às construções de porto.js e marcos.js
    const F = conferir(x, y, A, k); if (Marcos.cede(x, y)) continue; const c = Math.cos(t), s = Math.sin(t), a = w / 2, b = h / 2, P = (p, q, z) => [x + p * c - q * s, z, -(y + p * s + q * c)];
    const paredes = (z, cor, kp, o = 0) => { m.q(P(-a, -b, o), P(a, -b, o), P(a, -b, z), P(-a, -b, z), cor, kp); m.q(P(a, -b, o), P(a, b, o), P(a, b, z), P(a, -b, z), cor, kp); m.q(P(a, b, o), P(-a, b, o), P(-a, b, z), P(a, b, z), cor, kp); m.q(P(-a, b, o), P(-a, -b, o), P(-a, -b, z), P(-a, b, z), cor, kp); };
    const duasAguas = (z, dz, cor, kt, cp, kp) => { const e = .25; m.q(P(-a - e, -b - e, z), P(a + e, -b - e, z), P(a + e, 0, z + dz), P(-a - e, 0, z + dz), cor, kt); m.q(P(a + e, b + e, z), P(-a - e, b + e, z), P(-a - e, 0, z + dz), P(a + e, 0, z + dz), cor, kt); m.t(P(a, -b, z), P(a, b, z), P(a, 0, z + dz), cp, kp); m.t(P(-a, b, z), P(-a, -b, z), P(-a, 0, z + dz), cp, kp); };
    if (alt && silos(x, y, A) && Math.abs(x + 664) > 20) { const r = Math.min(w, h) * .49; m.cil(x, y, r, 0, 38, rgb(0xcdc5b6), rgb(0xb3aa9a), 6, 18, r * .55); m.cx(x, y, 4, 4, t, 38 + r * .5, 43 + r * .5, rgb(0x9d978c), 2); continue; }
    if (alt > 6 && k !== 3 && A > 60 && Math.max(w, h) < Math.min(w, h) * 1.22 && pertoTanque(x, y, 45)) { const r = Math.min(w, h) * .5; m.cil(x, y, r, 0, Math.min(26, alt), rgb(0xf3f1ec), rgb(0xdedbd4), 6, r > 8 ? 18 : 12, r * .16); continue; } // tanque que o mapa não marca como tanque
    const baixo = Casario.baixo(x, y, alt), n = Predios.andares(alt, A); if (!baixo) torres(j, F); if (!baixo && k !== 3 && k !== 4 && k !== 6 && !(A > 1100 && alt < 24) && (alt > 14 || n > 3 && A > 90)) { Predios.torre(m, rgb, { x, y, w, h, t, z: Math.max(9.2, alt), H, H2, F, ind: naIndustria(x, y) }); continue; }
    if ((k === 7 || baixo && k !== 4 && k !== 6) && Casario.casa(m, { x, y, w, h, t, F, j, n, telha: q => corM(j, q, esc(TELHA, q)) })) continue;
    if (Marcos.desenha(m, { x, y, w, h, t, k, F, H, H2, H3, A, P, i, j, n, alt, medido })) continue;
    if ((k === 0 || k === 7) && Quadras.casa(m, { x, y, w, h, t, F, id: j, j, alt: alt || 4, barro: medido ? Predios.barro(j) : H < .6, telha: q => corM(j, q, esc(H < .6 ? TELHA : FIBRO, q)) })) continue;
    if (k === 3) { // galpão: arqueado quando largo, como nos terminais
      const fx = Porto.naFaixa(x, y), { z, dz: subida } = Predios.galpao(alt, w, h), cor = fx ? esc(TFAIXA, H) : Faixa.zona(x, y) ? esc(POEIRA, H) : corM(j, H, esc(GALP, H), true), cp = fx ? AZULP : esc(PGALP, H2); if (fx) { paredes(z * .7, AZULP, 2); paredes(z, LARANJA, 5, z * .7); } else paredes(z, cp, 2);
      if (h > 24) { const N = 6, dz = subida, arc = j => { const q = j / N * Math.PI; return [-Math.cos(q) * (b + .6), z + Math.sin(q) ** .8 * dz]; }; for (let j = 0; j < N; j++) { const [q0, z0] = arc(j), [q1, z1] = arc(j + 1); m.q(P(-a - .6, q0, z0), P(a + .6, q0, z0), P(a + .6, q1, z1), P(-a - .6, q1, z1), cor, 4); m.q(P(a, q0, z), P(a, q1, z), P(a, q1, z1), P(a, q0, z0), cp, 2); m.q(P(-a, q1, z), P(-a, q0, z), P(-a, q0, z0), P(-a, q1, z1), cp, 2); } m.cx(x, y, w * .96, 2.6, t, z + dz - .5, z + dz + 2, rgb(0x8f8780), 5); }
      else duasAguas(z, subida, cor, 4, cp, 2);
    } else if (k === 4) { m.cx(x, y, w, h, t, 0, 32, rgb(0xcfc6b8), 2); }
    else if (k === 2) { const z = alt ? Math.max(3.4, alt) : A > 1500 ? 9 : 3.6 + 3.4 * Math.floor(H * 3); if (medido && A < 1500 && n < 3 && (Predios.barro(j) || H3 < .45)) { const zp = Math.max(3.2, z - Math.min(2.6, h * .12)); paredes(zp, esc(PAREDE, H2), 10 + F); duasAguas(zp, Math.min(3.2, h * .16), corM(j, H), 3 + F, esc(PAREDE, H2), 5 + F); continue; } Casario.vestir(m, Casario.cantos(x, y, w, h, t), z, F, j, true); m.cx(x, y, w, h, t, 0, z, esc(PAREDE, H2), 10 + F, po(x, y, A, H, corM(j, H, rgb(H3 < .5 ? 0xc9c4ba : 0xb4aea3))), 5 + F); if (A > 500) m.cx(x + w * .2 * c, y + w * .2 * s, 6, 5, t, z, z + 2.4, rgb(0xd8d3c8), 5); }
    else if (k === 6) { const z = 8; paredes(z, rgb(0xf7f2e6), 1 + F); duasAguas(z, Math.min(6, h * .4), rgb(0xb9573a), 3 + F, rgb(0xf7f2e6), 5); m.cx(x + (a - 2.5) * c, y + (a - 2.5) * s, 5, 5, t, 0, 19, rgb(0xfaf5ea), 1, rgb(0xb9573a)); }
    else { const col = k === 7, z = n ? n > 1 ? n * 3.05 : A < 60 ? 2.8 : 3.2 : A < 60 ? 2.9 : col ? (H3 < .55 ? 6.4 : 3.8) : H3 < .16 ? 6.1 : 3.2, laje = medido ? n > 2 || !Predios.barro(j) && Predios.classe(j) > 8 && A > 80 && H > .6 : H > .93, cp = esc(col ? COLON : PAREDE, H2), cor = po(x, y, A, H, corM(j, H2 * 7 % 1, laje ? rgb(0xcfc9bd) : H < (col ? .85 : .6) ? esc(TELHA, H2 * 7 % 1) : esc(FIBRO, H2 * 5 % 1))); if (laje) m.cx(x, y, w, h, t, 0, z + .5, cp, 1 + F, cor, 5 + F); else { paredes(z, cp, 1 + F); duasAguas(z, Math.min(3.1, h * .2), cor, 3 + F, cp, 5 + F); } }
  }
  D.P.forEach(([k0, r], i) => { const p = pares(r); let A = 0, cx = 0, cy = 0; for (let j = 0; j < p.length; j++) { const a = p[j], b = p[(j + 1) % p.length]; A += a[0] * b[1] - b[0] * a[1]; cx += a[0]; cy += a[1]; } if (A < 0) p.reverse(); A = Math.abs(A / 2); cx /= p.length; cy /= p.length; const k = noCentro(cx, cy, k0); if (Porto.cede(cx, cy) || Math.hypot(cx - centroMoega[0], cy - centroMoega[1]) < 48) return;
    const F = conferir(cx, cy, A, k); if (Marcos.cede(cx, cy)) return; const j0 = nR + i, alt = altZ(cx, cy, j0); if (Casario.baixo(cx, cy, alt) && Casario.contorno(lote(cx, cy), p, F, -1 - i, Predios.andares(alt, A), q => corM(j0, q, esc(TELHA, q)))) return; torres(j0, F); if (Marcos.zona(cx, cy) === 7 && k !== 3) { Marcos.ilhota(lote(cx, cy), p, A, F, alt, hash(i + 91), hash(i + 33), corM(j0, hash(i + 91), esc(FIBRO, hash(i + 33))), medido && Predios.barro(j0)); return; } const H = hash(i + 91), H2 = hash(i + 33), z = alt ? Math.max(3, alt) : k === 3 ? Math.min(13, 6 + Math.sqrt(A) * .07) : k === 2 ? 4 + 3.4 * Math.floor(H * 2.6) : k === 7 && H > .5 ? 6.4 : 3.4, m = lote(cx, cy), cp = k === 3 ? esc(PGALP, H2) : esc(k === 7 ? COLON : PAREDE, H2), kp = k === 3 ? 2 : k === 2 ? 10 : 1;
    if ((k === 0 || k === 7 || k === 2 && A < 900 && alt < 10) && Quadras.bloco(m, p, { x: cx, y: cy, A, F, i, id: i * 3.3 + 50021, alt: Math.min(8.6, alt || 4), barro: medido ? Predios.barro(j0) : H < .55, telha: q => corM(j0, q, esc(TELHA, q)) })) return;
    for (let j = 0; j < p.length; j++) { const a = p[j], b = p[(j + 1) % p.length]; m.q([a[0], 0, -a[1]], [b[0], 0, -b[1]], [b[0], z, -b[1]], [a[0], z, -a[1]], cp, kp + F); } if (k === 7 || k === 2) Casario.vestir(m, p, z, F, -1 - i, k === 2); m.poli([p], z, Faixa.zona(cx, cy) ? esc(POEIRA, H) : corM(j0, H, k === 3 ? esc(GALP, H) : k === 2 ? rgb(0xc4beb3) : H < .55 ? esc(TELHA, H2) : esc(FIBRO, H2), k === 3), (k === 3 ? 4 : 5) + F); if (k !== 3 && alt > 14 && !naIndustria(cx, cy)) Predios.cume(m, rgb, p, cx, cy, z); });
  for (let i = 0; i < D.Tq.length; i += 4) { const x = D.Tq[i] * U, y = D.Tq[i + 1] * U, r = D.Tq[i + 2] * U, s = D.Tq[i + 3], q = Porto.noSilo(x, y), pg = Faixa.poeira(x, y); lote(x, y).cil(x, y, r, 0, q ? (r > 12 ? 40 : 22) : s ? 24 : Math.min(14, 6 + r * .55), rgb(pg ? 0xa3988a : q ? (r > 12 ? 0xcbbf9f : 0xa9a79e) : s ? 0xc6b9a8 : 0xf3f1ec), rgb(pg ? 0x85786b : q ? 0xb3a88c : s ? 0xa89a8b : 0xdedbd4), 6, r > 8 ? 18 : 12, r * (q ? .4 : .16)); }

  // ---------- contêineres do TCP ----------
  const CONT = [0xc9472f, 0x2f6fa8, 0xe8e4da, 0xd98a2b, 0x2f8b6d, 0x8d3a35, 0xe8e4da, 0x5b7f9e].map(rgb);

  // ---------- cais: píeres, navios, guindastes, carregadores ----------
  const cais = new Rota([geo(-25.5019, -48.5254), geo(-25.5028, -48.5146), geo(-25.4997, -48.4923)]); const o = {};
  const porto = new Malha(60000);
  const naLon = lo => { const x = (lo - LO0) * KX; let s = 0; for (let i = 0; i < cais.L; i += 4) if (cais.em(i, o).x <= x) s = i; return s; };
  const PIER = [[[-25.5057, -48.5401], [-25.50002, -48.5439], 9], [[-25.49995, -48.5436], [-25.50012, -48.5468], 24], [[-25.5046, -48.5346], [-25.5025, -48.5350], 9], [[-25.50235, -48.5343], [-25.50255, -48.5366], 20], [[-25.5039, -48.5315], [-25.5031, -48.5314], 6]];
  for (const [a, b, w] of PIER) { const A = geo(...a), B = geo(...b); porto.cx((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, Math.hypot(B[0] - A[0], B[1] - A[1]), w, Math.atan2(B[1] - A[1], B[0] - A[0]), -5, .8, rgb(0x9d958a), 5, rgb(0xcac4b8)); }
  const luzes = []; // [leste, norte, altura, raio no chão, tipo], lidas por ceu.js
  function navio(m, x, n, t, L, B, casco, tipo) { const c = Math.cos(t), s = Math.sin(t), P = (u, v, y) => [x + u * c - v * s, y, -(n + u * s + v * c)], a = L / 2, b = B / 2, z = 7.5, F = [[-a, -b * .75], [a * .72, -b], [a * .9, -b * .6], [a, 0], [a * .9, b * .6], [a * .72, b], [-a, b * .75]], cr = rgb(casco), ve = rgb(0x8e2f26);
    for (let i = 0; i < 7; i++) { const p = F[i], q = F[(i + 1) % 7]; m.q(P(...p, -3), P(...q, -3), P(...q, 0), P(...p, 0), ve, 5); m.q(P(...p, 0), P(...q, 0), P(...q, z), P(...p, z), cr, 5); }
    m.poli([F.map(([u, v]) => { const p = P(u, v, 0); return [p[0], -p[2]]; })], z, rgb(tipo === 'c' ? 0x7b6a5e : 0xb5573f));
    const lz = (u, y, r, tp) => luzes.push([x + u * c, n + u * s, y, r, tp]); for (const f of [.2, .42, .64, .86]) lz(-a + L * f, tipo === 'c' ? 20 : 17, B * 1.1, 1); lz(-a + L * .07, 27, 0, 2); lz(a * .93, 12, 0, 1);
    const cx = (u, v, w, h, y0, y1, cor, k = 5, top) => m.cx(x + u * c - v * s, n + u * s + v * c, w, h, t, y0, y1, rgb(cor), k, rgb(top ?? cor));
    cx(-a + L * .07, 0, L * .075, B * .8, z, z + 15, 0xf4f1ea, 1); cx(-a + L * .075, 0, L * .04, B * .98, z + 15, z + 18, 0xf4f1ea, 10); cx(-a + L * .025, 0, 6, 5, z, z + 17, casco === 0x23384a ? 0xd98a2b : 0x2c5a78);
    if (tipo === 'g') { const N = 7; for (let i = 0; i < N; i++) { const u = -a + L * (.2 + .092 * i); cx(u, 0, L * .068, B * .62, z, z + 2, 0xd8cdb8); if (i % 2) cx(u - L * .046, 0, 2.4, 2.4, z, z + 15, 0xe9b43c); } }
    if (tipo === 'c') for (let i = 0; i < 13; i++) for (let j = 0; j < 8; j++) { const h = 2 + Math.floor(rnd() * 4); m.cx(x + (-a + L * (.17 + .055 * i)) * c - ((j - 3.5) * B * .117) * s, n + (-a + L * (.17 + .055 * i)) * s + ((j - 3.5) * B * .117) * c, 12.4, B * .11, t, z, z + h * 2.6, esc(CONT, rnd()), 11, esc(CONT, rnd())); }
    if (tipo === 't') { cx(L * .08, 0, L * .66, 1.6, z, z + 2, 0xdad6cc); for (let i = 0; i < 6; i++) cx(-a + L * (.24 + .11 * i), 0, 3, B * .7, z, z + 1.2, 0xcfcabf); } }
  const BERCOS = { 202: -48.5243, 204: -48.5218, 206: -48.5190, 208: -48.5162, 209: -48.5133, 211: -48.5107, 212: -48.5083, 213: -48.5059, 214: -48.5035 };
  // os navios dos berços e os portêineres do TCP se movem: ver operacao.js
  { const a = geo(-25.49970, -48.5449), b = geo(-25.50205, -48.5355), c = geo(-25.50030, -48.5458); navio(porto, a[0], a[1] + 6, 3.2, 185, 28, 0x3a4048, 'g'); navio(porto, b[0], b[1] + 4, 3.24, 175, 28, 0xb8432f, 't'); navio(porto, ...geo(-25.4955, -48.5120), .15, 205, 32, 0xd2603a, 'g'); navio(porto, ...geo(-25.4949, -48.5330), .1, 190, 30, 0x2f6f73, 'g'); }
  for (let x = 3410; x < 4250; x += 62) { cais.em(naLon(x / KX + LO0), o); luzes.push([o.x + o.dy * 12, o.y - o.dx * 12, 0, 46, 1]); } // refletores dos portêineres
  for (let x = 1040; x < 4290; x += 62) { cais.em(naLon(x / KX + LO0), o); luzes.push([o.x - o.dy * 20, o.y + o.dx * 20, 0, 50, 1]); } // convés dos navios atracados

  // galerias elevadas: trecho [a,b] com apoios
  const trechos = trilhosV.flatMap(([, q]) => q.slice(1).map((w, j) => [q[j], w]));
  function galeria(m, pts, y, larg, cor, k = 4) { const porto = m; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], ya = Array.isArray(y) ? y[i - 1] : y, yb = Array.isArray(y) ? y[i] : y, L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dy = (b[1] - a[1]) / L, h = larg / 2, H = larg * .85, P = (s, v, z) => [a[0] + dx * s - dy * v, ya + (yb - ya) * s / L + z, -(a[1] + dy * s + dx * v)], c = rgb(cor);
      m.q(P(0, -h, 0), P(L, -h, 0), P(L, -h, H), P(0, -h, H), c, k); m.q(P(L, h, 0), P(0, h, 0), P(0, h, H), P(L, h, H), c, k); m.q(P(0, -h, H), P(L, -h, H), P(L, h, H), P(0, h, H), c, k); m.q(P(L, -h, 0), P(L, h, 0), P(L, h, H), P(L, -h, H), c, 5); m.q(P(0, h, 0), P(0, -h, 0), P(0, -h, H), P(0, h, H), c, 5);
      const pertos = trechos.filter(([A, w]) => Math.min(A[0], w[0]) < Math.max(a[0], b[0]) + 50 && Math.max(A[0], w[0]) > Math.min(a[0], b[0]) - 50 && Math.min(A[1], w[1]) < Math.max(a[1], b[1]) + 50 && Math.max(A[1], w[1]) > Math.min(a[1], b[1]) - 50);
      for (let s0 = 14; s0 < L - 6; s0 += 34) { const livre = s => pertos.every(([A, w]) => { const X = a[0] + dx * s, N = a[1] + dy * s, vx = w[0] - A[0], vy = w[1] - A[1]; if (Math.abs(X - A[0]) > 40 || Math.abs(N - A[1]) > 40) return true; const k = Math.max(0, Math.min(1, ((X - A[0]) * vx + (N - A[1]) * vy) / (vx * vx + vy * vy || 1))); return Math.hypot(X - A[0] - k * vx, N - A[1] - k * vy) > 3.4; }), s = [0, 2, -2, 4, -4, 6, -6, 8, -8, 10, -10, 12, -12].map(k => s0 + k).find(k => k > 5 && k < L - 5 && livre(k)); if (s === undefined) continue; const z = ya + (yb - ya) * s / L; porto.cx(a[0] + dx * s, a[1] + dy * s, 1.6, larg * .9, Math.atan2(dy, dx), 0, z, rgb(0x8c8881), 5); } } }
  poeMalha(porto, { sombra: true });

  // ---------- arquitetura do porto (porto.js) ----------
  const moegao = new THREE.Group(); cena.add(moegao);
  const obra = Porto.monta({ Malha, rgb, hash, poeMalha, matDuplo, galeria, cena, moegao, trens, rotas, vias, Rota, D, pares, uLarg, lote, lim: [X0, X1, Y0, Y1], centro: centroMoega, tMoega, cont: h => esc(CONT, h % 1), cumeeira: (x, y) => { const f = Faixa.cumeeira(x, y); let m = f[3], r = f; for (let i = 0, R = D.R; i < R.length; i += 6) { if (R[i + 5] !== 3 || R[i + 2] * R[i + 3] * U * U < 1200) continue; const X = R[i] * U, Y = R[i + 1] * U; if (Porto.cede(X, Y)) continue; const w = R[i + 2] * U, h = R[i + 3] * U, t = R[i + 4] / 100, c = Math.cos(t), s = Math.sin(t), a = Math.max(3 - w / 2, Math.min(w / 2 - 3, (x - X) * c + (y - Y) * s)), px = X + a * c, py = Y + a * s, d = Math.hypot(px - x, py - y); if (d < m) { m = d; const g = Predios.galpao(altM(i / 6), w, h); r = [px, py, g.z + g.dz + (h > 24 ? 1.6 : 0)]; } } return r; }, nCais: x => { let a = 0, b = cais.L; while (b - a > 1) { const q = (a + b) / 2; cais.em(q, o).x < x ? a = q : b = q; } return o.y; } });
  const bairros = Marcos.monta({ Malha, rgb, Rota, poeMalha, matDuplo, D, vias, luzes });
  const PORTOES = window.PORTO.portoes.map(([n, [x, y]]) => [n, ...paraGeo(x, y)]), TORRES = Porto.RAMO.filter(r => r[3]).map(r => [r[3], ...paraGeo(r[1], r[2])]);

  // ---------- vagas do pátio ----------
  const vagas = []; for (const f of D.faixas) { const r = new Rota(pares(f)); for (let s = 5; s < r.L - 4; s += 5.4) for (const l of [-1, 1]) { r.em(s, o); const a = Math.atan2(o.dy, o.dx) + l * 1.12; vagas.push([o.x - o.dy * l * 11.5, o.y + o.dx * l * 11.5, Math.cos(a), Math.sin(a)]); } }
  { const v = vagas.filter(Porto.vagaLivre); vagas.length = 0; vagas.push(...v); }
  { const p = 1000 / vagas.length; let k = 0; const u = vagas.filter(() => { k += p; if (k > .999999) { k -= 1; return true; } return false; }); vagas.length = 0; vagas.push(...u.slice(0, 1000)); }

  const malhasPredios = lotes.map(m => m.n && poeMalha(m, { sombra: true }));
  // ---------- árvores ----------
  const arvores = [], copaLonge = new THREE.OctahedronGeometry(1.12, 0), copaG = new THREE.IcosahedronGeometry(1, 0), // de longe, quando a copa tem poucos pixels, basta a forma simples
    arvoresDe = longe => { for (const a of arvores) a.geometry = longe ? copaLonge : copaG; }, copaM = comLuz(new THREE.MeshLambertMaterial({ flatShading: true }));
  { const T = []; for (let i = 0; i < D.arv.length; i += 3) if (!Porto.dentro(window.PORTO.patio.cont, D.arv[i] * U, D.arv[i + 1] * U) && !Marcos.semArvore(D.arv[i] * U, D.arv[i + 1] * U)) T.push([D.arv[i] * U, D.arv[i + 1] * U, D.arv[i + 2]]); { const seg = new Map(), q = u => Math.floor(u / 60); for (const v of vias) if (v.c < 5) for (let i = 1; i < v.p.length; i++) { const a = v.p[i - 1], b = v.p[i], s = [a, b, LARG[v.c] / 2 + 1.2]; for (let X = q(Math.min(a[0], b[0]) - 9); X <= q(Math.max(a[0], b[0]) + 9); X++) for (let N = q(Math.min(a[1], b[1]) - 9); N <= q(Math.max(a[1], b[1]) + 9); N++) { const k = X * 9999 + N, l = seg.get(k); l ? l.push(s) : seg.set(k, [s]); } } const naRua = (x, n) => (seg.get(q(x) * 9999 + q(n)) || []).some(([a, b, w]) => { const vx = b[0] - a[0], vy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * vx + (n - a[1]) * vy) / (vx * vx + vy * vy || 1))); return Math.hypot(x - a[0] - t * vx, n - a[1] - t * vy) < w; }); T.push(...[...obra.arv, ...bairros.arv].filter(a => !naRua(a[0], a[1])), ...bairros.matas); } const L = new Map(); for (const a of T) { const k = ladrilho(a[0], -a[1]), l = L.get(k); l ? l.push(a) : L.set(k, [a]); } for (const l of L.values()) { const a = copas(l); arvores.push(a); cena.add(a); } }
  function copas(T) { const n = T.length, a = new THREE.InstancedMesh(copaG, copaM, n), M = new THREE.Matrix4(), C = new THREE.Color(), cs = [[0x3f7f5d, 0x4f8d62, 0x36745a], [0x4c8446, 0x5b9350, 0x3f763f], [0x6fa24e, 0x7fae58, 0x5f9548], [0x4c8446, 0x5b9350, 0x477a43], [0x3a7444, 0x44814b, 0x336a40], [0x3f7f5d, 0x4f8d62, 0x36745a]];
    for (let i = 0; i < n; i++) { const t = T[i][2], h = hash(i + .5), r = [6.5, 6.5, 2.6, 3.4, 4.2, 4.4][t] + h * [5, 5, 1.8, 2, 1.4, 2.6][t]; M.makeScale(r, r * .8, r); M.setPosition(T[i][0], t === 4 ? r * .5 + 3.4 : r * .55, -T[i][1]); a.setMatrixAt(i, M); a.setColorAt(i, C.setHex(cs[t][Math.floor(h * 3)])); } a.receiveShadow = true; a.computeBoundingSphere(); return a; }
  Quadras.monta({ THREE, Malha, Rota, poeMalha, matDuplo, cena, vias, copas, firme });

  // ---------- fitas de rota (largura constante na tela) ----------
  const fitas = {};
  function fita(nome, pts, cor, larg = 7, desl = 0) { const n = pts.length, P = [], N = [], S = [], I = []; const r = new Rota(pts);
    for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; for (const s of [-1, 1]) { P.push(pts[i][0], 1.4, -pts[i][1]); N.push(nx * s, 0, -ny * s); S.push(r.s[i], s); } if (i) { const z = i * 2; I.push(z - 2, z, z + 1, z - 2, z + 1, z - 1); } }
    const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); ge.setAttribute('n', new THREE.Float32BufferAttribute(N, 3)); ge.setAttribute('s', new THREE.Float32BufferAttribute(S, 2)); ge.setIndex(I);
    const c = new THREE.Color(cor), gr = new THREE.Group(), tr = { value: new THREE.Vector2(-1, 1e9) }; gr.trecho = tr.value; for (const [f, op, ro] of [[THREE.GreaterDepth, .28, 5], [THREE.LessEqualDepth, .95, 6]]) { const m = new THREE.Mesh(ge, new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false, depthFunc: f, uniforms: { c: { value: c }, op: { value: op }, w: uLarg, uT: uni.uT, L: { value: larg }, d: { value: desl }, tr }, vertexShader: 'attribute vec3 n;attribute vec2 s;varying vec2 v;varying float sm;uniform float w,L,d;void main(){sm=s.x;v=vec2(s.x/w,s.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position+n*max(L*.5*w,2.6)+n*s.y*d*w,1.);}', fragmentShader: 'varying vec2 v;varying float sm;uniform vec2 tr;uniform vec3 c;uniform float op,uT;void main(){if(sm<tr.x||sm>tr.y)discard;float a=fract((v.x-abs(v.y)*5.)/26.-uT*1.1);float k=smoothstep(.0,.06,a)*(1.-smoothstep(.22,.28,a));gl_FragColor=vec4(mix(c,vec3(1.),k*.75),op);}' })); m.renderOrder = ro; m.frustumCulled = false; gr.add(m); }
    gr.visible = false; cena.add(gr); return fitas[nome] = gr; }
  const passagens = D.passagens.map((p, i) => ({ i, x: p[0] * U, y: p[1] * U, n: p[2] }));
  const nomes = D.nomes.map(n => ({ n: n[0], x: n[1] * U, y: n[2] * U, r: n[3] * U }));
  return { alcance, envia, arvores, arvoresDe, Malha, rgb, hash, poeMalha, embarque: obra.embarque, cena, sol, ceu, luzes, comLuz, caixas, uni, uLarg, geo, paraGeo, Rota, rotas, trens, vias, trilhosV, abrePera, vagas, passagens, nomes, conta, moegao, camadas: obra.camadas, bairros, TORRES, PORTOES, BERCOS, fita, fitas, cais, lim: [X0, X1, Y0, Y1], centroMoega, malhasPredios };
})();
