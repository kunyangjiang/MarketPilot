/* 回到顶部按钮：与统一样稿（design-exploration/index.html）相同的逻辑。滚动后出现；单击回顶；长按 0.2 秒拖动；双击复位。 */
(()=>{
  const b=document.getElementById('totop'),tip=document.getElementById('totop-tip');
  const KEY='mp-totop-pos',HOLD=200,SHOW_AT=480,M=12;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let pos=null;try{pos=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){}
  const vw=()=>document.documentElement.clientWidth,vh=()=>innerHeight,edge=()=>vw()<=760?16:28;
  /* 位置记成"靠左/靠右 + 纵向比例"：窗口尺寸变了也不会跑出屏幕 */
  function place(){
    if(!pos){b.style.left=b.style.top=b.style.right=b.style.bottom='';return}
    const w=b.offsetWidth,x=pos.side==='l'?edge():vw()-w-edge(),y=Math.min(Math.max(pos.y*vh(),M),vh()-w-M);
    b.style.left=x+'px';b.style.top=y+'px';b.style.right='auto';b.style.bottom='auto';
  }
  function save(){try{pos?localStorage.setItem(KEY,JSON.stringify(pos)):localStorage.removeItem(KEY)}catch(e){}}
  const vis=()=>b.classList.toggle('on',scrollY>SHOW_AT);
  addEventListener('scroll',vis,{passive:true});addEventListener('resize',place);addEventListener('hashchange',()=>setTimeout(vis,40));
  place();vis();

  let timer=0,state='idle',sx=0,sy=0,ox=0,oy=0,pid=null,skip=false;
  function showTip(t){tip.textContent=t;const r=b.getBoundingClientRect(),tw=tip.offsetWidth;
    tip.style.left=Math.min(Math.max(r.left+r.width/2-tw/2,8),vw()-tw-8)+'px';tip.style.top=Math.max(r.top-44,8)+'px';tip.classList.add('on')}
  const hideTip=()=>tip.classList.remove('on');
  function reset(){clearTimeout(timer);b.classList.remove('press','lift');state='idle';pid=null}

  b.addEventListener('pointerdown',e=>{
    if(e.button!==0||!b.classList.contains('on'))return;
    pid=e.pointerId;sx=e.clientX;sy=e.clientY;state='press';skip=false;b.classList.add('press');
    try{b.setPointerCapture(pid)}catch(_){}
    timer=setTimeout(()=>{ /* 按满 0.2 秒：进入拖动 */
      if(state!=='press')return;state='lift';b.classList.remove('press');b.classList.add('lift');
      const r=b.getBoundingClientRect();ox=sx-r.left;oy=sy-r.top;
      if(navigator.vibrate)try{navigator.vibrate(12)}catch(_){}
      showTip('拖到任意位置，松手放下');
    },HOLD);
  });
  b.addEventListener('pointermove',e=>{
    if(e.pointerId!==pid)return;
    if(state==='press'){if(Math.hypot(e.clientX-sx,e.clientY-sy)>8)reset();return} /* 还没按满就滑动：当作误触 */
    if(state!=='lift'&&state!=='drag')return;
    e.preventDefault();if(state==='lift'){state='drag';hideTip()}
    const w=b.offsetWidth;
    b.style.left=Math.min(Math.max(e.clientX-ox,M),vw()-w-M)+'px';b.style.top=Math.min(Math.max(e.clientY-oy,M),vh()-w-M)+'px';
    b.style.right='auto';b.style.bottom='auto';
  });
  function end(e){
    if(e.pointerId!==pid)return;
    const was=state;
    if(was==='lift'||was==='drag'){
      skip=true;hideTip();
      if(was==='drag'){ /* 松手后贴到最近的左/右边 */
        const r=b.getBoundingClientRect();pos={side:(r.left+r.width/2)<vw()/2?'l':'r',y:r.top/vh()};save();
        b.classList.add('snap');requestAnimationFrame(place);setTimeout(()=>b.classList.remove('snap'),320);
      }
    }
    reset();
  }
  b.addEventListener('pointerup',end);
  b.addEventListener('pointercancel',e=>{if(e.pointerId===pid){hideTip();reset()}});
  b.addEventListener('contextmenu',e=>e.preventDefault());
  b.addEventListener('click',()=>{
    if(skip){skip=false;return}
    scrollTo({top:0,behavior:reduce.matches?'auto':'smooth'});
  });
  b.addEventListener('dblclick',()=>{pos=null;save();b.classList.add('snap');place();setTimeout(()=>b.classList.remove('snap'),320)});
})();

