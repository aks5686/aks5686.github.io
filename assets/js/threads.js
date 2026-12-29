// One bundle of fine threads of light, woven into a different form for each part of the page. Between
// two forms the threads loosen one after another, stretch past you, and weave again. No libraries.
(function () {
  var STRANDS = 84, STEPS = 200;
  var V = [
    'precision highp float;attribute vec3 a;', // along the thread, which thread, which edge
    'uniform vec2 uR;uniform float uT,uM,uW,uFlow,uLine,uHead,uInk;uniform vec2 uId,uAl,uP;uniform vec3 uA,uB,c0,c1,c2,c3;varying vec4 vC;varying float vS;',
    'float h(float n){return fract(sin(n*127.1+3.7)*43758.5453);}float ss(float a,float b,float x){return smoothstep(a,b,x);}',
    'mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}',
    'vec3 form(float id,float u,float s){float t=6.28318*u,sp=6.28318*s;vec3 q;',
    // 0: a loose sphere of loops
    ' if(id<.5){float r=1.+.075*sin(3.*t+sp*2.+uT*.45)+.05*sin(5.*t-sp*3.-uT*.3);q=vec3(cos(t),sin(t),0.)*r;q.xz=rot(s*2.9+uT*.05)*q.xz;q.yz=rot(.75*sin(sp+uT*.13))*q.yz;q.xy=rot(.4)*q.xy;}',
    // 1: a tunnel, for privacy
    ' else if(id<1.5){float w=t*2.+sp+uT*.25;float r=.80+.34*cos(w);q=vec3(r*cos(t),.34*sin(w),r*sin(t));q.yz=rot(1.02)*q.yz;q.xy=rot(.35)*q.xy;}',
    // 2: rings that climb level by level, for learning
    ' else if(id<2.5){float k=floor(s*5.999),l=fract(s*5.999);float r=(1.08-.17*k)*(1.+.05*sin(l*6.28)+.02*sin(3.*t+k+uT*.5));float y=-.62+.27*k+.05*cos(l*6.28)+.035*sin(uT*.7-k*.9);q=vec3(cos(t)*r,y,sin(t)*r);q.yz=rot(-.42)*q.yz;q.xy=rot(.10)*q.xy;}',
    // 3: an endless road, for the car
    ' else if(id<3.5){q=vec3(1.14*cos(t),.56*sin(2.*t),.42*sin(t));q+=.17*vec3(.4*sin(sp+t),cos(sp+t*2.+uT*.3),sin(sp+t*2.+uT*.3));q.xz=rot(.35)*q.xz;q.xy=rot(.16)*q.xy;}',
    // 4: fireworks, for the cards
    ' else if(id<4.5){float a=s*84.*2.39996,z=1.-2.*s;float c=sqrt(max(0.,1.-z*z));float e=1.-pow(1.-u,2.2);float g=.92+.10*sin(a*3.+uT*.6);q=vec3(cos(a)*c,z,sin(a)*c)*(.10+.98*e)*g;q.y-=.26*u*u;q.xz=rot(uT*.06)*q.xz;q.xy=rot(.2)*q.xy;}',
    // 5: paper running over the rollers of a press, for the newspaper
    ' else if(id<5.5){float x=u*2.-1.;float y=.62*sin(x*4.712+uT*.10);float w=(s-.5)*.95;q=vec3(x*.80+.26*sin(x*9.424+uT*.20),y,w);q.xz=rot(.62)*q.xz;q.yz=rot(.36)*q.yz;q*=1.05;}',
    // 6: a lens, for the cameras
    ' else if(id<6.5){float r=.24+.82*s;r*=1.+.055*cos(6.*t+s*9.+uT*.35);q=vec3(cos(t)*r+.10*cos(s*5.+uT*.2),sin(t)*r+.10*sin(s*5.+uT*.2),.55-1.0*s);q.xz=rot(.62)*q.xz;q.yz=rot(.22)*q.yz;}',
    // 7: the three rings of Syzygy
    ' else if(id<7.5){float k=floor(s*2.999)-1.;float l=fract(s*2.999)*6.28318;q=vec3(cos(t)*(1.+.055*sin(l+t+uT*.3))+k*.66,sin(t)*(1.+.055*cos(l*1.3+t*2.-uT*.24)),.12*sin(l+t));}',
    // 8: long quiet waves across the screen
    ' else if(id<8.5){float x=u*2.-1.;q=vec3(x*3.,(s-.5)*.95+.20*sin(x*2.4+s*2.8+uT*.16)+.10*sin(x*5.1-s*4.+uT*.11),0.);}',
    // 9: a single orbit
    ' else{q=vec3(cos(t),sin(t),0.);q.xy*=1.+(s-.5)*.012;}',
    ' return q;}',
    'vec2 proj(vec3 q,vec3 c,float id){vec3 v=q*c.z;if(id>8.5)v=vec3(q.xy*uP,0.);return (c.xy+v.xy)/(1.-v.z/2.8);}',
    // the threads drawn out straight, streaming past from the middle of the screen
    'vec2 stream(float u,float s){float f=6.28318*fract(s*61.8034+.13),r=.16+.95*h(s*STR+5.);return vec2(cos(f),sin(f))*r*.10*pow(46.,u);}',
    // how far a thread is pulled straight: quickly out, a clean run in the middle, quickly back
    'float pull(float m){return uW*ss(.03,.33,m)*(1.-ss(.67,.97,m));}',
    // a thread winds itself in as it straightens, so it never trails loose curls
    'vec2 at(float u,float s,float m){float w=pull(m),v=mix(u,.5+(u-.5)*.04,ss(0.,.42,w));vec2 p=mix(proj(form(uId.x,v,s),uA,uId.x),proj(form(uId.y,v,s),uB,uId.y),m);if(w>.001)p=mix(p,stream(u,s),ss(.10,1.,w));return p;}',
    'void main(){float u=a.x,s=a.y,m=mix(ss(s*.36,s*.36+.64,uM),ss(s*.14,s*.14+.86,uM),uW);vec2 p=at(u,s,m),n=at(u+.005,s,m);vec2 d=(n-p)*uR;float l=length(d);d=l>1e-5?d/l:vec2(1.,0.);float w=pull(m);',
    ' float q=min(uR.x,uR.y);p+=vec2(-d.y,d.x)*a.z*uLine*(1.+w*.35)/q;gl_Position=vec4(p*2.*q/uR,0.,1.);',
    ' float za=form(uId.x,u,s).z,zb=form(uId.y,u,s).z;float depth=mix(.34,1.,ss(-.9,.9,mix(za,zb,m)));float pulse=pow(.5+.5*sin(6.28318*u-uFlow-s*47.),14.);',
    ' float al=mix(uAl.x,uAl.y,m)*depth*(.50+1.15*pulse);al*=mix(1.,.35+1.1*u,w)*(1.-2.*w*(1.-w));',
    // while it is still an orbit, light only trails behind the spark
    ' if(uId.x>8.5){float back=mod(uHead-6.28318*u,6.28318);al*=mix(.10+1.5*exp(-back*1.7),1.,ss(0.,.45,m));}',
    ' float k=.5+.5*sin(6.28318*(s*1.0+u*.5));vec3 ca=mix(c0,c1,k),cb=mix(c2,c3,k);vec3 ring=s<.3335?vec3(.55,.48,1.):s<.667?vec3(.25,.84,.70):vec3(1.,.53,.40);',
    ' if(abs(uId.x-7.)<.1)ca=ring;if(abs(uId.y-7.)<.1)cb=ring;vec3 c=mix(ca,cb,m)+pulse*.22;c=mix(c,vec3(.10,.035,.025),uInk);vC=vec4(c,al);vS=a.z;}'
  ].join('\n').replace('STR', STRANDS + '.');
  var F = 'precision highp float;varying vec4 vC;varying float vS;uniform float uInk;void main(){float a=vC.a*(1.-vS*vS);gl_FragColor=vec4(vC.rgb*a,a*mix(.25,1.,uInk));}';
  // Dust: a few still points for depth, and the spark of the intro.
  var DV = 'precision highp float;attribute vec3 a;uniform vec2 uR,uO;uniform float uT,uD,uDpr,uS;varying vec3 vC;varying float vK;void main(){float q=min(uR.x,uR.y);if(a.z<0.){gl_Position=vec4(uO*2.*q/uR,0.,1.);gl_PointSize=uS*uDpr;vC=vec3(1.,.55,.38);vK=2.;}else{vec2 p=vec2(fract(a.x+uT*.0011*(.4+a.z)+uD*.02*a.z),fract(a.y+uD*.10*(.3+a.z)));gl_Position=vec4(p*2.-1.,0.,1.);gl_PointSize=(1.2+1.5*a.z*a.z)*uDpr;float k=.16+.38*a.z*(.7+.3*sin(uT*(.5+a.z)+a.x*90.));vC=mix(vec3(1.,.80,.70),vec3(.80,.86,1.),fract(a.x*17.))*k;vK=1.;}}';
  var DF = 'precision highp float;varying vec3 vC;varying float vK;uniform float uK;void main(){float r=length(gl_PointCoord-.5)*2.;float g=vK>1.5?exp(-r*r*9.)*.75+exp(-r*r*170.)*2.:1.-smoothstep(.4,1.,r);g*=1.-smoothstep(.86,1.,r);gl_FragColor=vec4(vC*g*uK,0.);}';

  window.Threads = function (canvas, still) {
    var gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance' });
    if (!gl) return null;
    function sh(t, s) { var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(x)); return null; } return x; }
    function program(v, f, names) {
      var a = sh(gl.VERTEX_SHADER, v), b = sh(gl.FRAGMENT_SHADER, f); if (!a || !b) return null;
      var p = gl.createProgram(); gl.attachShader(p, a); gl.attachShader(p, b); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(p)); return null; }
      var U = { p: p }; names.split(' ').forEach(function (n) { U[n] = gl.getUniformLocation(p, n); }); return U;
    }
    var T = program(V, F, 'uR uT uM uW uFlow uLine uHead uInk uId uAl uP uA uB c0 c1 c2 c3'), D = program(DV, DF, 'uR uO uT uD uDpr uS uK');
    if (!T || !D) return null;
    function buffer(list) { var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(list), gl.STATIC_DRAW); return b; }
    var list = [], i, j;
    for (i = 0; i < STRANDS; i += 1) { var s = i / (STRANDS - 1); list.push(0, s, -1); for (j = 0; j <= STEPS; j += 1) list.push(j / STEPS, s, -1, j / STEPS, s, 1); list.push(1, s, 1); }
    var lines = buffer(list), count = list.length / 3, dots = [0, 0, -1], seed = 7, rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (i = 0; i < 150; i += 1) dots.push(rnd(), rnd(), rnd());
    var dust = buffer(dots), dpr = Math.min(window.devicePixelRatio || 1, 2), run = false, raf = 0, last = 0, t = 8, flow = 0;
    gl.enableVertexAttribArray(0); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    // The state each frame is drawn from; the page sets it in `tick`.
    var api = { a: 0, b: 0, m: 0, stream: 0, pa: [0, 0, 0.3], pb: [0, 0, 0.3], alpha: [1, 1], c: null, ink: 0, bg: [0.047, 0.043, 0.043], head: 0, orbit: [0.6, 0.23], spark: null, light: 1, drift: 0, tick: null };
    api.size = function () { canvas.width = Math.max(1, Math.round(canvas.clientWidth * dpr)); canvas.height = Math.max(1, Math.round(canvas.clientHeight * dpr)); gl.viewport(0, 0, canvas.width, canvas.height); };
    api.draw = function (dt) {
      t += dt; if (api.tick) api.tick(dt, t);
      var w = api.stream * Math.sin(Math.PI * api.m); flow += dt * (0.55 + w * 9);
      gl.clearColor(api.bg[0], api.bg[1], api.bg[2], 1); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(D.p); gl.bindBuffer(gl.ARRAY_BUFFER, dust); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
      gl.uniform2f(D.uR, canvas.width, canvas.height); gl.uniform1f(D.uT, t); gl.uniform1f(D.uD, api.drift); gl.uniform1f(D.uDpr, dpr); gl.uniform1f(D.uK, (1 - api.ink) * api.light); gl.drawArrays(gl.POINTS, 1, dots.length / 3 - 1);
      if (api.spark) { gl.uniform2f(D.uO, api.spark[0], api.spark[1]); gl.uniform1f(D.uS, api.spark[2]); gl.uniform1f(D.uK, api.spark[3]); gl.drawArrays(gl.POINTS, 0, 1); }
      if (api.light > 0.002) {
        gl.useProgram(T.p); gl.bindBuffer(gl.ARRAY_BUFFER, lines); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
        gl.uniform2f(T.uR, canvas.width, canvas.height); gl.uniform1f(T.uT, t); gl.uniform1f(T.uM, api.m); gl.uniform1f(T.uW, api.stream); gl.uniform1f(T.uFlow, flow); gl.uniform1f(T.uLine, dpr * 0.95); gl.uniform1f(T.uHead, api.head); gl.uniform1f(T.uInk, api.ink);
        gl.uniform2f(T.uId, api.a, api.b); gl.uniform2f(T.uAl, api.alpha[0] * api.light, api.alpha[1] * api.light); gl.uniform2f(T.uP, api.orbit[0], api.orbit[1]); gl.uniform3fv(T.uA, api.pa); gl.uniform3fv(T.uB, api.pb);
        for (var k = 0; k < 4; k += 1) gl.uniform3fv(T['c' + k], api.c[k]);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, count);
      }
    };
    function loop(now) { raf = 0; if (!run) return; var gap = last ? now - last : 16; last = now; api.draw(Math.min(gap, 60) / 1000); raf = requestAnimationFrame(loop); }
    api.start = function () { if (still) { api.draw(0); return; } if (!run) { run = true; last = 0; raf = requestAnimationFrame(loop); } };
    api.stop = function () { run = false; if (raf) cancelAnimationFrame(raf); raf = 0; };
    api.size();
    return api;
  };
})();
