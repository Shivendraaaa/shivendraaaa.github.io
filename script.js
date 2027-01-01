// An illustration in SVG coordinates. The Python project does not supply these values.
const positions = [76, 108, 144, 180, 215, 257, 299, 354, 385, 418, 450, 484];
const line = 280;
const id = "07";

// Always replay the selected prefix. Dragging backwards undoes later crossings.
function countThrough(frame) {
  const counted = new Set();

  for (let i = 1; i < frame; i++) {
    const previousX = positions[i - 1];
    const currentX = positions[i];

    if (previousX < line &&
        currentX >= line &&
        !counted.has(id)) {
      counted.add(id);
    }
  }

  return counted.size;
}

const slider = document.querySelector("#scrub");
const parcel = document.querySelector("#parcel");
const frameText = document.querySelector("#frame");
const countText = document.querySelector("#count");
const description = document.querySelector("#belt-description");

function renderFrame() {
  const frame = slider.valueAsNumber;
  const count = countThrough(frame);
  const x = positions[frame - 1];
  parcel.setAttribute("transform", `translate(${x} 129)`);
  description.textContent = `At frame ${frame}, parcel ID ${id} is ${x < line ? "left" : "right"} of the counting line. Count ${count}.`;
  frameText.textContent = String(frame).padStart(2, "0");
  countText.textContent = count;
  slider.setAttribute("aria-valuetext", `Frame ${frame} of 12, count ${count}`);
  slider.parentElement.style.setProperty("--progress", `${100 * (frame - 1) / (positions.length - 1)}%`);
}

// Reveal the interactive control only once the static frame can be updated.
slider.addEventListener("input", renderFrame);
renderFrame();
slider.parentElement.hidden = false;
slider.labels[0].hidden = false;

// The email link works without JavaScript. Report success only after a completed copy.
const email = document.querySelector("#email");
const copyButton = document.querySelector("#copy-email");
const feedback = document.querySelector("#copy-status");
let clearFeedback;

copyButton.hidden = false;
copyButton.addEventListener("click", async () => {
  clearTimeout(clearFeedback);
  const address = email.textContent.trim();
  try {
    await navigator.clipboard.writeText(address);
    feedback.textContent = "Email copied.";
  } catch {
    // Select the address so a visitor can still copy it when access is blocked.
    const range = document.createRange();
    range.selectNodeContents(email);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    feedback.textContent = "Address selected. Use Copy on your device.";
  }
  clearFeedback = setTimeout(() => { feedback.textContent = ""; }, 4500);
});

// Small screens retain the full navigation with or without JavaScript.
const menu = document.querySelector(".menu");
const nav = document.querySelector("#navigation");
menu.hidden = false;
menu.addEventListener("click", () => {
  menu.setAttribute("aria-expanded", menu.getAttribute("aria-expanded") !== "true");
});
nav.addEventListener("click", () => menu.setAttribute("aria-expanded", "false"));
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && menu.getAttribute("aria-expanded")==="true") {
    menu.setAttribute("aria-expanded","false");
    menu.focus();
  }
});
const light = document.querySelector(".light");
const follow = matchMedia("(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)");
document.addEventListener("pointermove", event => {
  if (follow.matches && !event.buttons)
    light.style.transform = "translate("+event.clientX+"px,"+event.clientY+"px)";
}, {passive:true});

// Keep deep links accessible even if the active filter hides their project.
const filters = document.querySelector(".filters");
const projects = [...document.querySelectorAll("article")];
function selectTrack(track) {
  for (const button of filters.children) {
    button.setAttribute("aria-pressed", button.dataset.filter === track);
  }
  for (const project of projects) {
    project.hidden = track !== "all" && !project.dataset.track.split(" ").includes(track);
  }
  document.querySelector("#filter-status").textContent =
    projects.filter(project => !project.hidden).length + " projects shown";
}
filters.addEventListener("click", event => {
  if (event.target.dataset.filter) selectTrack(event.target.dataset.filter);
});
filters.hidden = false;
window.addEventListener("hashchange", () => {
  const target = document.getElementById(location.hash.slice(1));
  if (target?.closest("article[hidden]")) {
    selectTrack("all");
    target.scrollIntoView();
  }
});