/* 返回时回到离开时的位置：首页三个栏目、课程目录、课程页、故事页都用这一段。
 * 每条浏览记录（history.state.mpk）在本标签页的 sessionStorage（mp.pos）里记一份位置：
 * 视口顶端所在的、带 id 的最深一层元素，和它相对视口顶端的偏移；另记纵向像素和展开着的 <details>。
 * 按「返回 / 前进」或刷新回到这条记录时，先恢复展开状态，再按元素定位——上方内容变了（如首页多出「继续阅读」），也回到原来读的那一处。
 * 图片、图表晚到会撑高页面，所以在页面载入后一段时间里反复对准，直到读者自己滚动、点按或按键为止。
 * 存储不可用（隐私模式等）时什么也不做，交还浏览器自己的恢复。 */
(()=>{
  const SK='mp.pos',MAX=80;
  let store;
  try{store=JSON.parse(sessionStorage.getItem(SK)||'{}')||{};sessionStorage.setItem(SK,JSON.stringify(store))}catch(e){return}
  const write=()=>{try{sessionStorage.setItem(SK,JSON.stringify(store))}catch(e){}};
  history.scrollRestoration='manual';
  const newKey=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
  const keyOf=()=>history.state&&history.state.mpk;
  function claim(){ /* 新的浏览记录还没有编号：补上，保留地址和已有的 state */
    let k=keyOf();
    if(!k){k=newKey();history.replaceState(Object.assign({},history.state,{mpk:k}),'')}
    return k;
  }
  let cur=claim(),restoring=null,timer=0;
  const pinned=el=>{for(;el&&el!==document.body;el=el.parentElement)if(/fixed|sticky/.test(getComputedStyle(el).position))return true;return false}; /* 吸顶的页头不能当参照 */
  function anchor(){
    let best=null,bt=-Infinity;
    for(const el of document.querySelectorAll('[id]')){
      const r=el.getBoundingClientRect();
      if(r.height>0&&r.top<=1&&r.bottom>1&&r.top>=bt&&!pinned(el)){best=el;bt=r.top}
    }
    return best?{a:best.id,o:bt}:{};
  }
  function save(){
    if(restoring||!cur)return;
    const rec=Object.assign({y:scrollY,d:[...document.querySelectorAll('details[id][open]')].map(d=>d.id),t:Date.now()},anchor());
    store[cur]=rec;
    const ks=Object.keys(store);
    if(ks.length>MAX)ks.sort((a,b)=>store[a].t-store[b].t).slice(0,ks.length-MAX).forEach(k=>delete store[k]);
    write();
  }
  const soon=()=>{clearTimeout(timer);timer=setTimeout(save,120)};
  function place(rec){
    const el=rec.a&&document.getElementById(rec.a),r=el&&el.getBoundingClientRect();
    const y=r&&r.height>0?scrollY+r.top-rec.o:rec.y;
    scrollTo({top:Math.max(0,y),behavior:'instant'});
  }
  function restore(rec){
    document.querySelectorAll('details[id]').forEach(d=>{const o=rec.d.includes(d.id);if(d.open!==o)d.open=o});
    restoring=rec;place(rec);
    const t0=Date.now(),tick=()=>{ /* 页面还在长高时继续对准，最多 2.5 秒 */
      if(restoring!==rec)return;
      place(rec);
      if(Date.now()-t0<2500)setTimeout(tick,document.readyState==='complete'?250:60);else stop();
    };
    requestAnimationFrame(()=>requestAnimationFrame(tick));
  }
  function stop(){if(restoring){restoring=null;soon()}}
  ['wheel','touchstart','keydown','pointerdown'].forEach(t=>addEventListener(t,stop,{passive:true,capture:true}));
  addEventListener('scroll',soon,{passive:true});
  addEventListener('click',()=>{clearTimeout(timer);save()},true);
  addEventListener('pagehide',()=>{clearTimeout(timer);save()});
  addEventListener('popstate',()=>{clearTimeout(timer);save()}); /* 还没换内容：先把离开的这条记下 */
  function arrive(){ /* 页面载入、从缓存恢复、页内地址变化之后 */
    restoring=null;cur=claim();
    const rec=store[cur];
    if(rec)restore(rec);
  }
  /* 页面载入时只在「返回 / 前进」和刷新时恢复；在地址栏重新打开同一个地址，Chrome 会保留旧的 state，但那是一次新的访问 */
  const nav=(performance.getEntriesByType&&performance.getEntriesByType('navigation')[0]||{}).type;
  if(nav!=='back_forward'&&nav!=='reload'&&keyOf()&&store[keyOf()]){delete store[keyOf()];write()}
  addEventListener('hashchange',arrive);
  addEventListener('pageshow',e=>{if(e.persisted)arrive()});
  arrive();
})();
