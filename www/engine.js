/* Small WebGL2 engine: low-poly meshes, sun shadows, two warm lights, fog, particles. No libraries needed. */
"use strict";
const lin = v => Math.pow(v, 2.2);
const hexCache = {};
function hex(h) {
  if (Array.isArray(h)) return h;
  return hexCache[h] || (hexCache[h] = [lin((h >> 16 & 255) / 255), lin((h >> 8 & 255) / 255), lin((h & 255) / 255)]);
}
const M4 = {
  mul(a, b) {
    const o = new Float32Array(16);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++)
      o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
    return o;
  },
  // move, then turn (Y, X, Z), then scale
  trs(x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, s = 1) {
    const cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx), cz = Math.cos(rz), sz = Math.sin(rz);
    return new Float32Array([
      (cy * cz + sy * sx * sz) * s, cx * sz * s, (-sy * cz + cy * sx * sz) * s, 0,
      (-cy * sz + sy * sx * cz) * s, cx * cz * s, (sy * sz + cy * sx * cz) * s, 0,
      sy * cx * s, -sx * s, cy * cx * s, 0,
      x, y, z, 1]);
  },
  persp(fov, asp, n, f) {
    const t = 1 / Math.tan(fov / 2);
    return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]);
  },
  ortho(w, h, n, f) { return new Float32Array([1 / w, 0, 0, 0, 0, 1 / h, 0, 0, 0, 0, -2 / (f - n), 0, 0, 0, -(f + n) / (f - n), 1]); },
  look(e, t) {
    let z = V.norm(V.sub(e, t)), x = V.norm(V.cross([0, 1, 0], z)), y = V.cross(z, x);
    return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -V.dot(x, e), -V.dot(y, e), -V.dot(z, e), 1]);
  },
  pt(m, x, y, z) { return [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14], m[3] * x + m[7] * y + m[11] * z + m[15]]; }
};
const V = {
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  norm(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
};

/* ---- mesh builder ---- */
class Build {
  constructor() { this.v = []; this.m = M4.trs(); this.glows = []; }
  at(x, y, z, ry, rx, rz, s, fn) { const k = this.m; this.m = M4.mul(k, M4.trs(x, y, z, ry, rx, rz, s)); fn(this); this.m = k; return this; }
  tri(a, b, c, col, e = 0) {
    col = hex(col);
    const A = M4.pt(this.m, ...a), B = M4.pt(this.m, ...b), C = M4.pt(this.m, ...c);
    const n = V.norm(V.cross(V.sub(B, A), V.sub(C, A)));
    for (const p of [A, B, C]) this.v.push(p[0], p[1], p[2], n[0], n[1], n[2], col[0], col[1], col[2], e);
    return this;
  }
  quad(a, b, c, d, col, e) { return this.tri(a, b, c, col, e).tri(a, c, d, col, e); }
  // box centred on x,z standing on y. tx/tz pinch the top
  box(x, y, z, w, h, d, col, o = {}) {
    const a = w / 2, b = d / 2, ta = a * (o.tx ?? 1), tb = b * (o.tz ?? 1), e = o.e || 0, top = o.top ?? col;
    const p = [[x - a, y, z - b], [x + a, y, z - b], [x + a, y, z + b], [x - a, y, z + b], [x - ta, y + h, z - tb], [x + ta, y + h, z - tb], [x + ta, y + h, z + tb], [x - ta, y + h, z + tb]];
    const q = (i, j, k, l, c) => this.quad(p[i], p[j], p[k], p[l], c, e);
    q(3, 2, 6, 7, col); q(1, 0, 4, 5, col); q(2, 1, 5, 6, col); q(0, 3, 7, 4, col); q(7, 6, 5, 4, top); q(0, 1, 2, 3, col);
    return this;
  }
  cyl(x, y, z, r0, r1, h, n, col, o = {}) {
    const e = o.e || 0, top = o.top ?? col, P = (i, r, yy) => { const t = i / n * Math.PI * 2 + (o.a || 0); return [x + Math.cos(t) * r, yy, z + Math.sin(t) * r]; };
    for (let i = 0; i < n; i++) {
      const a = P(i, r0, y), b = P(i + 1, r0, y), c = P(i + 1, r1, y + h), d = P(i, r1, y + h);
      this.quad(b, a, d, c, col, e);
      if (r1 > .001) this.tri(d, [x, y + h, z], c, top, e);
      if (!o.open) this.tri(b, [x, y, z], a, col, e);
    }
    return this;
  }
  ball(x, y, z, r, col, o = {}) {
    const n = o.n || 8, m = o.m || 5, sx = o.sx || 1, sy = o.sy || 1, sz = o.sz || 1, e = o.e || 0, t0 = o.half ? 0 : -Math.PI / 2;
    const P = (i, j) => { const u = i / n * Math.PI * 2, v = t0 + j / m * (Math.PI / 2 - t0), c = Math.cos(v); return [x + Math.cos(u) * c * r * sx, y + Math.sin(v) * r * sy, z + Math.sin(u) * c * r * sz]; };
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
      const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1);
      if (j > 0 || o.half) this.tri(b, a, d, col, e);
      if (j < m - 1) this.tri(b, d, c, col, e);
    }
    return this;
  }
  beam(a, b, r, col, o = {}) {
    const n = o.n || 5, r1 = o.r1 ?? r, d = V.norm(V.sub(b, a)), up = Math.abs(d[1]) > .9 ? [1, 0, 0] : [0, 1, 0], u = V.norm(V.cross(d, up)), w = V.cross(d, u);
    const P = (c, i, q) => { const t = i / n * Math.PI * 2 + (o.a || 0), k = Math.cos(t) * q, s = Math.sin(t) * q; return [c[0] + u[0] * k + w[0] * s, c[1] + u[1] * k + w[1] * s, c[2] + u[2] * k + w[2] * s]; };
    for (let i = 0; i < n; i++) {
      this.quad(P(a, i, r), P(a, i + 1, r), P(b, i + 1, r1), P(b, i, r1), col, o.e);
      this.tri(P(a, i + 1, r), P(a, i, r), a, o.cap ?? col, o.e); this.tri(P(b, i, r1), P(b, i + 1, r1), b, o.cap ?? col, o.e);
    }
    return this;
  }
  path(pts, r, col, o) { for (let i = 0; i + 1 < pts.length; i++) this.beam(pts[i], pts[i + 1], r, col, o); return this; }
  // roof wedge, ridge along x
  gable(x, y, z, w, h, d, col, end) {
    const a = w / 2, b = d / 2, A = [x - a, y, z - b], B = [x + a, y, z - b], C = [x + a, y, z + b], D = [x - a, y, z + b], E = [x - a, y + h, z], F = [x + a, y + h, z];
    return this.quad(D, C, F, E, col).quad(B, A, E, F, col).tri(C, B, F, end ?? col).tri(A, D, E, end ?? col).quad(A, B, C, D, col);
  }
  glow(x, y, z, size, col, a = .35) { const p = M4.pt(this.m, x, y, z); this.glows.push([p[0], p[1], p[2], size, hex(col), a]); return this; }
  mesh() { return R.upload(this); }
}

