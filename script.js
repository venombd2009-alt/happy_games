const $=s=>document.querySelector(s);
const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const pad=b=>{const p=el('div','pad');[['↑','ArrowUp'],['←','ArrowLeft'],['↓','ArrowDown'],['→','ArrowRight']].forEach(([t,k])=>{const q=el('button','btn',t);q.onclick=()=>document.dispatchEvent(new KeyboardEvent('keydown',{key:k}));p.append(q)});b.append(p)};
const canvas=(b,w,h)=>{const c=el('canvas');c.width=w;c.height=h;b.append(c);return c};

/* 1. Tic Tac Toe */
function ttt(b){
  let s=Array(9).fill(''),over=false;
  const L=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  const msg=el('p','msg','Your turn (X)'),g=el('div','grid3');
  const win=p=>L.some(l=>l.every(i=>s[i]==p));
  const cells=s.map((_,i)=>{const c=el('button','cell');c.onclick=()=>play(i);g.append(c);return c});
  const draw=()=>cells.forEach((c,i)=>c.textContent=s[i]);
  function end(){
    if(win('X'))msg.textContent='You win! 🎉';else if(win('O'))msg.textContent='Computer wins!';
    else if(!s.includes(''))msg.textContent='Draw!';else return false;
    return over=true}
  const f=p=>{for(const l of L){const v=l.map(k=>s[k]);if(v.filter(x=>x==p).length==2&&v.includes(''))return l[v.indexOf('')]}return -1};
  function play(i){
    if(over||s[i])return;s[i]='X';draw();if(end())return;
    let m=f('O');if(m<0)m=f('X');if(m<0&&!s[4])m=4;
    if(m<0){const e=s.map((v,i)=>v?-1:i).filter(i=>i>=0);m=e[Math.random()*e.length|0]}
    s[m]='O';draw();end()}
  const r=el('button','btn','Restart');
  r.onclick=()=>{s.fill('');over=false;msg.textContent='Your turn (X)';draw()};
  b.append(msg,g,r);return()=>{};
}

