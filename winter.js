// Six altitudes, measured in landed gifts. The soundtrack clock never moves the scenery.
// Only translucent paper cutouts are cached. Sky, ambient motion and the return to the
// village share the same stage and can be recomposed at a new size on rotation.
function winterView(canvas) {
  const screen = canvas.getContext('2d');
  const TAU = 2 * Math.PI;
  const clamp = x => Math.max(0, Math.min(1, x));
  const ease = x => (x = clamp(x), x * x * (3 - 2 * x));
  const frac = x => x - Math.floor(x);
  const hash = i => frac(Math.sin(i * 129.72 + 35.45) * 4127.357);
  const sheets = new Map();
  let g, w, h, ratio, theme, low, quiet, time, ending, round, lastFrame;
  let scene = -1, prior = -1, switched = 0, santaStart = 0, texture;

  // [zenith, middle sky, horizon] for village, forest, peaks, aurora, space and home.
  const skies = [
    [
      ['#1477aa','#80d3ed','#fff5d8'], ['#1266a0','#7fc9e4','#fff0cc'],
      ['#153e7b','#6eb8df','#fbe4ca'], ['#092448','#215a89','#e19da8'],
      ['#061431','#0c3161','#396094'], ['#051d40','#0b4170','#91b5d8']
    ],[
      ['#63558a','#fa9e95','#ffe3ab'], ['#67508a','#ee918c','#ffda99'],
      ['#413f87','#b493ce','#ffc58c'], ['#1e1b54','#6f5da6','#f89d88'],
      ['#100f39','#36275b','#935787'], ['#2c2866','#705b9d','#fab49b']
    ],[
      ['#091832','#163964','#5d82ab'], ['#071a38','#1d436f','#5779a0'],
      ['#0a1634','#214665','#638db0'], ['#050e2a','#0d3655','#3a8190'],
      ['#030d25','#0e2649','#2a4764'], ['#05132d','#122b51','#306589']
    ]
  ];
  const snowy = [
    ['#fffdfd','#dce9ff','#a1bde1','#6189ad','#2e5680','#103653'],
    ['#fff2ee','#f3d1dc','#c1aacb','#897da7','#504c75','#2b3253'],
    ['#f4f6ff','#c6d6f0','#869ec3','#506e99','#2e4d71','#132e4a']
  ];
  function linear(x,y,u,v,...colors) {
    const grad = g.createLinearGradient(x,y,u,v);
    colors.forEach((c,i)=>grad.addColorStop(i/(colors.length-1),c));
    return grad;
  }
  function rect(x,y,a,b,c) { g.fillStyle=c; g.fillRect(x,y,a,b) }
  function oval(x,y,a,b,c) {
    g.fillStyle=c; g.beginPath(); g.ellipse(x,y,a,b,0,0,TAU); g.fill();
  }
  function dot(x,y,r,c) { oval(x,y,r,r,c) }
  function path(p) {
    g.beginPath(); g.moveTo(p[0],p[1]);
    for(let i=2;i<p.length;i+=2) g.lineTo(p[i],p[i+1]);
  }
  function paper(c,...p) { path(p); g.closePath(); g.fillStyle=c; g.fill() }
  function ink(c,width,...p) {
    path(p); g.strokeStyle=c; g.lineWidth=width; g.stroke();
  }
  function glow(x,y,r,c) {
    const rad = g.createRadialGradient(x,y,0,x,y,r);
    rad.addColorStop(0,c); rad.addColorStop(1,c.slice(0,7)+'00');
    rect(x-r,y-r,2*r,2*r,rad);
  }
  function star(x,y,r,color) {
    const p=[];
    for(let i=0;i<10;i++){
      const a=(i-2.5)*Math.PI/5, d=i%2?r*.45:r;
      p.push(x+Math.cos(a)*d,y+Math.sin(a)*d);
    }
    paper(color,...p);
  }
  function sheet(width,height) {
    const a=document.createElement('canvas');
    a.width=Math.ceil(width); a.height=Math.ceil(height);
    return a;
  }
  function grain() {
    // A stable tile of tiny fibres. Generated once so the grain doesn't "swim".
    if(!texture) {
      const tile=sheet(192,192), c=tile.getContext('2d'), pixels=c.createImageData(192,192);
      let seed=10529;
      const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)>>>16)/65535;
      for(let i=0; i<pixels.data.length; i+=4){
        const v=noise()>.5?255:0;
        pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=v;
        pixels.data[i+3]=noise()*12;
      }
      c.putImageData(pixels,0,0);
      for(let i=0;i<420;i++){
        c.fillStyle=i%2?'#ffffff0b':'#2b153708';
        c.fillRect(noise()*192,noise()*192,1+noise()*3,1);
      }
      texture=screen.createPattern(tile,'repeat');
    }
    rect(0,0,w,h,texture);
  }
  function sky(stage,alpha,base) {
    const colors=skies[theme][stage];
    g.save();g.globalAlpha=alpha;
    rect(0,0,w,h,linear(0,0,0,base,...colors));
    if(theme===1 && stage<3) glow(w*.78,h*.41,Math.min(w,h)*.56,'#ffdf9b65');
    if(stage>=3 || theme===2 || stage===1 && theme===1) {
      const n=stage===4?(low?58:129):30;
      for(let i=0;i<n;i++){
        const x=hash(i)*w,y=hash(i+400)*base,r=.45+1.1*hash(i+220);
        if(i%12 || stage<3) dot(x,y,r*.72,i%4?'#ffffff97':'#ffedbcd9');
        else paper('#ffebbc',x,y-2.6*r,x+.43*r,y-.4*r,x+1.7*r,y,x+.43*r,y+.45*r,x,y+2.6*r,x-.43*r,y+.4*r,x-1.7*r,y,x-.46*r,y-.4*r);
      }
    }
    // Translucent overlapping tissue, not a flashing light on the beat.
    if(stage===3 || (theme===2 && stage!==4)) {
      const t=quiet?0:time*.39;
      for(let i=0;i<2;i++){
        const y=base*((stage===5?.26:.21)+i*.09+.023*Math.sin(t+i));
        const crest=y-base*(.10+.06*Math.cos(t*.91+i));
        const dip=y+base*(.24+.054*Math.sin(t+i));
        g.beginPath();g.moveTo(-10,y-.06*base);
        g.bezierCurveTo(.28*w,crest,.57*w,dip,w+10,y-.04*base);
        g.lineTo(w+10,y+base*.027);
        g.bezierCurveTo(.57*w,dip+.02*base,.28*w,crest+.085*base,-10,y+base*.036);
        g.closePath();
        const green=theme===1?'#f49bd6':'#50f3c4';
        g.fillStyle=linear(0,y-.07*base,0,y+.19*base,green+'00',green+(stage===3?'8f':'59'),'#52f6d719');g.fill();
      }
    }
    g.restore();
  }

  // Landscape pieces are all drawn in CSS pixels, with identical local anchors
  // for cold and illuminated versions. A roof can never drift away from its windows.
  function peaks(y,s,p,scenic) {
    for(let k=0;k<3;k++){
      const span=s*(k===0?.46:.38), foot=y+s*(.04+k*.072);
      for(let i=-2;i*span<w+span;i++){
        const x=(i+.29*k)*span, b=span*(.91+hash(i+18*k)*.3);
        const top=foot-(.17+.125*hash(i+k*39))*(scenic?1.3:1)*s;
        const d=foot-top;
        const mountain=linear(x,top,x,foot,p[k+2],p[k+3]);
        paper(mountain,x-b,foot,x-b*.45,top+d*.37,x,top,x+b*.45,top+d*.42,x+b,foot,x+b,h+2,x-b,h+2);
        paper('#152c5521',x,top,x+b*.45,top+d*.42,x+b,foot,x+.29*b,top+d*.68,x+.2*b,top+d*.70);
        if(k<2){
          paper(k===0?p[0]:p[1],x-.38*b,top+.315*d,x,top,x+.39*b,top+.365*d,x+.19*b,top+.24*d,x+.20*b,top+.37*d,x+.028*b,top+.15*d,x-.13*b,top+.32*d,x-.106*b,top+.20*d);
          paper('#35578726',x,top,x+.39*b,top+.365*d,x+.19*b,top+.24*d,x+.20*b,top+.37*d,x+.028*b,top+.15*d);
        }
      }
    }
  }
  function banks(y,depth,p,n) {
    for(let i=0;i<n;i++){
      const top=y+depth*i/n, a=depth*.13;
      g.beginPath();g.moveTo(0,top);
      g.bezierCurveTo(.21*w,top+(i%2?1:-1)*a,.55*w,top+(i%2?-1:1)*a,.78*w,top);
      g.quadraticCurveTo(.92*w,top+a*.22,w,top-a*.26);
      g.lineTo(w,h+2);g.lineTo(0,h+2);g.closePath();
      g.fillStyle=linear(0,top-a*.25,0,top+depth*.42,p[i===0?1:0],p[i===0?2:1]);g.fill();
    }
  }
  function fir(x,y,size,p,decor=0) {
    g.save();g.translate(x,y);g.scale(size/100,size/100);
    rect(-3,-20,6,20,'#55393f');
    for(let j=3;j>=0;j--){
      const a=13+j*5.2, b=-100+j*17, drop=28+4*j;
      const edge=(c,top,base,r)=>{
        g.beginPath();g.moveTo(0,top);
        g.quadraticCurveTo(r*.62,base-9,r,base);
        g.quadraticCurveTo(r*.9,base+5,r*.40,base-.6);
        g.quadraticCurveTo(1,base+7,-r*.41,base-1);
        g.quadraticCurveTo(-r*.88,base+4,-r,base);
        g.quadraticCurveTo(-r*.32,top+8,0,top);
        g.fillStyle=c;g.fill();
      };
      edge(linear(-a,b,a,b,p[3],p[5]),b,b+drop,a);
      edge('#0c254c35',b+2,b+drop*.62+3,a*.81);
      edge(linear(0,b,0,b+drop*.7,p[0],p[1]),b-1,b+drop*.62,a*.82);
      if(decor){
        ink('#edc781',1,-.77*a,b+drop*.8,0,b+drop*.96,.77*a,b+drop*.76);
        for(let i=-1;i<2;i++){
          const u=a*.68*i,v=b+drop*(i===0?.96:.81);
          const col=(i+j)%2?'#ff6454':'#ffdb6d';
          if(decor>1) glow(u,v,6,'#fff3a480');
          dot(u,v,1.6,decor>1?col:'#65738a');
        }
      }
    }
    g.restore();
  }
  function woods(y,s,p) {
    for(let i=0;i<=Math.ceil(w/s*22);i++){
      const x=i*s/22,top=y-s*(.062+hash(i+200)*.13);
      const a=s*.042;
      paper(p[i%3?4:3],x,top,x+a,y,x-a,y);
      paper(p[i%3?4:3],x,top,x+a*.72,y*.59+top*.41,x-a*.72,y*.59+top*.41);
    }
  }
  function pane(x,y,a,b,on,grid=true) {
    if(on) glow(x+a/2,y+b/2,1.5*b,'#ffaf3472');
    rect(x-1,y-1,a+2,b+2,'#462637');
    rect(x,y,a,b,on?linear(x,y,x,y+b,'#fff5bc','#ffac34'):'#273654');
    if(grid){
      rect(x+a*.45,y,a*.1,b,'#924425');rect(x,y+b*.46,a,b*.09,'#924425');
    }
  }
  function cottage(x,y,size,p,on,tint=0) {
    g.save();g.translate(x,y);g.scale(size/100,size/100);
    const wall=['#ae3e30','#865156','#78505d'][tint];
    rect(-45,-43,51,44,wall);
    rect(5,-43,43,44,'#70333a');
    paper(wall,-45,-43,-17,-76,13,-43);
    paper('#291c4138',-45,-41,-17,-69,10,-39,10,-44,-17,-74);
    pane(-32,-38,11,14,on>0);pane(-15,-38,11,14,on>.2);
    pane(18,-34,19,18,on>.38);
    rect(-16,-16,9,17,'#581d2b');rect(-18,-19,13,3,p[0]);
    paper(linear(-12,-73,-12,-42,p[0],p[1]),-17,-75,23,-75,55,-42,10,-42);
    rect(14,-85,9,19,'#b74138');rect(13,-86,11,5,'#6b303c');rect(12,-88,13,4,p[0]);
    ink('#39304c5e',9,-48,-41,-17,-73,11,-40,50,-40);
    ink(p[0],9,-48,-44,-17,-77,11,-44,50,-44);
    if(on>.7) for(let i=0;i<6;i++) dot(14+7*i,-39,1.6,i%2?'#ff8a51':'#ffea89');
    g.restore();
  }
  function clock(x,y,size,p,lit) {
    g.save();g.translate(x,y);g.scale(size/100,size/100);
    rect(-10,-73,20,73,linear(-10,0,10,0,'#fff1ce','#f1cca7','#da9677'));
    rect(7,-73,4,73,'#80505178');
    rect(-12,-48,24,3,'#9b7164');rect(-13,-50,26,3,p[0]);
    pane(-3,-38,6,14,lit,false);
    if(lit) glow(0,-61,19,'#ffbf4c9a');
    dot(0,-61,7.5,'#88473b');dot(0,-61,6.6,lit?'#fff8b6':'#fff3d2');
    for(let i=0;i<12;i++)dot(5.6*Math.cos(i*TAU/12),-61+5.6*Math.sin(i*TAU/12),.4,'#613230');
    ink('#65343b',.95,-3,-64,0,-61,4,-63);
    paper('#c74634',-14,-72,0,-96,14,-72);paper('#95283b',0,-96,14,-72,4,-72);
    ink(p[0],4,-13,-72,-9,-74,-5,-72,0,-74,6,-72,11,-74,13,-72);
    if(lit) glow(0,-97,11,'#ffd87999');
    star(0,-97,5,'#ffcd52');
    g.restore();
  }
  function engine(x,y,size,p,on) {
    g.save();g.translate(x,y);g.scale(size/130,size/130);
    rect(-64,-36,48,29,'#b42539');rect(-66,-39,52,5,'#522540');rect(-66,-41,52,3,p[0]);
    for(let i=0;i<3;i++) pane(-60+i*15,-32,11,13,on>.12*i,false);
    rect(-13,-44,30,34,'#d63143');pane(-8,-38,19,18,on>.3,false);
    rect(-17,-46,36,5,'#512137');rect(-17,-49,36,4,p[0]);
    rect(37,-42,10,17,'#34233a');rect(34,-47,16,6,'#503450');
    rect(17,-31,39,21,linear(0,-31,0,-10,'#fa6d46','#c42534','#891f33'));
    rect(53,-31,5,23,'#3c2c42');
    rect(-64,-13,125,4,'#e19d4a');rect(-64,-9,127,5,'#611e33');
    for(const a of [-53,-24,-3,18,40]) {
      dot(a,-5,7,'#2a1c36');dot(a,-5,5,'#b44a42');dot(a,-5,2,'#fedca4');
    }
    ink('#eeb676',1.5,-4,-5,37,-4);
    dot(58,-22,4.5,on>.54?'#fff6ce':'#8f6762');
    if(on>.54) glow(61,-22,22,'#ffce7899');
    g.restore();
  }
  function skyline(y,s,center,view,lit,finale) {
    // The two foreground towers reveal a star from the bottom row up.
    const dx=s*.088;
    for(let j=0;j<=Math.ceil(w/dx);j++){
      const x=j*dx, top=y-s*(.087+.19*hash(j+69));
      rect(x,top,dx+1,y-top,'#213e63');
      rect(x,top,dx,1.5,j%2?'#50c4ce':'#f19cba');
      for(let b=top+6;b<y;b+=s*.022){
        for(let i=0;i<3;i++)if(hash(i+Math.floor(b)+j)>.47)
          rect(x+dx*(i+.3)/3,b,dx*.14,s*.009,hash(b+j)>.67?'#db926f':'#477c9f');
      }
    }
    const logo=['0001000','0011100','1111111','0111110','0111110','0100010','1000001'];
    for(const side of [-1,1]){
      const c=center+side*view*.366,b=s*.073,top=y-s*(side<0?.364:.302);
      rect(c-b,top,b*2,y-top,linear(c-b,0,c+b,0,'#2a5681','#1d355a','#162747'));
      rect(c-b*.68,top-b*.28,b*1.36,b*.28,'#24456d');
      rect(c-b*.84,top-b*.28,b*1.68,2,'#9cebdd');
      ink('#ccedf3',1,c,top-b*.28,c,top-b*.66);dot(c,top-b*.66,1.4,'#ff8478');
      for(let j=0;j<14;j++) for(let i=0;i<7;i++){
        const u=c+(i-3.3)*b*.25,v=top+b*(.28+j*.238);
        const gold=logo[j]?.[i]==='1' && finale && lit>(10-j)/13;
        rect(u,v,b*.14,b*.15,gold?'#ffdb7e':(j>7&&hash(i+9*j)>.48&&lit>.15?'#ebbf93':'#3c6281'));
      }
    }
  }
  function village(layout,finale,light,p) {
    const {center:c, width:v, unit:s, base:y} = layout;
    const left=c-v*.36, right=c+v*.36;
    peaks(y-.114*s,s,p,false);
    woods(y-.04*s,s,p);
    banks(y-.066*s,.14*s,p,1);
    if(theme===2) skyline(y-.036*s,s,c,v,light,finale);
    for(let i=0;i<w/s*11;i++){
      const x=i*s*.092;
      if(Math.abs(x-c)>v*.32) fir(x,y-s*.021,s*(.12+.102*hash(i)),p);
    }
    if(theme===0) {
      clock(left,y-.015*s,.319*s,p,light>.43);
      cottage(left+.091*s,y,.145*s,p,light*1.3,1);
      fir(c-v*.46,y+.01*s,.236*s,p);
      if(!finale || light>.52) {
        const x=c-v*.46+s*.023, top=y-s*.087;
        ink('#723636',s*.004,x,top-s*.018,x,top);
        paper('#eaaa37',x-s*.016,top+s*.013,x-.009*s,top-s*.007,x+.009*s,top-.007*s,x+.016*s,top+.013*s);
        dot(x,top+s*.014,s*.005,'#ffd676');
      }
    }
    if(theme===1) {
      cottage(left-.033*s,y-.044*s,.184*s,p,light*1.15,1);
      rect(left-.13*s,y-.077*s,.32*s,.012*s,'#774359');
      rect(left-.13*s,y-.082*s,.32*s,.006*s,p[0]);
      for(let j=0;j<3;j++) rect(left+(.15*j-.126)*s,y-.072*s,.008*s,.064*s,'#884856');
      rect(0,y-.016*s,w,.013*s,'#64405e');rect(0,y-.014*s,w,.003*s,'#ecaa8e');
      for(let i=0;i<19;i++) {
        const x=c+(i-9)*v/18;
        if(light>Math.abs(i-9)/10){
          glow(x,y-.01*s,.018*s,'#ffdf92aa');dot(x,y-.009*s,.003*s,'#ffe897');
        }
      }
      engine(left+.023*s,y-.018*s,.291*s,p,light);
    }
    if(theme===2){
      fir(left+.033*s,y,.288*s,p,light>.5?2:1);
      star(left+.033*s,y-.298*s,.022*s,light>.53?'#ffcf49':'#c18443');
    }
    if(finale && theme!==2) {
      cottage(c-v*.155,y-.012*s,.097*s,p,light*1.7,2);
      cottage(c+v*.197,y-.013*s,.128*s,p,light*1.48,1);
    }
    fir(c+v*.469,y-.031*s,s*.286,p);
    cottage(right+.012*s,y,.202*s,p,light-.08,theme===2?1:0);
    banks(y-.007*s,Math.max(.16*s,h-y+.05*s),p,4);
    if(finale && light>.2) glow(c,y,.34*s,'#ffe7b53b');
  }
  function forest(layout,p) {
    const {base:y,unit:s}=layout;
    peaks(y-.058*s,s,p,false);
    woods(y+.056*s,s,p);
    for(let i=0;i<w/s*11;i++) {
      const x=i*s*.106;
      fir(x,y+.139*s,s*(.145+hash(i+23)*.157),p);
    }
    banks(y+.097*s,.32*s,p,2);
    for(let j=0;j<2;j++) {
      fir(j?w-.18*s:.18*s,y+.233*s,.392*s,p);
      fir(j?w-.026*s:.026*s,y+.233*s,.555*s,p,1);
    }
    banks(y+.215*s,.26*s,p,2);
  }
  function garland(s,y) {
    const k=s*.00555;
    for(let side=0;side<2;side++){
      g.save();g.translate(side?w-.026*s:.026*s,y+.233*s);g.scale(k,k);
      for(let j=0;j<4;j++) for(let i=-1;i<=1;i++){
        const a=13+j*5.2, b=-100+j*17, drop=28+4*j;
        const u=a*.68*i,v=b+drop*(i===0?.96:.81);
        const elapsed=time-switched-(3-j)*.22-.1*side-i*.05;
        if(elapsed<0&&!quiet) continue;
        const col=(i+j)%2?'#ff6550':'#ffdb6d';
        const pulse=quiet?1:ease(elapsed*5)*(.9+.1*Math.sin(elapsed*3));
        glow(u,v,6.5*pulse+.01,'#ffda7d9a');
        dot(u,v,1.8*pulse,col);
      }
      g.restore();
    }
  }
  function atmosphere(stage,area,light) {
    const {unit:s,base:y}=area;
    if(stage===4) return;
    const key=[stage,Math.round(y),Math.round(area.width),Math.round(area.center),Math.round(18*light)].join('/');
    let img=sheets.get(key);
    if(!img) {
      img=sheet(canvas.width,canvas.height);
      g=img.getContext('2d');
      g.setTransform(ratio,0,0,ratio,0,0);
      g.lineJoin=g.lineCap='round';
      const p=snowy[theme===0 && stage===5?2:theme];
      if(stage===0 || stage===5) village(area,stage===5,light,p);
      if(stage===1) forest(area,p);
      if(stage===2) peaks(y+.05*s,s,p,true);
      if(stage===3) peaks(y+.14*s,s,snowy[2],false);
      g=screen;
      if(sheets.size>=2) sheets.delete(sheets.keys().next().value);
      sheets.set(key,img);
    }
    g.drawImage(img,0,0,w,h);
  }
  function smoke(x,y,s,steam) {
    const n=steam?7:4;
    for(let i=0;i<n;i++) {
      const t=frac(time*(steam?.45:.34)+i/n);
      const dx=(t*t*.082+.014*Math.sin(t*8))*s,dy=t*(steam?.19:.123)*s;
      const r=(.006+t*.014)*s;
      g.save();g.globalAlpha*=Math.sin(Math.PI*t)*.61;
      oval(x-dx,y-dy,r*1.4,r,'#fff6e3');g.restore();
    }
  }
  function birds(age,s) {
    const a=frac(age/9), x=(w+.24*s)*a-.12*s;
    for(let i=0;i<3;i++) {
      const y=h*(.335-.055*a)+[0,-.031,.008][i]*s;
      const wing=(.21+.56*Math.sin(age*6+i))*.014*s;
      const mid=x-s*.046*i,r=s*.014;
      ink('#28405ac4',Math.max(1,s*.0038),mid-r,y-wing,mid-.4*r,y-.14*r-wing*.44,mid,y,mid+.4*r,y-.14*r-wing*.44,mid+r,y-wing);
    }
  }
  function clouds(age,s,y) {
    for(let i=0;i<5;i++) {
      const a=frac(.204*i+age*(.011+.002*i)),x=(w+.76*s)*a-.31*s;
      const v=y+(.103*i-.32)*s, r=(.033+hash(i+10)*.038)*s;
      g.save();g.globalAlpha*=i>2?.57:.38;
      g.beginPath();g.moveTo(x-r*2.9,v);
      g.quadraticCurveTo(x-2.7*r,v-.75*r,x-1.21*r,v-.63*r);
      g.bezierCurveTo(x-1.12*r,v-1.46*r,x+.63*r,v-1.26*r,x+.75*r,v-.54*r);
      g.bezierCurveTo(x+1.6*r,v-.60*r,x+1.55*r,v-.26*r,x+2.91*r,v);
      g.bezierCurveTo(x+.09*r,v+.12*r,x-r*1.32,v+.03*r,x-r*2.9,v);
      g.fillStyle=linear(0,v-r,0,v,'#ffffff','#e0eaff');g.fill();g.restore();
    }
  }
  function shootingStar(age,s) {
    const t=age%4.1;
    if(t>1.45) return;
    const x=w*(.89-.27*t), y=h*(.155+.132*t);
    g.save();g.globalAlpha*=Math.sin(t/1.45*Math.PI);
    ink(linear(x,y,x+s*.16,y-s*.082,'#ffe492','#fff4c900'),Math.max(1,s*.004),x,y,x+s*.16,y-s*.082);
    dot(x,y,s*.005,'#fff4ce');glow(x,y,s*.036,'#ffd87570');
    g.restore();
  }
  function santa(elapsed,s) {
    const k=elapsed/4.3;
    if(k<0 || k>1) return;
    g.save();
    g.translate((w+s*.54)*k-s*.24,h*(.28+.017*Math.sin(k*TAU))-.028*s*Math.sin(k*Math.PI));
    g.scale(s/480,s/480);g.rotate(-.08);
    g.globalAlpha*=.78;
    const color='#f2d3a4';
    ink(color,1,-25,3,18,5,46,-3,75,-4);
    for(let i=0;i<2;i++){
      g.save();g.translate(39+35*i,-3-3*i+2*Math.sin(i+elapsed*7));
      oval(0,0,9,4.5,color);
      const f=Math.sin(elapsed*7+i)*2;
      ink(color,2,-7,1,-10,6,-15,7+f);ink(color,2,-4,2,-7,10);
      ink(color,2,4,2,12,6-f,16,4-f);ink(color,2,5,1,11,9);
      ink(color,4,6,-1,10,-10,14,-9);dot(16,-9,1.7,'#ff8560');
      ink(color,1.5,10,-11,6,-17,6,-21);ink(color,1.3,10,-11,11,-17,10,-20);
      ink(color,1,6,-17,3,-19,3,-22);
      g.restore();
    }
    paper('#b93944',-45,-4,-3,1,4,-4,0,8,-35,8);
    ink(color,2,-45,-5,-5,0,4,-5);
    ink(color,2,-39,13,-3,13,5,9,7,6);rect(-28,7,2,5,color);rect(-9,7,2,5,color);
    dot(-32,-6,9,'#c04e3e');dot(-15,-8,9,'#cf3840');dot(-14,-16,6,color);
    paper('#da3934',-22,-17,-8,-18,-21,-26);dot(-22,-25,2.2,'#fff1da');
    ink(color,2,-21,-17,-8,-18);g.restore();
  }
  function firework(x,y,r,t) {
    if(t<0) return;
    const u=1-Math.exp(-3.1*t),fall=t*t*r*.041;
    g.save();g.globalAlpha*=Math.min(1,t*8)*Math.max(.8,1-(t-.73)*.36);
    for(let i=0;i<18;i++) {
      const a=TAU*i/18+.048*hash(i), span=r*u*(i%2?.71:1)*(.83+.17*hash(i));
      const dx=Math.sin(a)*span,dy=Math.cos(a)*span;
      const col=i%3?'#ffd578':'#fff5da';
      g.beginPath();g.moveTo(x+.19*dx,y+.19*dy);
      g.quadraticCurveTo(x+.64*dx,y+.62*dy-.04*r,x+.85*dx,y+.85*dy+fall);
      g.lineWidth=Math.max(1.2,r*.023);g.strokeStyle=col;g.stroke();
      dot(x+dx,y+dy+1.28*fall,r*.023,col);
    }
    g.restore();
  }
  function foreground(stage,layout,alpha,shift,remaining) {
    if(alpha<=0) return;
    const {unit:s,base:y,center:c,width:v}=layout;
    const final=stage===5, light=final?Math.round(clamp((ending-2.55)/.7)*18)/18:.42;
    g.save();g.globalAlpha=alpha;g.translate(0,shift);
    atmosphere(stage,layout,light);
    if(stage===1) garland(s,y);
    if(!quiet) {
      if(stage===0 || final){
        if(!low && (!final || light>.58)){
          smoke(c+.36*v+.05*s,y-.173*s,s,false);
          if(theme===1) smoke(c-.36*v+.117*s,y-.125*s,s,true);
        }
        if(theme===0 && final && light>.43){
          const x=c-v*.36, top=y-.136*s, d=.032*s;
          const a=Math.sin((ending-2.87)*10)*.28;
          const u=x+d*Math.sin(a), b=top+d*Math.cos(a);
          ink('#803840',Math.max(.8,.002*s),x,top,u,b);dot(u,b,.006*s,'#ffdf68');
        }
        if(final) {
          firework(c-v*.295,y*.294,.135*s,ending-2.7);
          firework(c+v*.292,y*.379,.111*s,ending-3.18);
        }
      }
      if(stage===1 && !low) birds(time-switched,s);
      if(stage===2) clouds(time,s,y);
      if(stage===3 && !low && remaining>2) shootingStar(time-switched,s);
      if(stage===4 && ending==null && remaining>2) santa(time-santaStart,s);
    }
    g.restore();
  }
  return function drawSky(width,height,progress,state={}) {
    const nextRound=state.round??0, nextTheme=state.theme===2?2:state.theme===1?1:0;
    const quality=!!state.low;
    const dpr=Math.min(globalThis.devicePixelRatio||1, quality?1:2,(quality?1100:2000)/Math.max(width,height));
    const newRound=round!==nextRound || theme!==nextTheme;
    const sizeChanged=w!==width || h!==height || dpr!==ratio;
    w=width;h=height;ratio=dpr;round=nextRound;theme=nextTheme;low=quality;
    ending=state.ending??null;quiet=!!state.reduced;time=state.age||0;
    if(newRound || sizeChanged){
      lastFrame=null;sheets.clear();
      if(newRound){ scene=prior=-1; switched=santaStart=time }
      if(sizeChanged){
        canvas.width=Math.ceil(w*ratio);canvas.height=Math.ceil(h*ratio);
        screen.setTransform(ratio,0,0,ratio,0,0);
        screen.lineCap=screen.lineJoin='round';
      }
    }
    const current=Math.max(0,Math.min(4,Math.floor(progress*5+1e-8)));
    // Do not force the fifth scene on a three-note import that skips from peaks to home.
    if(scene<0){scene=current;switched=time;santaStart=time}
    if(ending==null && scene!==current){
      prior=scene;scene=current;switched=time;
      if(current===4) santaStart=time;
    }
    const mix=prior<0 || quiet?1:ease((time-switched)/.6);
    if(mix===1) prior=-1;
    const pull=ending==null?0:clamp(state.pull??1);
    const remaining=state.remaining??Infinity;
    // Animated paper is independent of the 60+ Hz input loop. Only refresh it
    // at film rate, and redraw a held final composition only when layout changes.
    const moving=!quiet && (scene!==4 || time-santaStart<4.3 && remaining>2);
    const tick=ending==null ? moving || mix<1 ? Math.floor(time*(low?18:30)) : 0 : Math.floor(ending*(low?24:40));
    const key=[scene,prior,quiet,tick,remaining<=2,state.ground,state.center,state.viewWidth,ending==null].join('|');
    if(lastFrame===key) return;
    lastFrame=key;
    const home={
      center:state.center??w*.5,width:state.viewWidth??w,base:state.ground??h*.62,
      unit:Math.min(state.viewWidth??w,(state.ground??h*.62)*1.03)
    };
    const unit=Math.min(w,h*1.07);
    function playLayout(k) {
      return {center:w*.5,width:w,unit,base:h*[.61,.684,.774,.96,1][k]};
    }
    g=screen;
    if(pull<1) {
      if(prior>=0) sky(prior,1,h*.82);
      sky(scene,mix,h*.82);
      if(prior>=0) foreground(prior,playLayout(prior),1-mix,mix*unit*.22,remaining);
      foreground(scene,playLayout(scene),mix,0,remaining);
    }
    if(pull>0){
      sky(5,pull,home.base);
      foreground(5,home,Math.min(1,pull*2.5),(1-pull)*(h-home.base+home.unit*.46),remaining);
    }
    if(!low) grain();
  };
}
