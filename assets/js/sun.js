// The coral sun in the hero: one full-screen WebGL quad, no libraries.
(function () {
  var F = [
    'precision highp float;uniform vec2 uR;uniform float uT;uniform vec3 uS;uniform float uHeat;uniform vec2 uM;uniform vec3 uK;uniform vec4 uO;', // uK: star light, travel, 0; uO: orbit radii, angle, trail
    'float h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}',
    'float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}',
    'float fbm(vec3 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=p*2.02+3.1;a*=.5;}return v;}',
    // one layer of stars; nearer layers spread faster as we travel towards the sun
    'vec3 stars(vec2 p,float sc,float seed){vec2 g=p*sc;vec2 id=floor(g);float a=h(vec3(id,seed));vec2 o=fract(g)-.5-(vec2(h(vec3(id,seed+3.)),h(vec3(id,seed+7.)))-.5)*.76;',
    ' float on=step(.46,a);float big=pow(fract(a*57.3),6.);float r=(.018+.045*big)*(sc<12.?.46:1.);float tw=.72+.28*sin(uT*(.7+fract(a*31.)*1.8)+a*50.);float d=length(o);',
    ' return on*tw*(smoothstep(r,r*.25,d)+big*.07*exp(-d*22.))*(.50+.95*fract(a*91.7))*mix(vec3(1.,.80,.68),vec3(.80,.88,1.),fract(a*17.));}',
    'void main(){float m=min(uR.x,uR.y);vec2 p=(gl_FragCoord.xy-.5*uR)/m;vec2 q=(p-uS.xy)/uS.z;float l=length(q);float px=1.8/(m*uS.z);',
    ' vec3 night=vec3(.067,.067,.063);vec3 col=night;',
    ' if(uK.x>.001){vec2 dr=vec2(uT*.0022,uT*.0009);float cloud=fbm(vec3(p*1.25/(1.+uK.y*.10)+dr*2.,3.));col+=uK.x*(vec3(.20,.05,.045)*pow(cloud,2.4)+vec3(.035,.03,.075)*pow(1.-cloud,2.2));',
    '  col+=uK.x*(stars(p/(1.+uK.y*.16)+dr,34.,1.)*.55+stars(p/(1.+uK.y*.42)+dr*2.,19.,2.)*.8+stars(p/(1.+uK.y*.95)+dr*4.,9.,3.));}',
    ' if(uO.w>.001){vec2 e=p/uO.xy;float el=length(e);float off=abs(el-1.)*min(uO.x,uO.y);float back=mod(uO.z-atan(e.y,e.x),6.28318);col+=vec3(1.,.42,.26)*uO.w*(exp(-off*230.)*.75*exp(-back*1.5)+exp(-off*60.)*.16*exp(-back*2.6)+exp(-off*420.)*.10);}',
    ' float g=max(l-1.,0.);col+=vec3(.906,.298,.235)*(.50*exp(-g*3.1)+.085*exp(-g*.95))*uHeat;col+=vec3(1.,.55,.32)*.38*exp(-g*17.)*uHeat;',
    ' if(l<1.+px){float z=sqrt(max(0.,1.-l*l));vec3 s=vec3(q,z);float a=uT*.045;float c=cos(a),sn=sin(a);s.xz=mat2(c,-sn,sn,c)*s.xz;',
    '  vec3 w=vec3(fbm(s*2.1+uT*.035),fbm(s*2.1+5.2-uT*.03),fbm(s*2.1+9.1));',
    '  float f=fbm(s*2.6+w*2.4);float r=fbm(s*7.+w*3.);float v=smoothstep(.22,.80,f*.78+r*.26);',
    '  vec3 k=mix(vec3(.44,.045,.03),vec3(.906,.298,.235),smoothstep(0.,.46,v));k=mix(k,vec3(1.,.50,.29),smoothstep(.42,.76,v));k=mix(k,vec3(1.,.86,.66),smoothstep(.76,1.,v));',
    '  vec3 L=normalize(vec3(-.55+uM.x*.25,.62+uM.y*.25,.62));float d=dot(vec3(q,z),L);k*=.42+.78*smoothstep(-.55,.95,d);',
    '  k+=vec3(1.,.46,.27)*pow(1.-z,2.6)*.62;col=mix(col,k,smoothstep(px,-px,l-1.));}',
    ' col+=(h(vec3(gl_FragCoord.xy,fract(uT)))-.5)*.02;gl_FragColor=vec4(col,1.);}'
  ].join('\n');
  window.Sun = function (canvas, still, start) {
    var gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance' });
    if (!gl) return null;
    try { if (window.matchMedia('(color-gamut: p3)').matches) gl.drawingBufferColorSpace = 'display-p3'; } catch (e) { /* sRGB */ }
    function sh(t, s) { var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(x)); return null; } return x; }
    var v = sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'), f = sh(gl.FRAGMENT_SHADER, F);
    if (!v || !f) return null;
    var pr = gl.createProgram(); gl.attachShader(pr, v); gl.attachShader(pr, f); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null; gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var a = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    var U = {}; ['uR', 'uT', 'uS', 'uHeat', 'uM', 'uK', 'uO'].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); });
    var scale = Math.min(window.devicePixelRatio || 1, 1.5), w = 1, hh = 1, run = false, raf = 0, last = 0, slow = 0, t0 = performance.now();
    var api = { pos: start || null, scroll: 0, m: [0, 0], onframe: null };
    var mm = [0, 0];
    function size() { w = canvas.clientWidth || 1; hh = canvas.clientHeight || 1; canvas.width = Math.round(w * scale); canvas.height = Math.round(hh * scale); gl.viewport(0, 0, canvas.width, canvas.height); }
    // Where the sun rests: huge, off the right edge; on tall screens, rising from the top right.
    api.home = function () { var r = w / hh; var p = r > 1 ? { x: r * 0.5 - 0.20, y: 0.10, r: 0.56 } : { x: 0.20, y: hh / w * 0.5 - 0.42, r: 0.46 }; p.heat = 1; p.star = 1; p.travel = 1.7; return p; };
    function draw(now) {
      if (api.onframe) api.onframe(now);
      var p = api.pos || api.home();
      mm[0] += (api.m[0] - mm[0]) * 0.05; mm[1] += (api.m[1] - mm[1]) * 0.05;
      gl.uniform2f(U.uR, canvas.width, canvas.height); gl.uniform1f(U.uT, still ? 40 : 40 + (now - t0) / 1000);
      gl.uniform3f(U.uS, p.x + mm[0] * 0.012, p.y + mm[1] * 0.012 + api.scroll * 0.35, p.r); gl.uniform1f(U.uHeat, p.heat); gl.uniform2f(U.uM, mm[0], mm[1]);
      gl.uniform3f(U.uK, p.star || 0, p.travel || 0, 0); if (p.orbit) gl.uniform4f(U.uO, p.orbit[0], p.orbit[1], p.orbit[2], p.orbit[3]); else gl.uniform4f(U.uO, 1, 1, 0, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    function loop(now) {
      raf = 0; if (!run) return;
      if (last && now - last > 34 && now - last < 400) { slow += 1; if (slow === 24 && scale > 0.7) { scale *= 0.6; size(); slow = 0; } } else if (slow > 0) slow -= 0.25;
      last = now; draw(now); raf = requestAnimationFrame(loop);
    }
    api.start = function () { if (still) { draw(0); return; } if (!run) { run = true; last = 0; raf = requestAnimationFrame(loop); } };
    api.stop = function () { run = false; if (raf) cancelAnimationFrame(raf); raf = 0; };
    api.resize = function () { size(); draw(performance.now()); };
    size(); draw(performance.now());
    return api;
  };
})();
