// One sky behind the whole page: the coral sun, the stars, the jumps between apps and a planet for
// each app. A single full-screen WebGL quad, no libraries.
(function () {
  var F = [
    'precision highp float;uniform vec2 uR;uniform float uT;uniform vec3 uS;uniform float uHeat;uniform vec2 uM;uniform vec4 uK,uB;uniform vec3 uB1,uB2;uniform vec2 uF;uniform vec4 uO;uniform vec3 uL,uC;', // uO: the intro's orbit; uL: coral amount, opening or closing; uC: the coral; uK: star light, travel, jump; uB: planet x, y, radius, ring; uB1/uB2: its colours; uF: its seed and how visible it is
    'float ss(float a,float b,float x){return smoothstep(a,b,x);}mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}float h1(float n){return fract(sin(n*127.1)*43758.5453);}const vec3 CORAL=vec3(.93,.30,.22);const vec3 EMBER=vec3(1.,.56,.32);',
    'float h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}',
    'float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}',
    'float fbm(vec3 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=p*2.02+3.1;a*=.5;}return v;}',
    'vec3 warp(vec2 p,float w,float speed){float r=length(p)+1e-4,a=atan(p.y,p.x)/6.28318+.5;vec3 c=vec3(0);for(int k=0;k<5;k++){float fk=float(k);float N=70.+fk*34.;float id=floor(a*N);float h=h1(id+fk*311.);float z=fract(h*7.3+uT*speed*(.35+h*.65));float R=.03+pow(z,2.6)*1.7;float len=.004+w*(.10+.75*z*z);float along=ss(R-len,R-len*.25,r)*ss(R+.006,R,r);float off=abs(fract(a*N)-.5-(h1(id+7.)-.5)*.5)/N*6.28318*r;float th=.0011+.0022*z;float line=exp(-off*off/(th*th));float pt=mix(line*along,line*along*1.3,w);c+=pt*(.15+z)*step(.35,h)*mix(vec3(1.,.72,.60),vec3(.70,.84,1.),h1(id+3.));}return c;}',
    'vec4 planet(vec2 p,vec4 b,vec3 c1,vec3 c2,float seed){if(b.z<.004)return vec4(0);vec2 q=(p-b.xy)/b.z;float l=length(q),px=2.5/(min(uR.x,uR.y)*b.z);vec3 L=normalize(vec3(-.72,.46,.50));vec4 o=vec4(0);',
    ' if(l<1.){float z=sqrt(1.-l*l);vec3 n=vec3(q,z),s=n;s.xy=rot(.35)*s.xy;s.xz=rot(uT*.05+seed)*s.xz;float ban=mod(seed,2.);float w=fbm(s*2.4+seed*7.);float f=mix(fbm(s*3.2+w*2.2+seed),fbm(vec3(s.x*.9,s.y*7.+w*2.4,s.z*.9)+seed),ban);vec3 c=mix(c1,c2,ss(.30,.66,f));c*=.72+.6*fbm(s*9.+seed);float cl=ss(.56,.78,fbm(s*3.6+vec3(uT*.02,0,seed+9.)));c=mix(c,vec3(1.,.93,.88),cl*.42*(1.-ban));float d=dot(n,L);c*=ss(-.12,.75,d)*1.35+.025;c+=mix(c2,EMBER,.5)*pow(1.-z,3.)*ss(-.35,.7,d)*1.3;o=vec4(c,ss(1.,1.-px*1.5,l));}',
    ' float gl=exp(-max(l-1.,0.)*9.)*.34*ss(-.6,.9,dot(normalize(q+1e-4),L.xy));o.rgb+=mix(c2,CORAL,.4)*gl*(1.-o.a);o.a=max(o.a,gl*.5);',
    ' if(b.w>.01){vec2 e=rot(-.32)*q;e.y/=.24;float rr=length(e);float ba=ss(1.35,1.42,rr)*ss(2.25,2.1,rr)*(.35+.65*fract(sin(floor(rr*26.))*91.7));float front=step(e.y,0.);float hid=(1.-front)*step(l,1.);float sh=ss(-.2,.5,dot(q,L.xy)+.7);vec3 rc=mix(c2,vec3(1.,.82,.70),.5)*(.25+.75*sh);float a=ba*b.w*(1.-hid)*.85;o.rgb=mix(o.rgb,rc,a);o.a=max(o.a,a);}return o;}',
    // one layer of stars; nearer layers spread faster as we travel towards the sun
    'vec3 stars(vec2 p,float sc,float seed){vec2 g=p*sc;vec2 id=floor(g);float a=h(vec3(id,seed));vec2 o=fract(g)-.5-(vec2(h(vec3(id,seed+3.)),h(vec3(id,seed+7.)))-.5)*.76;',
    ' float on=step(.46,a);float big=pow(fract(a*57.3),6.);float r=(.018+.045*big)*(sc<12.?.46:1.);float tw=.72+.28*sin(uT*(.7+fract(a*31.)*1.8)+a*50.);float d=length(o);',
    ' return on*tw*(smoothstep(r,r*.25,d)+big*.07*exp(-d*22.))*(.50+.95*fract(a*91.7))*mix(vec3(1.,.80,.68),vec3(.80,.88,1.),fract(a*17.));}',
    'void main(){float m=min(uR.x,uR.y);vec2 p=(gl_FragCoord.xy-.5*uR)/m;vec2 q=(p-uS.xy)/uS.z;float l=length(q);float px=1.8/(m*uS.z);',
    ' vec3 night=vec3(.067,.067,.063);vec3 col=night;',
    ' if(uK.x>.001){vec2 dr=vec2(uT*.0022,uT*.0009);float cloud=fbm(vec3(p*1.25/(1.+uK.y*.10)+dr*2.,3.));col+=uK.x*(vec3(.20,.05,.045)*pow(cloud,2.4)+vec3(.035,.03,.075)*pow(1.-cloud,2.2));',
    '  col+=uK.x*(stars(p/(1.+uK.y*.16)+dr,34.,1.)*.55+stars(p/(1.+uK.y*.42)+dr*2.,19.,2.)*.8+stars(p/(1.+uK.y*.95)+dr*4.,9.,3.))*(1.-uK.z);}',
    ' if(uL.x>.999&&uL.y<.5){gl_FragColor=vec4(uC,1.);return;}',
    ' if(uO.w>.001){vec2 e=p/uO.xy;float el=length(e);float off=abs(el-1.)*min(uO.x,uO.y);float back=mod(uO.z-atan(e.y,e.x),6.28318);col+=vec3(1.,.42,.26)*uO.w*(exp(-off*230.)*.75*exp(-back*1.5)+exp(-off*60.)*.16*exp(-back*2.6)+exp(-off*420.)*.10);}',
    ' float w=uK.z;if(w>.001){float r=length(p);vec3 j=warp(p,w,.05+w*1.05)*ss(0.,.25,w)*(.45+1.45*w);j+=mix(EMBER,vec3(.7,.85,1.),.35)*w*w*(.026/(r+.05)+.05*exp(-r*2.4));col=mix(col,vec3(.03,.026,.034),w*.6)+j/(1.+j*.45);}',
    ' if(uF.y>.001){vec4 o=planet(p,uB,uB1,uB2,uF.x);vec3 k=o.rgb/(1.+o.rgb*.5)*1.4;col=mix(col,k,clamp(o.a,0.,1.)*uF.y);}',
    ' if(uHeat>.001){',
    ' float g=max(l-1.,0.);col+=vec3(.906,.298,.235)*(.50*exp(-g*3.1)+.085*exp(-g*.95))*uHeat;col+=vec3(1.,.55,.32)*.38*exp(-g*17.)*uHeat;',
    ' if(l<1.+px){float z=sqrt(max(0.,1.-l*l));vec3 s=vec3(q,z);float a=uT*.045;float c=cos(a),sn=sin(a);s.xz=mat2(c,-sn,sn,c)*s.xz;',
    '  vec3 w=vec3(fbm(s*2.1+uT*.035),fbm(s*2.1+5.2-uT*.03),fbm(s*2.1+9.1));',
    '  float f=fbm(s*2.6+w*2.4);float r=fbm(s*7.+w*3.);float v=smoothstep(.22,.80,f*.78+r*.26);',
    '  vec3 k=mix(vec3(.44,.045,.03),vec3(.906,.298,.235),smoothstep(0.,.46,v));k=mix(k,vec3(1.,.50,.29),smoothstep(.42,.76,v));k=mix(k,vec3(1.,.86,.66),smoothstep(.76,1.,v));',
    '  vec3 L=normalize(vec3(-.55+uM.x*.25,.62+uM.y*.25,.62));float d=dot(vec3(q,z),L);k*=.42+.78*smoothstep(-.55,.95,d);',
    '  k+=vec3(1.,.46,.27)*pow(1.-z,2.6)*.62;col=mix(col,k,smoothstep(px,-px,l-1.));}}',
    // Coral light in rays from the middle: it bursts out to fill the screen, or tears open to let you through.
    ' if(uL.x>.001&&uL.x<.999){float r=length(p),an=(atan(p.y,p.x)/6.28318+.5)*72.,id=floor(an),f=fract(an);float ry=mix(h1(id),h1(mod(id+1.,72.)),f*f*(3.-2.*f));float e=pow(uL.x,1.6)*2.7*(.5+.75*ry);float d=r-e,in_=uL.y<.5?ss(.012,-.05-.10*uL.x,d):ss(-.012,.05+.10*uL.x,d);col=mix(col,uC,in_);col+=mix(CORAL,EMBER,.65)*exp(-abs(d)*(uL.y<.5?16.:20.))*(1.-uL.x)*1.15;}',
    ' col+=(h(vec3(gl_FragCoord.xy,fract(uT)))-.5)*.02;gl_FragColor=vec4(col,1.);}'
  ].join('\n');
  window.Sky = function (canvas, still, start) {
    var gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance' });
    if (!gl) return null;
    var coral = [0.906, 0.298, 0.235]; // #e74c3c, as the page's own coral
    try { if (window.matchMedia('(color-gamut: p3)').matches) { gl.drawingBufferColorSpace = 'display-p3'; if (gl.drawingBufferColorSpace === 'display-p3') coral = [0.840, 0.344, 0.272]; } } catch (e) { /* sRGB */ }
    function sh(t, s) { var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(x)); return null; } return x; }
    var v = sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'), f = sh(gl.FRAGMENT_SHADER, F);
    if (!v || !f) return null;
    var pr = gl.createProgram(); gl.attachShader(pr, v); gl.attachShader(pr, f); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null; gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var a = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    var U = {}; ['uR', 'uT', 'uS', 'uHeat', 'uM', 'uK', 'uB', 'uB1', 'uB2', 'uF', 'uO', 'uL', 'uC'].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); });
    var scale = Math.min(window.devicePixelRatio || 1, 1.5), w = 1, hh = 1, run = false, raf = 0, last = 0, sum = 0, count = -30, before = 0, settled = false, best = Math.min(window.devicePixelRatio || 1, 1.5), t0 = performance.now();
    var api = { pos: start || null, scroll: 0, warp: 0, drift: 0, away: 0, calm: 1, coral: 0, tear: 0, planet: null, m: [0, 0], onframe: null, tick: null };
    var mm = [0, 0];
    function size() { w = canvas.clientWidth || 1; hh = canvas.clientHeight || 1; canvas.width = Math.round(w * scale); canvas.height = Math.round(hh * scale); gl.viewport(0, 0, canvas.width, canvas.height); }
    // Where the sun rests: huge, off the right edge; on tall screens, rising from the top right.
    api.home = function () { var r = w / hh; var p = r > 1 ? { x: r * 0.5 - 0.20, y: 0.10, r: 0.56 } : { x: 0.20, y: hh / w * 0.5 - 0.42, r: 0.46 }; p.heat = 1; p.star = 1; p.travel = 1.7; return p; };
    function draw(now) {
      if (api.onframe) api.onframe(now); if (api.tick) api.tick(now);
      var p = api.pos || api.home();
      mm[0] += (api.m[0] - mm[0]) * 0.05; mm[1] += (api.m[1] - mm[1]) * 0.05;
      gl.uniform2f(U.uR, canvas.width, canvas.height); gl.uniform1f(U.uT, still ? 40 : 40 + (now - t0) / 1000);
      gl.uniform3f(U.uS, p.x * (1 + api.away * 1.5) + mm[0] * 0.012, p.y * (1 + api.away * 2) + mm[1] * 0.012 + api.scroll * 0.2, p.r * (1 + api.away * 0.7)); gl.uniform1f(U.uHeat, api.away > 0.995 ? 0 : p.heat * (1 - api.away)); gl.uniform2f(U.uM, mm[0], mm[1]);
      var b = api.planet, o = p.orbit || [1, 1, 0, 0];
      gl.uniform4f(U.uO, o[0], o[1], o[2], o[3]); gl.uniform3f(U.uL, api.coral, api.tear, 0); gl.uniform3fv(U.uC, coral);
      gl.uniform4f(U.uK, (p.star || 0) * api.calm, (p.travel || 0) + api.drift, api.warp, 0);
      if (b) { gl.uniform4f(U.uB, b.x, b.y, b.r, b.ring); gl.uniform3fv(U.uB1, b.c1); gl.uniform3fv(U.uB2, b.c2); gl.uniform2f(U.uF, b.seed, b.on); } else gl.uniform2f(U.uF, 0, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    function loop(now) {
      raf = 0; if (!run) return;
      // Slow frames lower the resolution. If that doesn't help, the browser is holding the rate down
      // (a battery saver, say), so the sharper picture comes back and stays.
      var gap = last ? now - last : 0;
      if (!settled && gap && gap < 250) {
        count += 1; if (count > 0) sum += gap;
        if (count === 45) {
          var mean = sum / 45; count = -8; sum = 0;
          if (before && mean > before * 0.88) { scale = Math.min(best, scale / 0.75); settled = true; size(); }
          else if (mean > 24 && scale > 0.6) { before = mean; scale *= 0.75; size(); }
          else before = 0;
        }
      }
      last = now; draw(now); raf = requestAnimationFrame(loop);
    }
    api.start = function () { if (still) { draw(0); return; } if (!run) { run = true; last = 0; raf = requestAnimationFrame(loop); } };
    api.stop = function () { run = false; if (raf) cancelAnimationFrame(raf); raf = 0; };
    api.resize = function () { size(); draw(performance.now()); };
    size(); draw(performance.now());
    return api;
  };
})();
