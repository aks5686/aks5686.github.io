// The five scenes. Each is a fragment shader drawn on one full-screen quad: no libraries, no models.
// Shared uniforms: uR size, uT time, uM pointer, uI intro 0..1, uP page position in screens,
// uW warp 0..1, uC scene centre, uD dimming behind text, uA six angles, uF focus, uB/uB2 planet.
(function () {
  var HEAD = [
    'precision highp float;uniform vec2 uR,uM,uC;uniform float uT,uI,uP,uW,uD,uF;uniform float uA[6];uniform vec4 uB;uniform vec3 uB1,uB2;',
    'const vec3 CORAL=vec3(.93,.30,.22);const vec3 EMBER=vec3(1.,.56,.32);',
    'mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}',
    'float h1(float n){return fract(sin(n*127.1)*43758.5453);}',
    'float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
    'float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}',
    'float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}',
    'float fbm(vec3 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n3(p);p=p*2.03+3.1;a*=.5;}return v;}',
    'float box(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);}',
    'float cyl(vec3 p,float r,float h){vec2 d=abs(vec2(length(p.xz),p.y))-vec2(r,h);return min(max(d.x,d.y),0.)+length(max(d,0.));}',
    'float tor(vec3 p,float R,float r){return length(vec2(length(p.xz)-R,p.y))-r;}',
    'float ss(float a,float b,float x){return smoothstep(a,b,x);}',
    // point stars, still enough to sit behind everything
    'vec3 stars(vec3 d){vec3 c=vec3(0);for(int k=0;k<2;k++){float s=k==0?26.:48.;vec3 p=d*s;vec3 i=floor(p);float a=h3(i+float(k)*9.);vec3 o=fract(p)-.5-(vec3(h3(i+3.),h3(i+5.),h3(i+7.))-.5)*.6;float r=length(o);c+=step(.86,a)*exp(-r*r*(k==0?160.:120.))*(.5+fract(a*91.)*1.1)*(.75+.25*sin(uT*(1.+a)+a*50.))*mix(vec3(1.,.78,.66),vec3(.78,.88,1.),fract(a*17.));}return c;}',
    // streaks of light rushing out of one point; w stretches the points into lines
    'vec3 warp(vec2 p,float w,float speed){float r=length(p)+1e-4,a=atan(p.y,p.x)/6.28318+.5;vec3 c=vec3(0);for(int k=0;k<5;k++){float fk=float(k);float N=70.+fk*34.;float id=floor(a*N);float h=h1(id+fk*311.);float z=fract(h*7.3+uT*speed*(.35+h*.65));float R=.03+pow(z,2.6)*1.7;float len=.004+w*(.10+.75*z*z);float along=ss(R-len,R-len*.25,r)*ss(R+.006,R,r);float off=abs(fract(a*N)-.5-(h1(id+7.)-.5)*.5)/N*6.28318*r;float th=.0011+.0022*z;float line=exp(-off*off/(th*th));float pt=mix(line*along,line*along*1.3,w);c+=pt*(.15+z)*step(.35,h)*mix(vec3(1.,.72,.60),vec3(.70,.84,1.),h1(id+3.));}return c;}',
    'vec3 finish(vec3 c,vec2 fc){c=c/(1.+c*.55)*1.35;c=pow(max(c,0.),vec3(.90));vec2 q=fc/uR-.5;c*=1.-dot(q,q)*.75;c*=1.-uD;c+=(h2(fc+fract(uT)*61.)-.5)*.022;return c;}',
    'vec2 screen(){return (gl_FragCoord.xy-.5*uR)/min(uR.x,uR.y)*(uR.x>uR.y?1.:.82)-uC;}'
  ].join('\n');

  var S = {};

  // ---- 1. The Time Machine: brass console, glass column, a wall of round lights ----
  S.time = [
    'float pump(){return sin(uT*1.7)*.20;}',
    'vec2 map(vec3 p){vec2 r=vec2(1e3,0.);float a=atan(p.z,p.x),l=length(p.xz);',
    // hexagonal console with sloping panels
    ' float k=6.28318/6.;float ha=mod(a+k*.5,k)-k*.5;vec2 hx=l*vec2(cos(ha),sin(ha));',
    ' float slope=(hx.x-.42)*.36;float top=max(hx.x-1.42,abs(p.y+.62+slope*.9)-.055);top=max(top,.40-l);r=vec2(top*.8,1.);',
    ' float rim=length(vec2(hx.x-1.42,p.y+.96))-.045;if(rim<r.x)r=vec2(rim,2.);',
    ' float spar=max(length(vec2(abs(hx.y)-hx.x*.577,p.y+.60+slope*.9))-.032,hx.x-1.44);spar=max(spar,.42-l);if(spar*.7<r.x)r=vec2(spar*.7,2.);',
    ' float ped=cyl(p-vec3(0,-1.35,0),.34+.22*ss(-1.0,-1.7,p.y)+.02*step(.5,fract(p.y*9.)),.55);if(ped*.8<r.x)r=vec2(ped*.8,2.);',
    // knobs and levers on the panels
    ' float ring=floor((hx.x-.62)/.24);float cx=.74+clamp(ring,0.,2.)*.24;float cy=(floor(hx.y/.2)+.5)*.2;float id=h2(vec2(cx*9.+floor((a+k*.5)/k),cy*7.));vec3 kp=vec3(hx.x-cx,p.y+.545+((cx-.42)*.36)*.9,hx.y-cy);',
    ' float kn=id>.55?cyl(kp,.045,.05):length(kp-vec3(0,.02,0))-.038;kn=max(kn,abs(hx.y)-hx.x*.50);if(kn*.7<r.x)r=vec2(kn*.7,id>.72?5.:2.);',
    // column collars and the rings overhead
    ' float col=min(tor(p-vec3(0,-.50,0),.42,.055),tor(p-vec3(0,1.55,0),.42,.06));if(col<r.x)r=vec2(col,2.);',
    ' for(int i=0;i<3;i++){float f=float(i);vec3 q=p-vec3(0,1.75+f*.24,0);q.xz=rot(uT*(.10+f*.05)*(mod(f,2.)*2.-1.))*q.xz;float R=.85+f*.55;float aa=atan(q.z,q.x);float t=max(abs(length(q.xz)-R)-.12,abs(q.y)-.025);t=max(t,-(length(vec2(length(q.xz)-R,(fract(aa*(5.+f*3.)/3.14159)-.5)*R*3.14159/(5.+f*3.)))-.065));if(t*.7<r.x)r=vec2(t*.7,2.);}',
    // floor and wall
    ' float fl=p.y+1.88+.012*step(.5,fract(l*3.));if(fl<r.x)r=vec2(fl,3.);float wl=5.2-l;if(wl<r.x)r=vec2(wl,4.);return r;}',
    'vec3 nor(vec3 p){vec2 e=vec2(.002,0);return normalize(vec3(map(p+e.xyy).x-map(p-e.xyy).x,map(p+e.yxy).x-map(p-e.yxy).x,map(p+e.yyx).x-map(p-e.yyx).x));}',
    'float rods(vec3 p){float b=pump();vec3 q=p;q.xz=rot(uT*.25)*q.xz;float a=atan(q.z,q.x);float k=6.28318/5.;a=mod(a+k*.5,k)-k*.5;vec2 c=length(q.xz)*vec2(cos(a),sin(a));float up=max(length(c-vec2(.17,0.))-.03,abs(p.y-1.05-b)-.62);float dn=max(length(p.xz)-.06,abs(p.y+.02+b)-.62);return min(up,dn);}',
    'vec3 env(vec3 d){float s=ss(.2,.9,sin(d.y*9.+d.x*3.)*.5+.5);return mix(vec3(.05,.03,.03),vec3(.95,.45,.25),s*.55)+vec3(.05,.30,.30)*ss(.2,1.,-d.x)*.8;}',
    'void main(){vec2 u=screen();float on=ss(.10,.45,uI),wallOn=uI*1.7-.55;float an=.45+uT*.035+uM.x*.22+uP*.55+uW*3.;vec3 ro=vec3(sin(an)*4.35,.50+uM.y*.18+uP*.10,cos(an)*4.35);ro*=mix(1.25,1.,ss(0.,1.,uI));vec3 ta=vec3(0,.12,0);vec3 f=normalize(ta-ro),s=normalize(cross(f,vec3(0,1,0))),v=cross(s,f);vec3 rd=normalize(f*1.25+u.x*s+u.y*v);',
    ' float t=0.,g=0.;vec2 m=vec2(0);for(int i=0;i<78;i++){vec3 p=ro+rd*t;m=map(p);float d=rods(p);float gd=max(d,.0);g+=.0065/(.010+gd*gd*9.)*step(-.55,p.y)*step(p.y,1.75);if(m.x<.0015*t||t>14.)break;t+=min(m.x,max(d,.03)+.05);}',
    ' vec3 p=ro+rd*t,c=vec3(0);if(t<14.){vec3 n=nor(p);vec3 L=normalize(vec3(0,.5,0)-p);float ld=length(vec3(0,.5,0)-p);float df=max(dot(n,L),0.)/(1.+ld*ld*.22);vec3 rf=reflect(rd,n);float fr=pow(1.-max(dot(n,-rd),0.),3.);float ao=clamp(map(p+n*.12).x/.12,.25,1.);',
    '  if(m.y<1.5){c=vec3(.10,.045,.035)*(.3+3.*df*on)+env(rf)*.10*on;}',
    '  else if(m.y<2.5){vec3 b=vec3(.80,.47,.22);c=b*(df*2.2*on+.03)+b*env(rf)*(.55+fr)*on;c+=vec3(1.,.7,.4)*pow(max(dot(rf,L),0.),24.)*1.3*on;}',
    '  else if(m.y<3.5){float l=length(p.xz);c=vec3(.07,.045,.045)*(.4+4.*df*on);c+=CORAL*on*.8*exp(-pow((l-2.35)*22.,2.));c+=vec3(.1,.55,.55)*on*.25*exp(-pow((l-3.6)*14.,2.));c+=env(rf)*.05*on;}',
    '  else if(m.y<4.5){float a=atan(p.z,p.x);vec2 w=vec2(a*6.6845,p.y*1.28);float row=floor(w.y);w.x+=.5*mod(row,2.);vec2 id=vec2(floor(w.x),row);vec2 q=fract(w)-.5;float d=length(q);float lit=ss(0.,.25,wallOn-abs(fract(id.x*.0238+.12)-.5)*1.6-h2(id)*.15);float fl=.72+.28*sin(uT*.6+h2(id)*40.);vec3 hue=mix(EMBER,CORAL,h2(id+3.));if(h2(id+9.)>.86)hue=vec3(.22,.72,.70);c=vec3(.085,.045,.035)*(.5+df*9.*on);c+=vec3(.75,.42,.2)*ss(.045,.0,abs(d-.40))*(.10+.5*lit);c+=hue*ss(.36,.30,d)*lit*fl*(.16+.50*exp(-d*d*12.))*(.35+.65*h2(id+5.));c+=hue*exp(-d*4.)*.10*lit;}',
    '  else{c=mix(vec3(1.,.35,.2),vec3(.3,1.,.9),step(.86,h2(floor(p.xz*5.))))*on*(1.+.4*sin(uT*3.+p.x*20.));}',
    '  c*=ao;}',
    ' c+=mix(CORAL,vec3(1.,.72,.45),.45)*min(g*.55,2.6)*on*(.88+.12*sin(uT*3.4));',
    // the glass of the column
    ' vec2 od=ro.xz,dd=rd.xz;float A=dot(dd,dd),B=dot(od,dd),C=dot(od,od)-.145;float D=B*B-A*C;if(D>0.){float tt=(-B-sqrt(D))/A;float y=ro.y+rd.y*tt;if(tt<t&&y>-.48&&y<1.55){float e=1.-sqrt(D/A)/.38;c+=vec3(1.,.66,.46)*pow(clamp(e,0.,1.),3.)*.30*on;}}',
    ' float sp=length(u-vec2(0,.14));c+=EMBER*exp(-sp*70.)*ss(0.,.06,uI)*(1.-ss(.14,.30,uI))*2.;',
    ' gl_FragColor=vec4(finish(c,gl_FragCoord.xy),1.);}'
  ].join('\n');

  // ---- 2. The Derelict: a ribbed corridor, failing lamps and one torch ----
  S.derelict = [
    'float Z(){return uP*5.2+uT*.10;}',
    'float lamp(float i){float r=h1(i*3.7);float f=step(.12,fract(sin(floor(uT*(7.+r*6.))*12.9898+i*78.2)*43758.5));float dead=step(.72,r);return mix(1.,f,step(.45,r))*mix(1.,.12*step(.9,h1(floor(uT*5.)+i)),dead);}',
    'vec2 bend(float z){return vec2(sin(z*.13)*.9,sin(z*.09+1.)*.22);}',
    'vec2 map(vec3 p){p.xy-=bend(p.z);vec3 q=p;float o=max(abs(q.x)*.80+abs(q.y)*.55,max(abs(q.x)*.92,abs(q.y)));',
    ' float org=(n3(p*vec3(2.6,2.6,1.4))-.5)*.16*ss(4.,16.,p.z)+.02*sin(p.z*18.)*step(.2,abs(p.y));',
    ' vec2 r=vec2(1.22-o+org,1.);float zz=mod(p.z,1.6)-.8;',
    ' float rib=max(abs(zz)-.13,1.06-o+org*.6);if(rib<r.x)r=vec2(rib,2.);',
    ' float zs=mod(p.z+.8,1.6)-.8;float bolt=length(vec3(abs(q.x)-.78,abs(q.y)-.62,abs(zs)-.62))-.035;if(bolt<r.x)r=vec2(bolt,2.);',
    ' float pi=length(vec2(abs(q.x)-.98,q.y-.44+.02*sin(p.z*3.)))-.075;pi=min(pi,length(vec2(abs(q.x)-.86,q.y-.64))-.045);pi=min(pi,length(vec2(q.x+1.04,q.y+.28))-.055);if(pi<r.x)r=vec2(pi,3.);',
    ' float fl=q.y+.86;fl=max(fl,-(max(abs(mod(p.z,.16)-.08)-.045,abs(mod(q.x,.22)-.11)-.08))*step(abs(q.x),.62));fl=max(fl,-.2+0.*q.x);if(fl<r.x)r=vec2(fl,4.);',
    ' float lz=mod(p.z,4.8)-2.4;float lp=box(vec3(q.x,q.y-.99,lz),vec3(.26,.035,.42));if(lp<r.x)r=vec2(lp,5.);return r;}',
    'vec3 nor(vec3 p){vec2 e=vec2(.003,0);return normalize(vec3(map(p+e.xyy).x-map(p-e.xyy).x,map(p+e.yxy).x-map(p-e.yxy).x,map(p+e.yyx).x-map(p-e.yyx).x));}',
    'void main(){vec2 u=screen();float z=Z();vec3 ro=vec3(bend(z)+vec2(sin(uT*.5)*.03,-.08+sin(uT*.9)*.018),z);vec3 ta=vec3(bend(z+3.)+uM*vec2(.35,.22),z+3.);vec3 f=normalize(ta-ro),s=normalize(cross(vec3(0,1,0),f)),v=cross(f,s);vec3 rd=normalize(f*.95+u.x*s+u.y*v);',
    ' float torch=ss(.06,.10,uI)*(uI<.30?step(.35,h1(floor(uT*14.))):1.);float t=.02,g=0.;vec2 m=vec2(0);vec3 steam=vec3(0);',
    ' for(int i=0;i<80;i++){vec3 p=ro+rd*t;m=map(p);if(m.x<.0018*t||t>26.)break;t+=m.x*.78;}',
    ' vec3 p=ro+rd*t,c=vec3(0);vec3 aim=normalize(vec3(uM.x*.55,uM.y*.40-.05,1.));aim=normalize(aim.x*s+aim.y*v+aim.z*f);',
    ' if(t<26.){vec3 n=nor(p);vec2 b=bend(p.z);vec3 q=vec3(p.xy-b,p.z);float ao=clamp(map(p+n*.16).x/.16,.12,1.);float gr=.65+.7*fbm(p*vec3(5.,5.,2.));vec3 alb=vec3(.20,.215,.21)*gr;if(m.y>1.5&&m.y<2.5)alb=vec3(.15,.155,.15)*gr;if(m.y>2.5&&m.y<3.5)alb=vec3(.19,.17,.155)*gr;if(m.y>3.5&&m.y<4.5)alb=vec3(.10,.105,.105)*gr;',
    '  float cone=pow(max(dot(normalize(p-ro),aim),0.),26.);vec3 h=normalize(-rd+normalize(ro-p));float sp=pow(max(dot(n,h),0.),30.);c+=(alb*max(dot(n,-rd),0.)+vec3(.35)*sp*gr)*cone*torch*vec3(1.,.90,.80)*5./(1.+t*t*.09);',
    '  for(int k=0;k<3;k++){float i=floor(p.z/4.8)+float(k)-1.;float lz=i*4.8+2.4;float ord=ss(0.,.18,uI*1.9-.62-max(lz-ro.z,0.)*.045);vec3 lp=vec3(bend(lz)+vec2(0,.92),lz);vec3 L=lp-p;float ld=length(L);L/=ld;float w=max(dot(n,L),0.)/(1.+ld*ld*.85);float e=lamp(i)*ord;vec3 lc=mix(vec3(.46,.78,.82),vec3(1.,.34,.20),step(1.5,mod(i,3.)));c+=alb*lc*w*e*4.4;c+=lc*pow(max(dot(reflect(rd,n),L),0.),18.)*w*e*1.6;if(m.y>4.5&&k==1)c+=lc*e*1.9;}',
    '  if(m.y>3.5&&m.y<4.5)c+=vec3(.8,.10,.05)*.05*(1.+sin(uT*1.6+p.z))*ss(.15,1.,uI);c*=ao;}',
    // mist, and the slow red beacon at the far end
    ' float mist=0.;for(int j=0;j<5;j++){float tt=min(t,1.2+float(j)*1.7);vec3 q=ro+rd*tt;mist+=n3(q*1.1+vec3(uT*.18,-uT*.10,uT*.05))*step(tt,t);}',
    ' vec3 fog=mix(vec3(.020,.042,.046),vec3(.15,.035,.022),.5+.5*sin(uT*1.25));c=mix(c,fog*ss(.45,1.,uI),1.-exp(-t*.085));c+=fog*mist*.16*ss(.4,1.,uI);',
    ' float scan=.94+.06*sin(gl_FragCoord.y*1.6);c*=scan;gl_FragColor=vec4(finish(c*1.25,gl_FragCoord.xy),1.);}'
  ].join('\n');

  // A lit planet with weather, an atmosphere and optional rings. b = x, y, radius, ring.
  var PLANET = [
    'vec4 planet(vec2 p,vec4 b,vec3 c1,vec3 c2,float seed){if(b.z<.004)return vec4(0);vec2 q=(p-b.xy)/b.z;float l=length(q),px=2.5/(min(uR.x,uR.y)*b.z);vec3 L=normalize(vec3(-.72,.46,.50));vec4 o=vec4(0);',
    ' if(l<1.){float z=sqrt(1.-l*l);vec3 n=vec3(q,z),s=n;s.xy=rot(.35)*s.xy;s.xz=rot(uT*.05+seed)*s.xz;float ban=mod(seed,2.);float w=fbm(s*2.4+seed*7.);float f=mix(fbm(s*3.2+w*2.2+seed),fbm(vec3(s.x*.9,s.y*7.+w*2.4,s.z*.9)+seed),ban);vec3 c=mix(c1,c2,ss(.30,.66,f));c*=.72+.6*fbm(s*9.+seed);float cl=ss(.56,.78,fbm(s*3.6+vec3(uT*.02,0,seed+9.)));c=mix(c,vec3(1.,.93,.88),cl*.42*(1.-ban));float d=dot(n,L);c*=ss(-.12,.75,d)*1.35+.025;c+=mix(c2,EMBER,.5)*pow(1.-z,3.)*ss(-.35,.7,d)*1.3;o=vec4(c,ss(1.,1.-px*1.5,l));}',
    ' float gl=exp(-max(l-1.,0.)*9.)*.34*ss(-.6,.9,dot(normalize(q+1e-4),L.xy));o.rgb+=mix(c2,CORAL,.4)*gl*(1.-o.a);o.a=max(o.a,gl*.5);',
    ' if(b.w>.01){vec2 e=rot(-.32)*q;e.y/=.24;float rr=length(e);float ba=ss(1.35,1.42,rr)*ss(2.25,2.1,rr)*(.35+.65*fract(sin(floor(rr*26.))*91.7));float front=step(e.y,0.);float hid=(1.-front)*step(l,1.);float sh=ss(-.2,.5,dot(q,L.xy)+.7);vec3 rc=mix(c2,vec3(1.,.82,.70),.5)*(.25+.75*sh);float a=ba*b.w*(1.-hid)*.85;o.rgb=mix(o.rgb,rc,a);o.a=max(o.a,a);}return o;}'
  ].join('\n');

  // ---- 3. Hyperspace: streaming stars, a jump between worlds ----
  S.hyper = PLANET + [
    'void main(){vec2 u=screen()+uC*(1.-uB.w*0.);vec2 s=(gl_FragCoord.xy-.5*uR)/min(uR.x,uR.y);float jump=ss(.52,.70,uI)*(1.-ss(.84,.96,uI));float w=max(uW,jump);',
    ' vec2 vp=vec2(uM.x*.05,uM.y*.04);vec3 d=normalize(vec3(s-vp,1.1));d.xz=rot(uP*.10+uM.x*.03)*d.xz;d.yz=rot(uM.y*.03)*d.yz;float on=ss(.14,.42,uI);',
    ' vec3 c=vec3(.010,.009,.017);float neb=fbm(d*2.6+4.);c+=(vec3(.24,.055,.045)*pow(neb,2.6)+vec3(.03,.035,.10)*pow(fbm(d*3.1+9.),2.))*on*(1.-w*.6)*1.7;c+=stars(d)*on*(1.-w);',
    ' c+=warp(s-vp,w,.05+w*1.05)*on*ss(0.,.25,w)*(.55+1.5*w);float r=length(s-vp);c+=mix(EMBER,vec3(.7,.85,1.),.45)*w*w*(.030/(r+.045)+.10*exp(-r*2.))*on;c+=vec3(.05,.07,.16)*w*fbm(vec3(atan(s.y,s.x)*3.,r*2.-uT*2.4,uT*.3));',
    ' float k=ss(.86,1.,uI)*(1.-w*.0);vec4 b=uB;b.z*=mix(.02,1.,k)*(1.-.0*w);vec4 pl=planet(s,b,uB1,uB2,uF);c=mix(c,pl.rgb,clamp(pl.a,0.,1.)*k);',
    ' c+=EMBER*exp(-r*90.)*ss(0.,.05,uI)*(1.-ss(.52,.60,uI))*1.7;c+=vec3(1.,.9,.85)*exp(-pow((uI-.70)*38.,2.))*.55;',
    ' gl_FragColor=vec4(finish(c,gl_FragCoord.xy),1.);}'
  ].join('\n');

  // ---- 4. The Orrery: gears, brass arms, six worlds round a coral ember ----
  S.orrery = [
    'float R(int i){return 1.05+float(i)*.40;}',
    'float gear(vec3 p,float r,float n,float th){float a=atan(p.z,p.x),l=length(p.xz);float t=r+.045*clamp(sin(a*n)*2.6,-1.,1.);float d=max(l-t,abs(p.y)-th);float k=6.28318/6.;float aa=mod(a,k)-k*.5;vec2 q=l*vec2(cos(aa),sin(aa));return max(d,-(max(length(q-vec2(r*.56,0.))-r*.23,abs(p.y)-1.)));}',
    'vec2 map(vec3 p){vec2 r=vec2(length(p)-.42,6.);',
    ' float st=cyl(p-vec3(0,-.95,0),.05+.03*step(.5,fract(p.y*3.)),.62);vec2 b=vec2(st,1.);',
    ' vec3 g=p-vec3(0,-1.02,0);g.xz=rot(uT*.12)*g.xz;float d=gear(g,1.18,44.,.045);g=p-vec3(1.62,-1.02,.35);g.xz=rot(-uT*.12*1.18/.52+.1)*g.xz;d=min(d,gear(g,.52,20.,.05));g=p-vec3(-1.25,-1.20,-1.1);g.xz=rot(-uT*.12*1.18/.8)*g.xz;d=min(d,gear(g,.80,30.,.045));if(d*.75<b.x)b=vec2(d*.75,1.);',
    ' float ba=min(cyl(p-vec3(0,-1.62,0),2.9,.06),tor(p-vec3(0,-1.56,0),2.9,.075));ba=min(ba,cyl(p-vec3(0,-1.4,0),.34,.18));if(ba<b.x)b=vec2(ba,3.);',
    ' for(int i=0;i<6;i++){float a=uA[i];float ri=R(i);vec3 q=p;q.xz=rot(a)*q.xz;float h=-.42-.055*float(i);float arm=length(vec2(q.y-h,q.z))-.017;arm=max(arm,max(-q.x-.35,q.x-ri));float up=max(length(q.xz-vec2(ri,0.))-.012,abs(q.y-h*.5)-abs(h)*.5);arm=min(arm,up);arm=min(arm,length(q-vec3(-.38,h,0.))-.055);if(arm<b.x)b=vec2(arm,1.);float f=1.-ss(.0,.9,abs(uF-float(i)));float s=length(q-vec3(ri,0.,0.))-(.105+.022*mod(float(i)*2.,3.)+.10*f*step(-.5,uF));if(s<b.x)b=vec2(s,10.+float(i));float tr=tor(p-vec3(0,h,0),ri,.0065);if(tr<b.x)b=vec2(tr,1.);}',
    ' if(b.x<r.x)r=b;return r;}',
    'vec3 nor(vec3 p){vec2 e=vec2(.002,0);return normalize(vec3(map(p+e.xyy).x-map(p-e.xyy).x,map(p+e.yxy).x-map(p-e.yxy).x,map(p+e.yyx).x-map(p-e.yyx).x));}',
    'vec3 pal(float i){if(i<.5)return vec3(.16,.62,.56);if(i<1.5)return vec3(.46,.34,.86);if(i<2.5)return vec3(.20,.46,.86);if(i<3.5)return vec3(.92,.30,.36);if(i<4.5)return vec3(.90,.52,.18);return vec3(.62,.68,.72);}',
    // an engraved star chart on the dome behind
    'vec3 chart(vec3 d){float la=asin(clamp(d.y,-1.,1.)),lo=atan(d.z,d.x);vec2 g=vec2(lo*6./3.14159*2.,la*12./3.14159*1.);vec2 q=abs(fract(g)-.5);float ln=ss(.012,.0,.5-max(q.x,q.y));float ti=ss(.02,0.,abs(fract(la*7.6394)-.5)-.0)*step(.93,fract(lo*38.197));vec3 c=vec3(.030,.019,.020)+vec3(.05,.022,.016)*fbm(d*3.);c+=vec3(.62,.36,.20)*(ln*.13+ti*.10);return c+stars(d)*vec3(1.,.82,.66)*.85;}',
    'void main(){vec2 u=screen();float on=ss(.10,.40,uI),foc=step(-.5,uF);float an=uT*.02+uM.x*.16;float di=mix(5.9,4.9,foc)*mix(.72,1.,ss(.1,1.,uI));vec3 ro=vec3(sin(an)*di,mix(2.35,1.35,foc)+uM.y*.25,cos(an)*di);vec3 f=normalize(vec3(0,-.30,0)-ro),s=normalize(cross(f,vec3(0,1,0))),v=cross(s,f);vec3 rd=normalize(f*1.45+u.x*s+u.y*v);',
    ' float t=0.,g=0.;vec2 m=vec2(0);for(int i=0;i<76;i++){vec3 p=ro+rd*t;m=map(p);g+=.010/(.05+pow(max(length(p)-.42,0.),2.)*7.);if(m.x<.0014*t||t>15.)break;t+=m.x*.88;}',
    ' vec3 c=chart(rd)*ss(.25,.7,uI);if(t<15.){vec3 p=ro+rd*t,n=nor(p);vec3 L=-normalize(p);float ld=length(p);float df=max(dot(n,L),0.)/(1.+ld*ld*.10);vec3 rf=reflect(rd,n);float fr=pow(1.-max(dot(n,-rd),0.),4.);float ao=clamp(map(p+n*.10).x/.10,.3,1.);float key=max(dot(n,normalize(vec3(.5,.9,.4))),0.);',
    '  if(m.y>5.5&&m.y<6.5){float q=fbm(p*5.+uT*.15);float q2=fbm(p*11.-uT*.1);c=mix(vec3(.55,.06,.04),vec3(1.,.42,.24),ss(.25,.65,q))+vec3(1.,.75,.5)*pow(q2,3.)*2.;c+=EMBER*fr*1.4;c*=on*1.35;}',
    '  else if(m.y>9.5){float i=m.y-10.;vec3 b=pal(i);float w=fbm(p*9.+i*4.+uT*.05);b*=.55+.95*w;c=b*(df*2.6*on+key*.20*on+.03)+EMBER*pow(max(dot(rf,L),0.),14.)*.5*on+b*fr*.7*on;}',
    '  else{vec3 b=m.y>2.5?vec3(.20,.105,.065):vec3(.83,.50,.24);float br=.8+.35*n3(vec3(length(p.xz)*46.,p.y*20.,1.));vec3 e=mix(vec3(.07,.035,.03),vec3(1.,.55,.30),ss(.1,.95,sin(rf.y*6.+rf.x*3.)*.5+.5));c=b*br*(df*1.9+key*.38+.02)*on+b*e*(.42+fr)*on+vec3(1.,.72,.45)*pow(max(dot(rf,L),0.),20.)*.9*on;if(m.y>2.5){float l=length(p.xz);c+=vec3(.9,.5,.25)*.35*on*ss(.02,.0,abs(l-2.62))+vec3(.9,.5,.25)*.30*on*step(2.62,l)*step(l,2.76)*step(.82,fract(atan(p.z,p.x)*19.0986));}}',
    '  c*=ao;c=mix(c,vec3(.03,.018,.018),1.-exp(-max(t-5.,0.)*.10));}',
    ' c+=mix(CORAL,EMBER,.4)*g*.10*on;vec3 oc=-ro;float b=dot(oc,rd);float cl=length(oc-rd*b);c+=CORAL*.16/(.35+cl*cl*2.6)*on;c+=EMBER*exp(-cl*cl*260.)*ss(0.,.05,uI)*(1.-on)*1.5;',
    ' gl_FragColor=vec4(finish(c,gl_FragCoord.xy),1.);}'
  ].join('\n');

  // ---- 5. The Time Ship: console and column inside a battered hull, hyperspace outside ----
  S.ship = PLANET + [
    'float pump(){return sin(uT*(1.7+uW*5.))*.13;}',
    'vec2 map(vec3 p){vec2 r=vec2(1e3,0.);float l=length(p.xy);float a=atan(p.y,p.x);',
    // the great round window: three frames and eight spars
    ' float w1=max(abs(length(p.xy)-2.05)-.15,abs(p.z-2.6)-.20);float k8=6.28318/8.;float aa=mod(a+k8*.5+.39,k8)-k8*.5;vec2 q=l*vec2(cos(aa),sin(aa));float notch=box(vec3(q.x-2.05,q.y,p.z-2.38),vec3(.12,.17,.10))-.02;w1=min(w1,notch);r=vec2(w1,1.);',
    ' float sp=max(length(vec2(q.y,p.z-2.62))-.045,max(.98-q.x,q.x-2.));sp=min(sp,length(vec2(l-1.02,p.z-2.62))-.05);if(sp<r.x)r=vec2(sp,2.);',
    // hull around it, ribbed and uneven
    ' float hu=max(2.45-l,-(p.z-3.));float rz=mod(p.z,1.1)-.55;hu=min(2.9-l+(n3(p*2.3)-.5)*.14,max(abs(rz)-.12,2.55-l));if(p.z>2.5)hu=max(2.18-l,abs(p.z-2.85)-.3);if(hu*.8<r.x)r=vec2(hu*.8,1.);',
    ' float pi=length(vec2(abs(p.x)-2.0,p.y-1.25))-.07;pi=min(pi,length(vec2(abs(p.x)-2.25,p.y-.9))-.05);pi=max(pi,p.z-2.5);if(pi<r.x)r=vec2(pi,2.);',
    // console and column
    ' vec3 c=p-vec3(0,-1.05,.75);float ca=atan(c.z,c.x),cl=length(c.xz);float k=6.28318/6.;float ha=mod(ca+k*.5+uT*.0,k)-k*.5;vec2 hx=cl*vec2(cos(ha),sin(ha));float sl=(hx.x-.3)*.34;float top=max(hx.x-1.02,abs(c.y+sl)-.05);if(top*.8<r.x)r=vec2(top*.8,3.);float rm=min(length(vec2(hx.x-1.02,c.y+.25))-.045,max(length(vec2(abs(hx.y)-hx.x*.577,c.y+sl-.03))-.026,hx.x-1.04));if(rm*.7<r.x)r=vec2(rm*.7,2.);',
    ' float cx=.52+clamp(floor((hx.x-.42)/.2),0.,2.)*.2;float cy=(floor(hx.y/.17)+.5)*.17;float id=h2(vec2(cx*9.+floor((ca+k*.5)/k),cy*7.));float kn=max(length(vec3(hx.x-cx,c.y-.055+(cx-.3)*.34,hx.y-cy))-.040,abs(hx.y)-hx.x*.5);if(kn*.7<r.x)r=vec2(kn*.7,id>.6?5.:2.);',
    ' float co=min(tor(c-vec3(0,.10,0),.27,.04),tor(c-vec3(0,1.62,0),.27,.045));co=min(co,cyl(c-vec3(0,2.4,0),.20,.75));co=min(co,cyl(c-vec3(0,-.7,0),.3,.6));if(co<r.x)r=vec2(co,2.);',
    ' float fl=p.y+1.75;fl=max(fl,-(abs(mod(p.z,.2)-.1)-.03)*step(abs(p.x),1.2)*.0);if(fl<r.x)r=vec2(fl,4.);return r;}',
    'vec3 nor(vec3 p){vec2 e=vec2(.002,0);return normalize(vec3(map(p+e.xyy).x-map(p-e.xyy).x,map(p+e.yxy).x-map(p-e.yxy).x,map(p+e.yyx).x-map(p-e.yyx).x));}',
    'float rods(vec3 p){vec3 c=p-vec3(0,-1.05,.75);float b=pump();c.xz=rot(uT*.4)*c.xz;float a=atan(c.z,c.x);float k=6.28318/3.;a=mod(a+k*.5,k)-k*.5;vec2 q=length(c.xz)*vec2(cos(a),sin(a));return min(max(length(q-vec2(.11,0.))-.022,abs(c.y-1.18-b)-.40),max(length(c.xz)-.038,abs(c.y-.52+b)-.40));}',
    'void main(){vec2 u=screen();float pw=ss(.08,.30,uI)*(uI<.34?step(.3,h1(floor(uT*12.))):1.);float jump=ss(.60,.76,uI)*(1.-ss(.90,1.,uI));float w=max(uW,jump);vec2 sh=vec2(sin(uT*43.),cos(uT*37.))*.010*w;vec3 ro=vec3(uM.x*.45+sh.x,.12+uM.y*.22+sh.y,-2.15+uP*.0);vec3 f=normalize(vec3(uM.x*.1,-.05,2.6)-ro),s=normalize(cross(vec3(0,1,0),f)),v=cross(f,s);vec3 rd=normalize(f*1.02+u.x*s+u.y*v);',
    ' float t=0.,g=0.;vec2 m=vec2(0);for(int i=0;i<82;i++){vec3 p=ro+rd*t;m=map(p);float d=rods(p);g+=.0045/(.010+max(d,0.)*max(d,0.)*14.);if(m.x<.0016*t||t>9.)break;t+=min(m.x,max(d,.03)+.05);}',
    ' vec3 c;vec2 o=rd.xy/rd.z;if(t>=9.||ro.z+rd.z*t>3.15){float op=ss(.44,.60,uI);vec3 d=rd;d.xz=rot(uP*.12)*d.xz;c=vec3(.010,.009,.018)+(vec3(.26,.06,.05)*pow(fbm(d*2.6+4.),2.4)+vec3(.03,.04,.11)*pow(fbm(d*3.1+9.),2.))*1.8*(1.-w*.6)+stars(d)*(1.-w);c+=warp(o*.75,w,.05+w*1.05)*ss(0.,.25,w)*(.6+1.5*w);float r=length(o);c+=mix(EMBER,vec3(.7,.85,1.),.45)*w*w*(.028/(r+.05)+.10*exp(-r*2.));vec4 b=uB;b.z*=1.-w;vec4 pl=planet(o,b,uB1,uB2,uF);c=mix(c,pl.rgb,clamp(pl.a,0.,1.));float iris=ss(1.05*op,1.05*op-.05,r*.95);c*=iris;t=9.;}',
    ' else{vec3 p=ro+rd*t,n=nor(p);vec3 lp=vec3(0,-.1,.75);vec3 L=normalize(lp-p);float ld=length(lp-p);float df=max(dot(n,L),0.)/(1.+ld*ld*.35);vec3 rf=reflect(rd,n);float fr=pow(1.-max(dot(n,-rd),0.),3.);float ao=clamp(map(p+n*.12).x/.12,.2,1.);float gr=.55+.8*fbm(p*4.);vec3 wl=normalize(vec3(0,0,4.)-p);float win=max(dot(n,wl),0.)*ss(.5,.7,uI);vec3 wc=mix(vec3(.10,.10,.20),vec3(.75,.80,1.),w);',
    '  vec3 al=vec3(.17,.165,.16)*gr;if(m.y>1.5&&m.y<2.5)al=vec3(.72,.42,.20)*(.6+.4*gr);if(m.y>2.5&&m.y<3.5)al=vec3(.10,.05,.04);if(m.y>3.5&&m.y<4.5)al=vec3(.08,.075,.075)*gr;',
    '  c=al*(df*3.4*pw*vec3(1.,.55,.38)+win*wc*.55+.012);if(m.y>1.5&&m.y<2.5)c+=al*mix(vec3(.05,.03,.03),vec3(1.,.5,.28),ss(.2,.9,sin(rf.y*8.+rf.x*3.)*.5+.5))*(.35+fr)*pw;c+=vec3(1.,.65,.45)*pow(max(dot(rf,L),0.),22.)*.8*pw*(m.y<1.5?gr*.4:1.);',
    '  if(m.y>4.5)c=mix(vec3(1.,.32,.18),vec3(.28,.95,.86),step(.8,h2(floor(p.xz*6.))))*pw*(.8+.4*sin(uT*4.+p.x*30.));',
    '  if(m.y>3.5&&m.y<4.5)c+=CORAL*.5*pw*exp(-pow((abs(p.x)-1.15)*26.,2.));c*=ao;}',
    ' c+=mix(CORAL,vec3(1.,.72,.45),.4)*min(g*.60,2.4)*pw*(1.+w*.6);float sc=length(u+vec2(0,.12));c+=EMBER*exp(-sc*80.)*ss(0.,.05,uI)*(1.-ss(.08,.2,uI))*2.;',
    ' gl_FragColor=vec4(finish(c,gl_FragCoord.xy),1.);}'
  ].join('\n');

  window.Scene = function (canvas, name, still) { // still: one frame, no motion
    var gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
    if (!gl || !S[name]) return null;
    function sh(t, s) { var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) { console.error(name + ': ' + gl.getShaderInfoLog(x)); return null; } return x; }
    var v = sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'), f = sh(gl.FRAGMENT_SHADER, HEAD + '\n' + S[name]);
    if (!v || !f) return null;
    var pr = gl.createProgram(); gl.attachShader(pr, v); gl.attachShader(pr, f); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(pr)); return null; }
    gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var at = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    var U = {}; ['uR', 'uM', 'uC', 'uT', 'uI', 'uP', 'uW', 'uD', 'uF', 'uB', 'uB1', 'uB2'].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); }); U.uA = gl.getUniformLocation(pr, 'uA[0]');
    var heavy = name !== 'hyper', scale = Math.min(window.devicePixelRatio || 1, heavy ? 1 : 1.5), floor = heavy ? 0.4 : 0.7, top = scale;
    var run = false, raf = 0, last = 0, sum = 0, count = -30, before = 0, settled = false, t = 20, m = [0, 0];
    var api = { intro: 1, page: 0, warp: 0, dim: 0, focus: -1, centre: [0, 0], m: [0, 0], angles: new Float32Array(6), body: [0, 0, 0, 0], c1: [1, 1, 1], c2: [1, 1, 1], onframe: null };
    api.size = function () { canvas.width = Math.max(1, Math.round(canvas.clientWidth * scale)); canvas.height = Math.max(1, Math.round(canvas.clientHeight * scale)); gl.viewport(0, 0, canvas.width, canvas.height); };
    api.draw = function (dt) {
      t += dt; if (api.onframe) api.onframe(dt, t);
      m[0] += (api.m[0] - m[0]) * 0.06; m[1] += (api.m[1] - m[1]) * 0.06;
      gl.uniform2f(U.uR, canvas.width, canvas.height); gl.uniform2f(U.uM, m[0], m[1]); gl.uniform2f(U.uC, api.centre[0], api.centre[1]);
      gl.uniform1f(U.uT, t); gl.uniform1f(U.uI, api.intro); gl.uniform1f(U.uP, api.page); gl.uniform1f(U.uW, api.warp); gl.uniform1f(U.uD, api.dim); gl.uniform1f(U.uF, api.focus);
      gl.uniform1fv(U.uA, api.angles); gl.uniform4fv(U.uB, api.body); gl.uniform3fv(U.uB1, api.c1); gl.uniform3fv(U.uB2, api.c2);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    function loop(now) {
      raf = 0; if (!run) return;
      var gap = last ? now - last : 16; last = now;
      // Slow frames lower the resolution. If that doesn't help, the browser is holding the rate
      // down (a battery saver, say), so the sharper picture comes back and stays.
      if (!settled && gap < 250) {
        count += 1; if (count > 0) sum += gap;
        if (count === 45) {
          var mean = sum / 45; count = -8; sum = 0;
          if (before && mean > before * 0.88) { scale = Math.min(top, scale / 0.8); settled = true; api.size(); }
          else if (mean > 24 && scale > floor) { before = mean; scale = Math.max(floor, scale * 0.8); api.size(); }
          else before = 0;
        }
      }
      api.draw(Math.min(gap, 100) / 1000); raf = requestAnimationFrame(loop);
    }
    api.start = function () { if (still) { api.draw(0); return; } if (!run) { run = true; last = 0; raf = requestAnimationFrame(loop); } };
    api.stop = function () { run = false; if (raf) cancelAnimationFrame(raf); raf = 0; };
    api.size();
    return api;
  };
})();