/* ---- renderer ---- */
const R = {
  init(canvas) {
    const gl = this.gl = canvas.getContext("webgl2", { antialias: true, alpha: false, powerPreference: "high-performance" });
    if (!gl) return false;
    this.canvas = canvas; this.list = []; this.scale = 1;
    const prog = (v, f) => {
      const p = gl.createProgram();
      for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {
        const sh = gl.createShader(t); gl.shaderSource(sh, "#version 300 es\nprecision highp float;precision highp sampler2DShadow;\n" + s); gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
        gl.attachShader(p, sh);
      }
      ["aP", "aN", "aC"].forEach((n, i) => gl.bindAttribLocation(p, i, n));
      gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const nm = gl.getActiveUniform(p, i).name.replace("[0]", ""); u[nm] = gl.getUniformLocation(p, nm); }
      return { p, u };
    };
    this.main = prog(`in vec3 aP;in vec3 aN;in vec4 aC;uniform mat4 uM,uVP,uSM;out vec3 vP,vN;out vec4 vC,vS;
      void main(){vec4 w=uM*vec4(aP,1.);vP=w.xyz;vN=mat3(uM)*aN;vC=aC;vS=uSM*vec4(w.xyz+normalize(vN)*.06,1.);gl_Position=uVP*w;}`,
      `in vec3 vP,vN;in vec4 vC,vS;out vec4 o;uniform vec3 uEye,uSun,uSunC,uSky,uGnd,uFog;uniform vec4 uL[2];uniform vec3 uLC[2];uniform vec2 uFogR;uniform float uBoost,uGround;uniform sampler2DShadow uSh;
      float h(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.5);}
      float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;vec3 c=vC.rgb;
        if(uGround>.5){float k=ns(vP.xz*.16)*.6+ns(vP.xz*.6)*.4;c*=.8+.34*k;}
        vec3 s=vS.xyz*.5+.5;float sh=1.;
        if(s.x>.01&&s.x<.99&&s.y>.01&&s.y<.99&&s.z<1.){sh=0.;float t=1./1536.;
          for(int i=0;i<4;i++)sh+=texture(uSh,vec3(s.xy+vec2(float(i&1)-.5,float(i>>1)-.5)*t*1.6,s.z-.0012));sh*=.25;}
        vec3 l=mix(uGnd,uSky,n.y*.5+.5)+uSunC*max(dot(n,uSun),0.)*sh;
        for(int i=0;i<2;i++){vec3 d=uL[i].xyz-vP;float q=length(d);float a=max(1.-q/uL[i].w,0.);l+=uLC[i]*a*a*(.35+.65*max(dot(n,d/max(q,.01)),0.));}
        vec3 r=c*l;r=mix(r,c*(1.+uBoost),vC.a);
        float f=smoothstep(uFogR.x,uFogR.y,length(vP-uEye));r=mix(r,uFog,f);
        r=r*(1.+r*.12)/(1.+r*.42);o=vec4(pow(r*1.16,vec3(1./2.2)),1.);}`);
    this.dep = prog(`in vec3 aP;uniform mat4 uM,uVP;void main(){gl_Position=uVP*uM*vec4(aP,1.);}`, `out vec4 o;void main(){o=vec4(1);}`);
    this.pts = prog(`in vec4 aP;in vec4 aN;in vec2 aC;uniform mat4 uVP;uniform float uPx;out vec4 vC;out vec2 vK;
      void main(){gl_Position=uVP*vec4(aP.xyz,1.);gl_PointSize=clamp(aP.w*uPx/gl_Position.w,1.,900.);vC=aN;vK=aC;}`,
      `in vec4 vC;in vec2 vK;out vec4 o;void main(){vec2 p=gl_PointCoord*2.-1.;float a;
        if(vK.y<.5){a=max(1.-dot(p,p),0.);a*=a;}else if(vK.y<1.5){float d=abs(p.x)+abs(p.y);a=smoothstep(1.,.8,d);}
        else if(vK.y<2.5){float d=length(p);a=smoothstep(1.,.96,d)*(1.-.10*step(length(p-vec2(.3,-.2)),.22)-.08*step(length(p+vec2(.35,-.3)),.17));}
        else{float d=abs(p.x*p.y)*14.+dot(p,p);a=max(1.-d,0.);}
        a*=vC.a;o=vec4(vC.rgb*a,a*(1.-vK.x));}`);
    this.sky = prog(`in vec3 aP;out vec2 v;void main(){v=aP.xy;gl_Position=vec4(aP.xy,.9999,1.);}`,
      `in vec2 v;out vec4 o;uniform vec3 uA,uB;uniform float uH,uT;
      void main(){float t=clamp((v.y-uH)/1.3,0.,1.);vec3 c=mix(uB,uA,pow(t,.7));
        float w=sin(v.x*3.+uT*.12)*.12+sin(v.x*7.-uT*.2)*.05;float a=exp(-pow((v.y-uH-.75-w)*5.,2.))*(.5+.5*sin(v.x*16.+w*30.+uT*.3));c+=vec3(.02,.13,.10)*a*.6;
        o=vec4(pow(c,vec3(1./2.2)),1.);}`);
    this.quad = this.upload({ v: [[-1, -1], [3, -1], [-1, 3]].flatMap(p => [p[0], p[1], 0, 0, 0, 1, 0, 0, 0, 0]), glows: [] });
    // shadow map
    const S = this.S = 1536; this.st = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.st);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, S, S, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    this.sf = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.sf);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.st, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
    // particles
    this.pd = new Float32Array(3000 * 10); this.pn = 0; this.pb = gl.createBuffer(); this.pv = gl.createVertexArray(); gl.bindVertexArray(this.pv);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.pb); gl.bufferData(gl.ARRAY_BUFFER, this.pd.byteLength, gl.DYNAMIC_DRAW);
    [[0, 4, 0], [1, 4, 16], [2, 2, 32]].forEach(([i, n, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 40, o); });
    gl.bindVertexArray(null);
    return true;
  },
  upload(b) {
    const gl = this.gl, vao = gl.createVertexArray(), d = new Float32Array(b.v); gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW);
    [[0, 3, 0], [1, 3, 12], [2, 4, 24]].forEach(([i, n, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 40, o); });
    gl.bindVertexArray(null); return { vao, n: d.length / 10, glows: b.glows };
  },
  draw(mesh, m, o) { this.list.push({ mesh, m: m || M4.trs(), boost: 0, shadow: true, ...o }); },
  // k: 1 = added light, 0 = solid.  shape: 0 soft, 1 diamond, 2 moon disc, 3 sparkle
  point(x, y, z, size, c, a, k = 1, shape = 0) {
    if (this.pn >= 3000) return; const d = this.pd, i = this.pn++ * 10;
    d[i] = x; d[i + 1] = y; d[i + 2] = z; d[i + 3] = size; d[i + 4] = c[0]; d[i + 5] = c[1]; d[i + 6] = c[2]; d[i + 7] = a; d[i + 8] = k; d[i + 9] = shape;
  },
  resize() {
    const c = this.canvas, dpr = Math.min(window.devicePixelRatio || 1, 2) * this.scale, w = Math.max(1, Math.round(c.clientWidth * dpr)), h = Math.max(1, Math.round(c.clientHeight * dpr));
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  },
  flush(env) {
    const gl = this.gl, c = this.canvas, asp = c.width / c.height;
    this.VP = M4.mul(M4.persp(env.fov, asp, .3, 420), M4.look(env.eye, env.look));
    const f = env.focus, s = env.sun, r = env.shadowR, SM = M4.mul(M4.ortho(r, r, 1, 120), M4.look([f[0] + s[0] * 60, f[1] + s[1] * 60, f[2] + s[2] * 60], f));
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.depthMask(true);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.sf); gl.viewport(0, 0, this.S, this.S); gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.useProgram(this.dep.p); gl.uniformMatrix4fv(this.dep.u.uVP, false, SM);
    for (const q of this.list) if (q.shadow && Math.hypot(q.m[12] - f[0], q.m[14] - f[2]) < r + 14) { gl.uniformMatrix4fv(this.dep.u.uM, false, q.m); gl.bindVertexArray(q.mesh.vao); gl.drawArrays(gl.TRIANGLES, 0, q.mesh.n); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, c.width, c.height); gl.clear(gl.DEPTH_BUFFER_BIT | gl.COLOR_BUFFER_BIT);
    // sky
    const hd = V.norm([env.look[0] - env.eye[0], 0, env.look[2] - env.eye[2]]), hz = M4.pt(this.VP, env.eye[0] + hd[0] * 300, env.eye[1] - 8, env.eye[2] + hd[2] * 300);
    gl.depthMask(false); gl.useProgram(this.sky.p); let u = this.sky.u;
    gl.uniform3fv(u.uA, env.skyTop); gl.uniform3fv(u.uB, env.fog); gl.uniform1f(u.uH, hz[1] / hz[3]); gl.uniform1f(u.uT, env.t);
    gl.bindVertexArray(this.quad.vao); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.depthMask(true);
    // solid things
    gl.useProgram(this.main.p); u = this.main.u;
    gl.uniformMatrix4fv(u.uVP, false, this.VP); gl.uniformMatrix4fv(u.uSM, false, SM);
    gl.uniform3fv(u.uEye, env.eye); gl.uniform3fv(u.uSun, s); gl.uniform3fv(u.uSunC, env.sunC); gl.uniform3fv(u.uSky, env.amb); gl.uniform3fv(u.uGnd, env.gnd); gl.uniform3fv(u.uFog, env.fog);
    gl.uniform4fv(u.uL, env.lights.flatMap(l => l.p)); gl.uniform3fv(u.uLC, env.lights.flatMap(l => l.c));
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.st); gl.uniform1i(u.uSh, 0);
    for (const q of this.list) {
      gl.uniformMatrix4fv(u.uM, false, q.m); gl.uniform1f(u.uBoost, q.boost); gl.uniform1f(u.uGround, q.ground ? 1 : 0);
      gl.uniform2f(u.uFogR, q.far ? 1e4 : q.night ? -22 : env.fogR[0], q.far ? 2e4 : q.night ? 34 : env.fogR[1]);
      gl.bindVertexArray(q.mesh.vao); gl.drawArrays(gl.TRIANGLES, 0, q.mesh.n);
      for (const g of q.mesh.glows) { const p = M4.pt(q.m, g[0], g[1], g[2]); this.point(p[0], p[1], p[2], g[3], g[4], g[5] * (q.glow ?? 1)); }
    }
    // glows and particles
    gl.useProgram(this.pts.p); gl.uniformMatrix4fv(this.pts.u.uVP, false, this.VP); gl.uniform1f(this.pts.u.uPx, c.height / 2 / Math.tan(env.fov / 2));
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    gl.bindVertexArray(this.pv); gl.bindBuffer(gl.ARRAY_BUFFER, this.pb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.pd, 0, this.pn * 10); gl.drawArrays(gl.POINTS, 0, this.pn);
    gl.depthMask(true); gl.bindVertexArray(null); this.list.length = 0; this.pn = 0;
  },
  project(x, y, z) { const p = M4.pt(this.VP, x, y, z), c = this.canvas; return { x: (p[0] / p[3] * .5 + .5) * c.clientWidth, y: (.5 - p[1] / p[3] * .5) * c.clientHeight, front: p[3] > 0 }; }
};