/* 2. Snake */
function snake(b){
  const sc=el('p','msg'),c=canvas(b,400,400),x=c.getContext('2d'),N=20;
  b.prepend(sc);let sn,d,nd,f,score,dead;
  const food=()=>{do f={x:Math.random()*N|0,y:Math.random()*N|0};while(sn.some(p=>p.x==f.x&&p.y==f.y))};
  const init=()=>{sn=[{x:10,y:10},{x:9,y:10},{x:8,y:10}];d=nd={x:1,y:0};score=0;dead=false;food()};
  function draw(){
    x.fillStyle='#0f172a';x.fillRect(0,0,400,400);x.fillStyle='#ef4444';x.fillRect(f.x*20,f.y*20,18,18);
    x.fillStyle='#22c55e';sn.forEach(p=>x.fillRect(p.x*20,p.y*20,18,18));
    sc.textContent=dead?`Game over! Score ${score}. Press Space to restart`:`Score: ${score}`}
  function tick(){
    if(dead)return;d=nd;const h={x:sn[0].x+d.x,y:sn[0].y+d.y};
    if(h.x<0||h.y<0||h.x>=N||h.y>=N||sn.some(p=>p.x==h.x&&p.y==h.y))dead=true;
    else{sn.unshift(h);if(h.x==f.x&&h.y==f.y){score++;food()}else sn.pop()}
    draw()}
  const k=e=>{
    const m={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
    if(m){e.preventDefault&&e.preventDefault();if(m[0]!=-d.x||m[1]!=-d.y)nd={x:m[0],y:m[1]}}
    if(e.key==' '&&dead){e.preventDefault();init()}};
  document.addEventListener('keydown',k);init();draw();pad(b);
  const t=setInterval(tick,110);
  return()=>{clearInterval(t);document.removeEventListener('keydown',k)};
}

/* 3. Memory Match */
function memory(b){
  const E=['🐶','🐱','🦊','🐼','🐸','🦁','🐵','🐙'];let first=null,lock=false,moves=0,found=0;
  const msg=el('p','msg','Moves: 0'),g=el('div','grid4');
  [...E,...E].sort(()=>Math.random()-.5).forEach(e=>{
    const c=el('button','cell','?');
    c.onclick=()=>{
      if(lock||c.classList.contains('open'))return;
      c.textContent=e;c.classList.add('open');
      if(!first){first=c;return}
      moves++;
      if(first.textContent==e){found++;first=null;msg.textContent=found==8?`You won in ${moves} moves! 🎉`:'Moves: '+moves}
      else{lock=true;const a=first;first=null;msg.textContent='Moves: '+moves;
        setTimeout(()=>{a.textContent=c.textContent='?';a.classList.remove('open');c.classList.remove('open');lock=false},700)}};
    g.append(c)});
  b.append(msg,g);return()=>{};
}

/* 4. 2048 */
function g2048(b){
  let a,score;const msg=el('p','msg'),g=el('div','grid4 g2048');
  const add=()=>{const e=[];a.forEach((v,i)=>v||e.push(i));if(e.length)a[e[Math.random()*e.length|0]]=Math.random()<.9?2:4};
  function draw(){g.innerHTML='';a.forEach(v=>g.append(el('div','tile t'+Math.min(v,2048),v||'')));msg.textContent='Score: '+score}
  const init=()=>{a=Array(16).fill(0);score=0;add();add();draw()};
  function slide(r){const n=r.filter(v=>v),o=[];
    for(let i=0;i<n.length;i++){if(n[i]==n[i+1]){n[i]*=2;score+=n[i];n.splice(i+1,1)}o.push(n[i])}
    while(o.length<4)o.push(0);return o}
  function move(dir){
    const old=a.join();
    for(let i=0;i<4;i++){
      const idx=[0,1,2,3].map(j=>dir<2?i*4+j:j*4+i);if(dir%2)idx.reverse();
      const r=slide(idx.map(k=>a[k]));idx.forEach((k,j)=>a[k]=r[j])}
    if(a.join()!=old)add();draw();
    if(!a.includes(0)&&!a.some((v,i)=>(i%4<3&&v==a[i+1])||(i<12&&v==a[i+4])))msg.textContent+=' – Game over!'}
  const k=e=>{const m={ArrowLeft:0,ArrowRight:1,ArrowUp:2,ArrowDown:3}[e.key];if(m!=null){e.preventDefault&&e.preventDefault();move(m)}};
  document.addEventListener('keydown',k);
  const r=el('button','btn','Restart');r.onclick=init;
  b.append(msg,g);pad(b);b.append(r);init();
  return()=>document.removeEventListener('keydown',k);
}

/* 5. Flappy */
function flappy(b){
  const c=canvas(b,320,480),x=c.getContext('2d');let y,v,p,s,dead,f,raf;
  const init=()=>{y=200;v=0;p=[];s=0;dead=false;f=0};init();
  const flap=()=>{if(dead)init();else v=-6.5};
  const k=e=>{if(e.key==' '||e.key=='ArrowUp'){e.preventDefault();flap()}};
  document.addEventListener('keydown',k);c.addEventListener('pointerdown',flap);
  function loop(){
    if(!dead){
      v+=.4;y+=v;f++;if(f%90==1)p.push({x:320,h:60+Math.random()*250});
      p.forEach(o=>o.x-=2.5);if(p.length&&p[0].x<-50)p.shift();
      p.forEach(o=>{
        if(!o.d&&o.x+50<60){o.d=1;s++}
        if(72>o.x&&48<o.x+50&&(y-12<o.h||y+12>o.h+130))dead=true});
      if(y>480||y<0)dead=true}
    x.fillStyle='#38bdf8';x.fillRect(0,0,320,480);x.fillStyle='#16a34a';
    p.forEach(o=>{x.fillRect(o.x,0,50,o.h);x.fillRect(o.x,o.h+130,50,480)});
    x.fillStyle='#facc15';x.beginPath();x.arc(60,y,12,0,7);x.fill();
    x.fillStyle='#fff';x.font='bold 24px sans-serif';x.fillText(dead?`Game over: ${s}. Tap to retry`:s,20,40);
    raf=requestAnimationFrame(loop)}
  loop();
  return()=>{cancelAnimationFrame(raf);document.removeEventListener('keydown',k)};
}

/* 6. Whack-a-Mole */
function mole(b){
  let s=0,t=30,up=-1,iv,tm;const msg=el('p','msg'),g=el('div','grid3');
  const cells=[...Array(9)].map((_,i)=>{const c=el('button','cell');c.onclick=()=>{if(i==up&&t>0){s++;up=-1;show()}};g.append(c);return c});
  const show=()=>{cells.forEach((c,i)=>c.textContent=i==up?'🐹':'🕳️');msg.textContent=`Score: ${s} | Time: ${t}s`};
  const start=()=>{
    clearInterval(iv);clearInterval(tm);s=0;t=30;
    iv=setInterval(()=>{up=Math.random()*9|0;show()},750);
    tm=setInterval(()=>{if(--t<=0){clearInterval(iv);clearInterval(tm);up=-1;show();msg.textContent='Time up! Score: '+s}else show()},1000);
    show()};
  const r=el('button','btn','Start / Restart');r.onclick=start;
  b.append(msg,g,r);show();msg.textContent='Press Start';
  return()=>{clearInterval(iv);clearInterval(tm)};
}

/* 7. Minesweeper */
function mines(b){
  const N=8,M=10;let cells,over,flag=false,first;
  const msg=el('p','msg'),g=el('div','grid8');
  const nb=i=>{const r=i/N|0,c=i%N,o=[];
    for(let dr=-1;dr<2;dr++)for(let dc=-1;dc<2;dc++){const R=r+dr,C=c+dc;if((dr||dc)&&R>=0&&C>=0&&R<N&&C<N)o.push(R*N+C)}return o};
  function init(){
    over=false;first=true;g.innerHTML='';
    cells=[...Array(N*N)].map((_,i)=>{const q={m:0,o:0,f:0},e=el('button','mc');
      e.onclick=()=>click(i);e.oncontextmenu=ev=>{ev.preventDefault();fl(i)};q.e=e;g.append(e);return q});
    msg.textContent='Find all the mines 💣'}
  function fl(i){if(over||cells[i].o)return;cells[i].f^=1;cells[i].e.textContent=cells[i].f?'🚩':''}
  function open(i){
    const q=cells[i];if(q.o||q.f)return;q.o=1;q.e.classList.add('op');
    const n=nb(i).filter(j=>cells[j].m).length;q.e.textContent=q.m?'💣':n||'';
    if(!q.m&&!n)nb(i).forEach(open)}
  function click(i){
    if(over)return;if(flag)return fl(i);if(cells[i].f)return;
    if(first){first=false;let p=0;while(p<M){const k=Math.random()*N*N|0;if(k!=i&&!cells[k].m&&!nb(i).includes(k)){cells[k].m=1;p++}}}
    if(cells[i].m){over=true;cells.forEach((q,j)=>{if(q.m){q.f=0;open(j)}});msg.textContent='Boom! Game over 💥';return}
    open(i);if(cells.every(q=>q.m||q.o)){over=true;msg.textContent='You cleared the field! 🎉'}}
  const fb=el('button','btn','Flag mode: off');fb.onclick=()=>{flag=!flag;fb.textContent='Flag mode: '+(flag?'on':'off')};
  const r=el('button','btn','New game');r.onclick=init;
  const row=el('div');row.style.cssText='display:flex;gap:8px';row.append(fb,r);
  b.append(msg,g,row);init();return()=>{};
}

/* 8. Pong */
function pong(b){
  const c=canvas(b,480,320),x=c.getContext('2d');
  let py=130,ay=130,bx,by,vx,vy,ps=0,as=0,raf;
  const serve=d=>{bx=240;by=160;vx=4*d;vy=Math.random()*4-2};serve(1);
  const pm=e=>{const r=c.getBoundingClientRect();py=Math.max(0,Math.min(260,(e.clientY-r.top)*320/r.height-30))};
  c.addEventListener('pointermove',pm);c.addEventListener('pointerdown',pm);
  const k=e=>{if(e.key=='ArrowUp'){py=Math.max(0,py-25);e.preventDefault()}if(e.key=='ArrowDown'){py=Math.min(260,py+25);e.preventDefault()}};
  document.addEventListener('keydown',k);
  const cap=v=>Math.max(-9,Math.min(9,v));
  function loop(){
    bx+=vx;by+=vy;if(by<5||by>315)vy=-vy;
    ay+=Math.max(-3.2,Math.min(3.2,by-30-ay));
    if(vx<0&&bx<20&&bx>5&&by>py&&by<py+60){vx=cap(-vx*1.05);vy+=(by-py-30)/8}
    if(vx>0&&bx>460&&bx<475&&by>ay&&by<ay+60){vx=cap(-vx*1.05);vy+=(by-ay-30)/8}
    if(bx<0){as++;serve(1)}if(bx>480){ps++;serve(-1)}
    x.fillStyle='#0f172a';x.fillRect(0,0,480,320);x.fillStyle='#fff';
    x.fillRect(5,py,8,60);x.fillRect(467,ay,8,60);x.beginPath();x.arc(bx,by,6,0,7);x.fill();
    x.font='bold 22px sans-serif';x.fillText(ps+' : '+as,215,28);
    raf=requestAnimationFrame(loop)}
  loop();
  return()=>{cancelAnimationFrame(raf);document.removeEventListener('keydown',k)};
}

/* 9. Connect Four */
function c4(b){
  const R=6,C=7;let s=Array(R*C).fill(0),over=false;
  const msg=el('p','msg','Your turn (red)'),g=el('div','c4');
  const win=p=>{
    for(let r=0;r<R;r++)for(let c=0;c<C;c++)for(const[dr,dc]of[[0,1],[1,0],[1,1],[1,-1]]){
      let n=0;for(;n<4;n++){const rr=r+dr*n,cc=c+dc*n;if(rr<0||rr>=R||cc<0||cc>=C||s[rr*C+cc]!=p)break}
      if(n==4)return true}
    return false};
  const drop=(c,p)=>{for(let r=R-1;r>=0;r--)if(!s[r*C+c]){s[r*C+c]=p;return r}return -1};
  const undo=c=>{for(let r=0;r<R;r++)if(s[r*C+c]){s[r*C+c]=0;return}};
  const draw=()=>{g.innerHTML='';s.forEach((v,i)=>{const d=el('button','hole '+(v==1?'r':v==2?'y':''));d.onclick=()=>play(i%C);g.append(d)})};
  function play(col){
    if(over||drop(col,1)<0)return;draw();
    if(win(1)){over=true;msg.textContent='You win! 🎉';return}
    const ok=[...Array(C).keys()].filter(c=>!s[c]);
    if(!ok.length){over=true;msg.textContent='Draw!';return}
    let m=-1;
    for(const p of[2,1]){if(m>=0)break;for(const c of ok){drop(c,p);const w=win(p);undo(c);if(w){m=c;break}}}
    if(m<0){const pr=[3,2,4,1,5,0,6].filter(c=>ok.includes(c));m=Math.random()<.7?pr[0]:ok[Math.random()*ok.length|0]}
    drop(m,2);draw();
    if(win(2)){over=true;msg.textContent='Computer wins!'}else if(s.every(v=>v)){over=true;msg.textContent='Draw!'}}
  const r=el('button','btn','Restart');
  r.onclick=()=>{s.fill(0);over=false;msg.textContent='Your turn (red)';draw()};
  b.append(msg,g,r);draw();return()=>{};
}

/* 10. Simon Says */
function simon(b){
  const col=['#ef4444','#22c55e','#3b82f6','#eab308'];let seq=[],step=0,lock=true,tm=[];
  const msg=el('p','msg','Press Start'),g=el('div','grid2');
  const pads=col.map((c,i)=>{const p=el('button','sp');p.style.background=c;p.onclick=()=>press(i);g.append(p);return p});
  const flash=i=>{pads[i].classList.add('lit');tm.push(setTimeout(()=>pads[i].classList.remove('lit'),300))};
  function round(){
    lock=true;step=0;seq.push(Math.random()*4|0);msg.textContent='Level '+seq.length+': watch...';
    seq.forEach((v,i)=>tm.push(setTimeout(()=>flash(v),600+i*600)));
    tm.push(setTimeout(()=>{lock=false;msg.textContent='Your turn!'},600+seq.length*600))}
  function press(i){
    if(lock)return;flash(i);
    if(i!=seq[step]){msg.textContent='Wrong! You reached level '+seq.length;lock=true;seq=[];return}
    if(++step==seq.length){lock=true;tm.push(setTimeout(round,700))}}
  const r=el('button','btn','Start / Restart');r.onclick=()=>{tm.forEach(clearTimeout);seq=[];round()};
  b.append(msg,g,r);return()=>tm.forEach(clearTimeout);
}

/* Site shell */
const GAMES=[
  {n:'Tic Tac Toe',i:'❌',d:'Beat the computer',f:ttt,c:'#6366f1'},
  {n:'Snake',i:'🐍',d:'Eat, grow, survive',f:snake,c:'#16a34a'},
  {n:'Memory Match',i:'🧠',d:'Find all the pairs',f:memory,c:'#db2777'},
  {n:'2048',i:'🔢',d:'Merge tiles to 2048',f:g2048,c:'#ea580c'},
  {n:'Flappy Bird',i:'🐤',d:'Tap to fly through pipes',f:flappy,c:'#0284c7'},
  {n:'Whack-a-Mole',i:'🔨',d:'30 seconds, hit them all',f:mole,c:'#92400e'},
  {n:'Minesweeper',i:'💣',d:'Clear the field safely',f:mines,c:'#475569'},
  {n:'Pong',i:'🏓',d:'Classic paddle duel',f:pong,c:'#0f766e'},
  {n:'Connect Four',i:'🔴',d:'Line up four to win',f:c4,c:'#2563eb'},
  {n:'Simon Says',i:'🎵',d:'Repeat the pattern',f:simon,c:'#7e22ce'}
];
let stopFn=null;
const grid=$('#games');
GAMES.forEach(g=>{
  const c=el('button','card-g',`<div class="thumb" style="background:${g.c}">${g.i}</div><h3>${g.n}</h3><p>${g.d}</p>`);
  c.onclick=()=>openGame(g);grid.append(c)});
function openGame(g){
  closeGame();$('#title').textContent=g.n;stopFn=g.f($('#stage'));
  $('#modal').classList.add('show');document.body.style.overflow='hidden'}
function closeGame(){
  if(stopFn)stopFn();stopFn=null;$('#stage').innerHTML='';
  $('#modal').classList.remove('show');document.body.style.overflow=''}
$('#close').onclick=closeGame;
$('#modal').addEventListener('click',e=>{if(e.target.id=='modal')closeGame()});
document.addEventListener('keydown',e=>{if(e.key=='Escape')closeGame()});
$('#q').oninput=e=>{const v=e.target.value.toLowerCase();[...grid.children].forEach((c,i)=>c.hidden=!GAMES[i].n.toLowerCase().includes(v))};
