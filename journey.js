// The story follows settled geometry. Its clock never drives rhythm judgement.
'use strict';
const Journey = (() => {
 const unit = x => Math.max(0,Math.min(1,x));
 const mix = (a,b,p) => a+(b-a)*p;
 function ease(p){p=unit(p);return p*p*(3-2*p)}
 const endings=['星星回家了，钟楼又响了！','星星照亮了回家的列车。','今夜，整座城为你亮灯。'];
 const duration=4.2;
 function makeActor(){
  let alert=false, pose=null;
  function reaction(perfect,combo,brick,beat,now){
   const width=Math.min(brick.dx,brick.dz);
   const danger=!alert&&!perfect&&width<=.35;
   if(danger)alert=true;
   if(width>.45)alert=false;
   const act=perfect?(combo%3?'clap':'dance'):danger?'peek':null;
   if(!act)return;
   const rank={clap:1,peek:2,dance:3};
   if(pose&&now<pose.end&&rank[act]<rank[pose.act])return;
   const length=act==='dance'?2*(beat||.48):act==='peek'?.78:.38;
   pose={act,start:now,end:now+length};
  }
  function current(now){
   if(!pose||now>=pose.end)return null;
   const phase=unit((now-pose.start)/(pose.end-pose.start));
   return {act:pose.act,phase};
  }
  return {reaction,current};
 }
 // Actual projected extents, including offsets, cuts and three unscored base pieces.
 function bounds(blocks,thick,slope){
  let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
  for(const b of blocks){
   const half=(b.dx+b.dz)*.5;
   left=Math.min(left,b.x-b.z-half);right=Math.max(right,b.x-b.z+half);
   top=Math.min(top,(b.x+b.z-half)*slope-(b.level+1)*thick);
   bottom=Math.max(bottom,(b.x+b.z+half)*slope-b.level*thick);
  }
  return {left,right,top,bottom};
 }
 function panel(w,h,hidden=false){
  const wide=w>h;
  const width=wide?Math.min(.47*w,Math.max(272,Math.min(540,.4*w))):w;
  const height=wide?h:Math.min(.48*h,Math.max(207,Math.min(355,.365*h)));
  return {wide,width,height,vw:wide&&!hidden?w-width:w,vh:wide||hidden?h:h-height};
 }
 function fit(w,h,box,hidden=false){
  const {vw,vh}=panel(w,h,hidden);
  const radius=Math.min(vw*.071,vh*.055,44);
  const room=Math.max(.1,vh*.875-2*radius);
  const scale=Math.min(room/(box.bottom-box.top),vw*.55/(box.right-box.left));
  const center=vw/2-scale*(box.left+box.right)/2;
  const ground=vh*.93-box.bottom*scale;
  return {scale,center,ground,radius,vw,vh};
 }
 function star(g,x,y,r,hollow=false,shine=0,angle=0){
  if(r<.5)return;
  g.save();g.translate(x,y);g.rotate(angle);
  if(shine){
   const light=g.createRadialGradient(0,0,0,0,0,r*2.5);
   light.addColorStop(0,'#ffeca9de');light.addColorStop(.38,'#ffc04055');light.addColorStop(1,'#ffb00000');
   g.fillStyle=light;g.fillRect(-3*r,-3*r,6*r,6*r);
   for(let i=0;i<8;i++){
    g.rotate(Math.PI/4);g.fillStyle='#ffe5a6';g.beginPath();g.moveTo(-r*.038,-r*1.1);
    g.lineTo(0,-r*(i%2?1.46:1.22));g.lineTo(r*.038,-r*1.1);g.fill();
   }
  }
  const pts=Array.from({length:10},(_,i)=>{
   const a=i*Math.PI/5,k=r*(i%2?.465:1);return [Math.sin(a)*k,-Math.cos(a)*k];
  });
  g.beginPath();pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();
  g.lineJoin='round';g.strokeStyle=hollow?'#fff7cebd':'#ffe78e';g.lineWidth=Math.max(1,r*.055);
  if(hollow){g.stroke();g.restore();return}
  g.shadowColor='#6b360346';g.shadowOffsetY=r*.1;g.shadowBlur=r*.1;g.fillStyle='#fac137';g.fill();g.stroke();
  g.shadowColor='transparent';
  const tones=['#ffc13c','#ffe99a','#efa322','#ffca44','#e98413','#ffbf1d','#ffdc60','#fff3ad','#ffc139','#ffea92'];
  pts.forEach((p,i)=>{g.fillStyle=tones[i];g.beginPath();g.moveTo(0,0);g.lineTo(...p);g.lineTo(...pts[(i+1)%10]);g.fill()});
  g.restore();
 }
 function charm(g,brick,proj,scale,thick,w,h,progress,ending,final,pull,landing=0){
  const y=(brick.level+1)*thick+landing;
  const [cx,cy]=proj(brick.x,brick.z,y);
  const [tx,ty]=proj(brick.x+brick.dx*.5,brick.z-brick.dz*.22,y);
  const release=ending===null?0:ease((ending-2.10)/.45);
  const destR=final?.radius||Math.min(w,h)*.051;
  // Keep the charm legible even on the 85-layer tower. It unhooks and
  // swings out to the right before it unfolds into the empty star.
  const r=Math.max(Math.min(scale*.177,Math.min(w,h)*.052),destR*.23*pull);
  const length=Math.max(1,scale*thick*.84,r*1.22*pull);
  const tagY=ty+length;
  const slotX=mix(w*.5,cx,pull);
  const slotY=mix(h*.278,cy-destR*.69,pull);
  if((progress>=.8||ending!==null)&&release<1){
   g.save();g.globalAlpha=1-release;
   star(g,slotX,slotY,mix(Math.min(w,h)*.044,destR,pull),true);
   g.restore();
  }
  if(release<1){
   g.save();g.strokeStyle='#d32b34';g.lineWidth=Math.max(1.1,scale*.043);
   g.lineJoin=g.lineCap='round';g.beginPath();
   const a=proj(brick.x+brick.dx*.35,brick.z-brick.dz*.22,y);
   g.moveTo(...a);g.lineTo(tx,ty);g.lineTo(tx,ty+(length-r*.56)*(1-release));g.stroke();
   g.restore();
  }
  const swing=Math.sin(release*Math.PI);
  const sx=mix(tx,slotX,release)+destR*.94*swing;
  const sy=mix(tagY,slotY,release)-destR*.65*swing;
  const sparkle=ending===null?0:Math.sin(Math.PI*unit((ending-2.55)/.44));
  star(g,sx,sy,mix(r,destR,release)*(1+.12*sparkle),false,release===1,-.56*swing);
 }
 function performer(g,w,h,actor,age,ending,final,still){
  const size=Math.min(88,Math.max(44,Math.min(w,h)*.155));
  if(ending===null){
   const pose=actor.current(age);if(!pose)return;
   const rise=still?1:Math.min(ease(pose.phase*7),ease((1-pose.phase)*6));
   drawPenguin(g,pose.act,size*.72,h-5+size*(1-rise),size,pose.phase,still);
  }else if(ending>=3.25){
   const {vw,vh}=final;
   const height=Math.min(vw*.202,vh*.255,148);
   // The bottom of the future card is not the screen edge in portrait.
   // Enter from below the actual viewport, then brake beside the tower.
   const remaining=1-unit((ending-3.25)/.5),slide=1-remaining**2.4,wave=ending>=3.75;
   // In landscape the runners have less clearance above the bottom edge.
   const rise=vh===h?1-remaining**3.7:slide;
   const x=vw*(1.02-.22*slide),y=mix(h+height*1.08,vh*.97,rise);
   drawPenguin(g,wave?'wave':'sleigh',x,y,
    height,wave?unit((ending-3.75)/.45):slide,still);
  }
 }
 return {makeActor,panel,bounds,fit,charm,performer,ease,mix,duration,endings};
})();