// An offline illustration of the server cache, with no API requests.
const requests = document.querySelector(".requests");
const outcome = document.querySelector(".outcome");
const responses = [
  outcome.textContent,
  "At 30 seconds, the cache still has the response. Express returns it without calling GitHub again.",
  "At 61 seconds, the cached response has expired. Express fetches fresh data from GitHub."
];
[...requests.children].forEach((button, index) => {
  button.addEventListener("click", () => {
    for (const item of requests.children) item.setAttribute("aria-pressed", item === button);
    requests.closest(".cache").classList.toggle("hit", index === 1);
    outcome.textContent = responses[index];
  });
});
requests.hidden = false;

// Compute a Sobel gradient once on demand. Subsequent sweeps are compositor effects.
const robot = document.querySelector("#robot");
const edges = document.querySelector("#edges");
const scan = document.querySelector("#scan");
const vision = document.querySelector(".vision");
const context = edges.getContext("2d");
let built = false;
function detectEdges() {
  const w = edges.width = edges.height = Math.min(1024,robot.naturalWidth);
  context.drawImage(robot,0,0,w,w);
  const pixels = context.getImageData(0,0,w,w);
  const data = pixels.data;
  const luma = new Uint8Array(w*w);
  for (let i=0; i<luma.length; i++) {
    const j = i*4;
    luma[i] = .299*data[j] + .587*data[j+1] + .114*data[j+2];
  }
  data.fill(0);
  for (let y=1; y<w-1; y++) {
    for (let x=1; x<w-1; x++) {
      const i=y*w+x, a=i-w, b=i+w;
      const gx=luma[a+1]-luma[a-1]+2*(luma[i+1]-luma[i-1])+luma[b+1]-luma[b-1];
      const gy=luma[b+1]-luma[a+1]+2*(luma[b]-luma[a])+luma[b-1]-luma[a-1];
      const edge = Math.sqrt(gx*gx+gy*gy);
      const j=i*4;
      data[j]=9+edge*1.9;
      data[j+1]=7+edge*.86;
      data[j+2]=6+edge*.40;
      data[j+3]=255;
    }
  }
  context.putImageData(pixels,0,0);
  built=true;
}

// A single indexed mesh for the robot. Each part is a signed-power
// superellipsoid with analytic normals. +Z faces the viewer.
function mountVR() {
  const stage = document.querySelector('.portrait');
  const view = document.createElement('canvas');
  const gl = view.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true});
  if (!gl) return false;
  const vertex = `
    attribute vec3 pos,normal;
    attribute vec2 part;
    uniform vec3 turn;
    varying vec3 N, P, local;
    varying float material;
    void main(){
      float a=turn.x,b=turn.y,c=turn.z;
      mat3 yaw=mat3(cos(a),0.,-sin(a),0.,1.,0.,sin(a),0.,cos(a));
      mat3 pitch=mat3(1.,0.,0.,0.,cos(b),sin(b),0.,-sin(b),cos(b));
      mat3 roll=mat3(cos(c),sin(c),0.,-sin(c),cos(c),0.,0.,0.,1.);
      mat3 rot=part.y>0.5?yaw*pitch*roll:mat3(1.);
      P=rot*pos; N=rot*normal; local=pos; material=part.x;
      float w=1.-P.z*.069;
      gl_Position=vec4(P.x*.453,(P.y+.37)*.453,-P.z*.17,w);
    }`;
  const fragment=`
    precision highp float;
    varying vec3 N,P,local;
    varying float material;
    uniform vec4 face;
    uniform vec3 tint;
    float gate(float x,float edge,float blur){return smoothstep(edge-blur,edge+blur,x);}
    float bar(float x,float w,float blur){return 1.-gate(abs(x),w,blur);}
    void main(){
      vec3 n=normalize(N),v=normalize(vec3(0.,0.,14.5)-P),r=reflect(-v,n);
      float f=pow(1.-max(0.,dot(n,v)),3.);
      float l=dot(n,normalize(vec3(-.55,.9,.52)));
      float key=bar(r.y-.64,.13,.09)*bar(r.x+.27,.65,.12);
      float strip=bar(r.x-.86,.06,.035)*bar(r.y,.69,.12);
      float bounce=bar(r.y+.55,.10,.14);
      vec3 sky=vec3(.95,.98,1.)*(.48*key+.16*max(r.y,0.))
           +tint*(.84*strip+.16*bounce)+vec3(.45)*bar(r.x+.92,.03,.05);
      float ao=1.;
      if(local.y < -1.13) ao=.38+.62*gate(-local.y,1.86,.68);
      vec3 col=vec3(.99,.95,.87)*(.48+.48*l+.12*n.y)+sky*.57;
      if(material<.5){
        float shade=gate(local.z,.33,.33)*(1.-gate(abs(local.y-.08),.88,.24));
        col*=1.-.72*shade;
        col+=vec3(.09,.08,.065);
      }else if(material<1.5) col=vec3(.055,.057,.064)*(1.+.65*l)+sky*.38;
      else if(material<2.5) col=vec3(.28,.27,.26)*(.78+.59*l)+sky*.92;
      else if(material<3.5) col=tint*(.74+.42*l)+sky*.36;
      else if(material<4.5) col=tint*1.24+vec3(.13);
      else {
        col=vec3(.018,.027,.049)+vec3(.09,.11,.14)*max(0.,r.y)+sky*.39;
        col+=vec3(.14,.16,.18)*bar(r.y-.43,.012,.012)*bar(r.x+.39,.38,.12);
        col+=tint*.12*bar(r.y+.69,.02,.05);
        if(local.z>1.05){
          vec2 uv=local.xy-vec2(face.x,.09+face.y);
          vec2 q=vec2(abs(uv.x)-.48,uv.y);
          float d=length(vec2(q.x,max(0.,abs(q.y)-.125*face.z)))-.082;
          if(face.z<.6) d=length(vec2(max(0.,abs(q.x)-.09),q.y))-.023;
          if(face.w==1.) d=length(vec2(max(abs(q.x)-.14,0.),q.y-.08+abs(q.x)*.82))-.038;
          if(face.w==2.){
            vec2 h=vec2(abs(q.x),q.y)*4.9;
            d=min(length(h-vec2(.35,.32))-.49,max(h.x*.85-h.y*.53-.43,h.y-.34))*.17;
          }
          if(face.w==3.) d=abs(length(q)-.17)-.026;
          float led=1.-smoothstep(-.009,.009,d);
          float grid=.82+.18*cos(q.y*175.);
          col+=tint*(.44*exp(-max(0.,d)*11.)+led*grid)+vec3(.53,.37,.15)*led;
          col+=tint*.58*bar(abs(uv.x)-.84,.10,.015)*bar(uv.y+.22,.014,.009);
        }
      }
      col=col*ao+f*(.18+tint*.34)+tint*pow(max(0.,dot(n,normalize(vec3(.75,.28,-.45)))),5.)*.8;
      gl_FragColor=vec4(col,1.);
    }`;
  function program(v,f){
    const p=gl.createProgram();
    for(const [type,source] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){
      const sh=gl.createShader(type);
      gl.shaderSource(sh,source); gl.compileShader(sh);
      if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(sh));
      gl.attachShader(p,sh);
    }
    gl.linkProgram(p);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
    return p;
  }
  const model=program(vertex,fragment);
  const outline=program(`attribute vec2 point;varying vec2 uv;
    void main(){uv=point*.5+.5;gl_Position=vec4(point,0.,1.);}`,`
    precision mediump float;
    varying vec2 uv;
    uniform sampler2D scene;
    uniform float pixel;
    uniform vec3 tint;
    float sampleAt(float x,float y){
      return dot(texture2D(scene,uv+pixel*vec2(x,y)).rgb,vec3(.299,.587,.114));
    }
    void main(){
      float a=sampleAt(-1.,1.),b=sampleAt(0.,1.),c=sampleAt(1.,1.);
      float d=sampleAt(-1.,0.),f=sampleAt(1.,0.);
      float g=sampleAt(-1.,-1.),h=sampleAt(0.,-1.),i=sampleAt(1.,-1.);
      float e=length(vec2(c+2.*f+i-a-2.*d-g,a+2.*b+c-g-2.*h-i));
      gl_FragColor=vec4(tint*e*1.6,min(1.,e*2.));
    }`);
  const verts=[],indices=[];
  const pow=(x,k)=>Math.sign(x)*Math.pow(Math.abs(x)<1e-7?0:Math.abs(x),k);
  function piece(x,y,z,w,h,d,k,m,head=1,res=20,angle=0){
    const base=verts.length/8,cols=res*2+1;
    const ca=Math.cos(angle),sa=Math.sin(angle);
    for(let j=0;j<=res;j++){
      const t=Math.PI*(j/res-.5);
      for(let i=0;i<cols;i++){
        const u=i*Math.PI/res;
        const xyz=[Math.cos(t)*Math.cos(u),Math.sin(t),Math.cos(t)*Math.sin(u)];
        const [a,b,c]=xyz.map((v,l)=>pow(v,k)*[w,h,d][l]);
        const [nx,ny,nz]=xyz.map((v,l)=>pow(v,2-k)/[w,h,d][l]);
        const len=Math.hypot(nx,ny,nz);
        verts.push(x+a*ca-b*sa,y+a*sa+b*ca,z+c,(nx*ca-ny*sa)/len,(nx*sa+ny*ca)/len,nz/len,m,head);
        const n=base+j*cols+i;
        if(i && j) indices.push(n,n-1,n-cols,n-cols,n-1,n-cols-1);
      }
    }
  }
  // Helmet shell, wraparound VR gasket, copper trim and smoked glass.
  piece(0,0,0,1.40,1.18,1.13,.77,0,1,32);
  piece(0,.095,.12,1.46,.47,1.16,.48,1);
  piece(0,.095,.54,1.49,.771,.87,.56,1,1,28);
  piece(0,.095,.61,1.465,.742,.86,.56,3,1,28);
  piece(0,.095,.65,1.46,.722,.86,.56,1,1,28);
  piece(0,.095,.716,1.426,.677,.86,.58,5,1,42);
  for(const side of [-1,1]){
    for(const [x,r,m] of [[1.36,.625,1],[1.48,.582,2],[1.55,.536,3],[1.61,.486,0],[1.68,.35,1],[1.69,.29,2],[1.71,.225,1],[1.73,.103,4]]){
      piece(side*x,.04,-.09,.099,r,r,.9,m,1,15);
    }
    for(let i=0;i<3;i++) piece(side*(.71+i*.10),-.79,.782-i*.043,.029,.076,.113,.58,1,1,7,-side*.23);
    // Twin radio stalks and ceramic receivers.
    piece(side*1.22,.86,-.32,.044,.66,.044,.75,2,1,10,-side*.19);
    piece(side*1.34,1.47,-.32,.108,.125,.108,1,1,1,10);
    piece(side*1.34,1.52,-.32,.095,.1,.095,1,4,1,10);
    piece(side*1.36,-2.3,-.23,.62,.55,.83,.76,0,0,16,-side*.32);
    piece(side*1.47,-2.21,-.22,.57,.15,.84,.66,3,0,14,-side*.32);
  }
  piece(0,-.84,.895,.206,.036,.105,.58,1);
  piece(0,-.84,.995,.105,.014,.014,.6,4);
  piece(0,-1.28,0,.53,.67,.52,.74,1,0);
  for(let i=0;i<4;i++) piece(0,-1.16-i*.117,0,.56,.047,.57,.76,i===2?3:2,0,14);
  piece(0,-2.49,0,1.45,.83,.96,.76,0,0,24);
  piece(0,-1.81,0,.96,.22,.8,.71,1,0);
  piece(0,-1.74,0,.91,.114,.77,.79,3,0);
  piece(0,-1.66,0,.85,.105,.68,.79,2,0);
  if(verts.length/8>65535) throw Error('Mesh index limit');
  function buffer(type,data){
    const b=gl.createBuffer();gl.bindBuffer(type,b);gl.bufferData(type,data,gl.STATIC_DRAW);return b;
  }
  const mesh=buffer(gl.ARRAY_BUFFER,new Float32Array(verts));
  buffer(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices));
  const quad=buffer(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]));
  const texture=gl.createTexture(),target=gl.createFramebuffer(),depth=gl.createRenderbuffer();
  const uniform=(p,name)=>gl.getUniformLocation(p,name);
  function attr(p,name,n,stride,offset){
    const i=gl.getAttribLocation(p,name);gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i,n,gl.FLOAT,false,stride,offset);
  }
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let yaw=-.38,pitch=.09,tx=yaw,ty=pitch,raf=0,last=0,visible=true;
  let mood=0,taps=0,expire,blink=1,scanning=false,ice=false;
  function draw(){
    const w=view.width,tint=ice?[.12,.85,1]:[1,.40,.075];
    gl.bindFramebuffer(gl.FRAMEBUFFER,scanning?target:null);
    gl.viewport(0,0,w,w);
    gl.enable(gl.DEPTH_TEST);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.useProgram(model);gl.bindBuffer(gl.ARRAY_BUFFER,mesh);
    attr(model,'pos',3,32,0);attr(model,'normal',3,32,12);attr(model,'part',2,32,24);
    gl.uniform3f(uniform(model,'turn'),yaw,pitch,-yaw*.13+(mood===1?.12:0));
    gl.uniform4f(uniform(model,'face'),yaw*.17,-pitch*.16,blink,mood);
    gl.uniform3fv(uniform(model,'tint'),tint);
    gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);
    if(scanning){
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.disable(gl.DEPTH_TEST);
      gl.useProgram(outline);gl.bindBuffer(gl.ARRAY_BUFFER,quad);attr(outline,'point',2,0,0);
      gl.uniform1f(uniform(outline,'pixel'),1/w);
      gl.uniform3fv(uniform(outline,'tint'),tint);
      gl.drawArrays(gl.TRIANGLES,0,3);
    }
  }
  function wake(){
    if(!raf && visible && !document.hidden) raf=requestAnimationFrame(tick);
  }
  function tick(now){
    raf=0;
    if(!visible||document.hidden) return;
    const f=motion.matches?1:1-Math.exp(-Math.min(34,now-last)/85);
    last=now;
    yaw+=(tx-yaw)*f;pitch+=(ty-pitch)*f;
    draw();
    if(Math.abs(tx-yaw)+Math.abs(ty-pitch)>.001) wake();
  }
  function resize(){
    const w=Math.min(1000,Math.max(320,Math.round(stage.clientWidth*Math.max(1.35,Math.min(2,devicePixelRatio)))));
    view.width=view.height=w;
    gl.bindTexture(gl.TEXTURE_2D,texture);
    for(const param of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D,param,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,w,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    gl.bindFramebuffer(gl.FRAMEBUFFER,target);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,texture,0);
    gl.bindRenderbuffer(gl.RENDERBUFFER,depth);
    gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,w,w);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);
    draw();
  }
  resize();
  view.id='vr';
  view.tabIndex=0;
  view.setAttribute('role','button');
  view.setAttribute('aria-label','VR robot. Move the pointer or use arrow keys to look around. Press Enter to say hello.');
  stage.append(view);
  vision.classList.add('mounted');
  scan.setAttribute('aria-controls','vr');
  scan.parentElement.hidden=false;
  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible) wake();}).observe(stage);
  document.addEventListener('visibilitychange',wake);
  const reset=()=>{tx=-.38;ty=.09;wake();};
  document.addEventListener('pointermove',e=>{
    if(!visible || motion.matches || (e.pointerType==='touch' && e.target!==view)) return;
    const rect=view.getBoundingClientRect();
    tx=.81*Math.tanh((e.clientX-rect.left-rect.width*.5)/(rect.width*.48));
    ty=.44*Math.tanh((e.clientY-rect.top-rect.height*.4)/(rect.height*.38));
    wake();
  },{passive:true});
  document.documentElement.addEventListener('pointerleave',reset);
  motion.addEventListener('change',reset);
  function react(id){
    clearTimeout(expire);
    mood=id;wake();
    expire=setTimeout(()=>{mood=0;taps=0;wake();},id===2?3800:2000);
  }
  const orbit=document.createElement("div");
  orbit.className="satellites";
  orbit.setAttribute("aria-hidden","true");
  orbit.innerHTML="<i></i><i></i><i></i>";
  vision.prepend(orbit);
  const feedback=document.createElement("span");
  feedback.className="sr-only";
  feedback.setAttribute("role","status");
  vision.append(feedback);
  function toggleOrbit(){
    ice=!ice;
    vision.classList.toggle("ice",ice);
    feedback.textContent=ice?"Orbit mode unlocked. Blue visor and three satellites.":"Amber visor restored.";
    react(3);
  }
  let hold,held=false;
  view.addEventListener('pointerdown',e=>{
    if(!e.isPrimary || e.button!==0) return;
    held=false;
    clearTimeout(hold);
    hold=setTimeout(()=>{held=true;toggleOrbit();},850);
  });
  for(const type of ["pointerup","pointerleave","pointercancel"]) view.addEventListener(type,()=>clearTimeout(hold));
  function greet(){
    if(held){held=false;return;}
    taps++;
    react(taps>=3?2:1);
    feedback.textContent=taps>=3?"Heart eyes unlocked!":"The robot smiles.";
    if(taps>=3 && !motion.matches){
      for(let i=0;i<10;i++){
        const star=document.createElement("span");
        star.className="spark";
        star.textContent=i%2?"✦":"♥";
        star.setAttribute("aria-hidden","true");
        vision.append(star);
        const a=i*Math.PI/5;
        star.animate([{opacity:0,transform:"scale(.2)"},{opacity:1,offset:.22},
          {opacity:0,transform:"translate("+Math.cos(a)*stage.clientWidth*.49+"px,"+Math.sin(a)*stage.clientWidth*.39+"px) scale(1.3)"}],
          {duration:880,easing:"ease-out"}).onfinish=()=>star.remove();
      }
    }
  }
  view.addEventListener('click',greet);
  view.addEventListener('keydown',e=>{
    if(e.key==='Enter'||e.key===' '){e.preventDefault();greet();}
    else if(e.key.startsWith('Arrow')){
      e.preventDefault();
      tx=Math.max(-.8,Math.min(.8,tx+(e.key==='ArrowRight'?.16:e.key==='ArrowLeft'?-.16:0)));
      ty=Math.max(-.44,Math.min(.44,ty+(e.key==='ArrowDown'?.12:e.key==='ArrowUp'?-.12:0)));
      wake();
    }else if(e.key==='Home') reset();
  });
  let sequence='';
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||e.repeat||e.target.matches('input,textarea,[contenteditable]')) return;
    sequence=(sequence+e.key.toLowerCase()).slice(-5);
    if(sequence==='orbit')toggleOrbit();
    if(e.key==='Escape'){ice=false;vision.classList.remove('ice');react(0);reset();}
  });

  scan.addEventListener('click',()=>{
    scanning=!scanning;scan.setAttribute('aria-pressed',scanning);
    vision.classList.toggle('scanned',scanning);
    wake();
  });
  setInterval(()=>{
    if(!motion.matches && visible && !document.hidden && !mood){
      blink=0;wake();setTimeout(()=>{blink=1;wake();},125);
    }
  },4900);
  view.addEventListener('webglcontextlost',()=>{
    visible=false;view.hidden=true;vision.classList.remove('mounted','scanned');
    scan.parentElement.hidden=true;
  });
  return true;
}
let vrReady=false;
try { vrReady=mountVR(); } catch(error){console.warn("Using the static vision study.", error);}

if (!vrReady && context) {
  const ready = () => { scan.parentElement.hidden=false; };
  if (robot.complete && robot.naturalWidth) ready();
  else robot.addEventListener("load",ready,{once:true});
  scan.addEventListener("click", () => {
    if (!built) detectEdges();
    const active = vision.classList.toggle("scanned");
    scan.setAttribute("aria-pressed",active);
    document.querySelector("#scan-help").textContent=active
      ? "Showing orange edges where image brightness changes. Toggle to restore the original."
      : "Toggle a Sobel filter to highlight changes in brightness across the illustration.";
  });
}
