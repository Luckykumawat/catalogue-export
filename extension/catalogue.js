(()=>{
if(document.querySelector('#swExcelPanel'))return
const box=document.createElement('div');box.id='swExcelPanel'
document.body.append(box)
const root=box.attachShadow({mode:'closed'})
root.innerHTML=`<style>
:host{all:initial;position:fixed;right:14px;top:16px;z-index:2147483647;display:block;color-scheme:light dark;font:13px/1.4 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;font-variant-numeric:tabular-nums;--ink:#141a25;--muted:#596577;--glass:#f5f7fbee;--card:#ffffffed;--line:#78869926;--blue:#0066dc;--tint:#e5efff;--red:#bc3232;color:var(--ink)}
@media(prefers-color-scheme:dark){:host{--ink:#f6f7fa;--muted:#b2bbc9;--glass:#191b21f2;--line:#ffffff1e;--card:#2c2f36;--blue:#72b4ff;--tint:#183656;--red:#ff918a}}
*{box-sizing:border-box}section{width:min(354px,calc(100vw - 28px));max-height:calc(100vh - 32px);overflow:auto;background:var(--glass);backdrop-filter:blur(26px) saturate(145%);border:1px solid var(--line);box-shadow:0 15px 55px #10254630,0 2px 5px #15253514,inset 0 1px #ffffff55;border-radius:24px;padding:16px}
header,.row,.metric{display:flex;align-items:center;gap:10px}header{padding:0 2px 13px}header b{font-size:16px;letter-spacing:-.4px}small{display:block;font-size:12px;color:var(--muted)}
svg.logo{background:linear-gradient(150deg,#53baff,#1659ed 70%,#4033ce);border-radius:11px;padding:7px;box-shadow:inset 0 1px #ffffff55}
article,aside{background:var(--card);border:1px solid var(--line);border-radius:17px;padding:14px;box-shadow:0 2px 4px #24345a05}
.metric{justify-content:space-between}strong{font-size:29px;letter-spacing:-1px;font-weight:650}em{font-style:normal;background:var(--tint);color:var(--blue);font-weight:600;padding:4px 9px;border-radius:16px}
progress{width:100%;height:7px;border:none;display:block;margin:12px 0 14px;appearance:none}progress::-webkit-progress-bar{background:var(--line);border-radius:9px}progress::-webkit-progress-value{background:linear-gradient(90deg,#0970ed,#47b5fe);border-radius:9px;transition:width .3s}
#now,#prev{font-weight:550;overflow-wrap:anywhere}#now{color:var(--blue)}#prev{color:var(--ink)}.line{border-top:1px solid var(--line);padding-top:10px;margin-top:10px}p{font-size:12px;color:var(--muted);margin:10px 4px;overflow-wrap:anywhere}
button{font:inherit;font-weight:550;color:var(--ink);cursor:pointer;border-radius:11px;border:1px solid var(--line);padding:9px 6px;background:var(--card);flex:1;transition:filter .15s,transform .15s}
button:hover{filter:brightness(.94)}button:active{transform:scale(.98)}button:focus-visible{outline:3px solid var(--blue)}button:disabled{opacity:.45;cursor:default}#primary{background:#0667db;color:white;flex:1.65}#fold{margin-left:auto;flex:none;width:30px;padding:3px;font-size:16px;border-radius:50%}
.row{gap:6px;margin-top:7px}#tools button,#exports button{font-size:12px}aside{margin-top:13px;padding:12px}#exports button{background:var(--tint);color:var(--blue);border:none}footer{display:flex;justify-content:space-between;align-items:center;margin-top:8px}footer button{flex:none;border:none;background:none;padding:4px;color:var(--muted);font-size:12px}#reset{color:var(--red)}section.mini main{display:none}section.mini header{padding-bottom:0}
</style>
<section><header><svg class="logo" width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><path d="m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5"/></svg><div><b>Catalogue Export</b><small id="state">Sourcewiz</small></div><button id="fold" aria-label="Collapse panel">−</button></header>
<main><article><div class="metric"><div><small id="range">Products saved</small><strong id="count">0</strong> <span id="of"></span></div><em id="percent">Ready</em></div>
<progress aria-label="Export progress" max="1" value="0"></progress><small id="current">Next product</small><div id="now"></div><small class="line">Last saved</small><div id="prev"></div></article>
<p role="status"></p><div class="row" id="actions"></div><div class="row" id="tools"></div>
<aside><div class="metric"><b>Export</b><small id="saved"></small></div><div class="row" id="exports"></div></aside><footer></footer></main></section>`
const $=s=>root.querySelector(s),status=$('p'),meter=$('progress')
$('#fold').onclick=()=>{const mini=$('section').classList.toggle('mini');$('#fold').textContent=mini?'+':'−';$('#fold').setAttribute('aria-label',mini?'Expand panel':'Collapse panel')}
const say=t=>{status.textContent=t;paint()}
let job=null,highlight=null,follow=true
const valid=r=>r?.version===2
const pos=p=>p?'Page '+p.page+' · Product '+p.n+(p.id?' · '+(p.code||'DBID '+p.id):''):'—'
function paint(){
 const count=Object.values(rows).filter(valid).length
 meter.max=total||1;meter.value=selected.size
 $('#count').textContent=selected.size.toLocaleString()
 $('#of').textContent=job?' / '+total.toLocaleString():''
 $('#range').textContent=job?'Pages '+job.first+'–'+last+' · Products saved':'Products saved'
 $('#percent').textContent=job?Math.floor(100*selected.size/meter.max)+'%':'Ready'
 $('#state').textContent=running?'Live · '+pos(job?.next):job?.done?'Complete':job?'Paused · '+pos(job.next):'Sourcewiz · Ready'
 $('#current').textContent=running?'Current product':'Next product'
 $('#now').textContent=job?.done?'Complete':pos(job?.next)
 $('#prev').textContent=pos(job?.saved)
 $('#saved').textContent=count.toLocaleString()+' unique saved'
 $('#primary').textContent=running?'Exporting…':job?.done?'Complete':job?'Resume':'Start export'
 $('#primary').disabled=running||!!job?.done
 $('#pause').disabled=!running
 for(const b of root.querySelectorAll('#tools button:not(#grid),#reset'))b.disabled=running
}
const gallery=document.createElement('iframe')
gallery.title='Live product highlight'
gallery.style.cssText='position:fixed;inset:0;width:calc(100vw - 388px);height:100vh;background:white;z-index:2147483645;border:0;pointer-events:none'
function mark(id){
 const d=gallery.contentDocument
 if(!d)return
 if(highlight)highlight.style.outline=''
 let a=cards(d).find(x=>x.href.match(/view\/(\d+)/)?.[1]===id)
 if(!a)return
 let el=a
 for(let j=0;j<4&&el.parentElement&&cards(el.parentElement).length===1;j++){
   el=el.parentElement
   if(el.offsetWidth>85&&el.offsetHeight>85&&el.innerText.trim())break
 }
 el.style.outline='5px solid #00b77b';el.style.outlineOffset='-5px'
 el.scrollIntoView({block:'center',inline:'center'})
 highlight=el
 return el.innerText.match(/ID\s*:\s*(.*?)(?:Added on|Updated on|\n|$)/i)?.[1]?.trim()
}
let running=false,stop=false,rows={},links=new Map(),total=0
// Keep the previous run intact by isolating its keys from fresh runs.
const local=chrome.storage.local, prefix='export_'
const storage={
 async get(){return Object.fromEntries(Object.entries(await local.get(null)).filter(([k])=>k.startsWith(prefix)).map(([k,v])=>[k.slice(prefix.length),v]))},
 async set(data){return local.set(Object.fromEntries(Object.entries(data).map(([k,v])=>[prefix+k,v])))},
 async clear(){return local.remove(Object.keys(await local.get(null)).filter(k=>k.startsWith(prefix)))}
}
const delay=n=>new Promise(r=>setTimeout(r,n))
function button(label,fn){
 const [group,id,caption]={
 'Start / Resume':['#actions','primary','Start export'],'Pause':['#actions','pause','Pause'],
 'Show / hide grid':['#tools','grid','Hide grid'],'Choose page':['#tools','choose','Choose page'],'Check gaps':['#tools','gaps','Check gaps'],
 'Excel':['#exports','rangeExcel','Range .xlsx'],'All saved Excel':['#exports','allExcel','All saved .xlsx'],
 'Review JSON':['footer','review','Review JSON'],'Reset':['footer','reset','Reset']
 }[label]
 const b=document.createElement('button');b.textContent=caption;b.id=id;b.title=label
 b.onclick=async()=>{try{await fn();if(id==='grid')b.textContent=follow?'Hide grid':'Show grid'}catch(e){say(e.message)}}
 $(group).append(b)
}
function save(blob,name){
 let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
const detail=document.createElement('iframe')
detail.style.cssText='position:fixed;width:1280px;height:900px;left:-1400px;top:0;pointer-events:none'
async function visit(url,test){
 const frame=url.includes('/master-catalogue')?gallery:detail
 gallery.style.visibility=follow?'visible':'hidden'
 if(new URL(url).origin!==location.origin)throw Error('Unexpected link')
 frame.remove();frame.src=url;document.body.append(frame)
 for(let i=0;i<100;i++){
  if(stop)throw Error('Paused')
  await delay(250)
  let d=frame.contentDocument
  if(d?.body && d.URL!=='about:blank' && new URL(d.URL).pathname===new URL(url).pathname && test(d)){
   if(!url.includes('/master-catalogue')||Number(new URL(url).searchParams.get('page')||1)===Number(new URL(d.URL).searchParams.get('page')||1))return d
  }
 }
 throw Error('Page did not load. Check login or frame access. '+url)
}
const cards=d=>[...d.querySelectorAll('a[href*="/product-details/view/"]')]
let start=1,current=1,last=1,selected=new Set(),scope=false,completed=0
function choose(sample){
 const u=new URL(location.href)
 const openPage=Number(u.searchParams.get('page')||1)
 const m=document.body.innerText.replaceAll(',','').match(/Showing\s*(\d+)\s*[-–]\s*(\d+)\s*of\s*(\d+)/i)
 if(!m||!Number.isInteger(openPage)||openPage<1)throw Error('Wait for the catalogue to load, then retry.')
 const size=openPage===1?Number(m[2]):(Number(m[1])-1)/(openPage-1)
 if(!Number.isInteger(size)||size<1||Math.min(size*openPage,+m[3])!==+m[2])throw Error('Wait for the page number and product count to match.')
 const pages=Math.ceil(+m[3]/size)
 const answer=sample==='auto'?'1':sample?String(openPage):prompt('Start on which page? (1–'+pages+')\nThe range will include this page through the final page.',String(openPage))
 if(answer===null)return
 const first=Number(answer)
 if(!Number.isInteger(first)||first<1||first>pages)throw Error('Enter a page from 1 to '+pages+'. Click Start / Resume again.')
 const link=[...document.links].find(a=>a.pathname===u.pathname&&a.origin===u.origin&&new URL(a.href).searchParams.get('page')===String(first))
 const target=new URL(link?.href||u.href)
 // Manage Products shows selection cards without detail links.
 target.pathname='/master-catalogue'
 if(first!==openPage||target.searchParams.has('page'))target.searchParams.set('page',String(first))
 start=current=first;last=pages;total=+m[3];completed=first-1;selected.clear();scope=true
 return {size,url:target.href}
}
const batch=()=>scope?[...selected].map(id=>rows[id]).filter(Boolean):Object.values(rows)
function download(all=false){
 const data=(all?Object.values(rows):batch()).filter(valid)
 if(!data.length){if(!running)say('No saved rows yet.');return}
 save(excel(data),'Sourcewiz-'+(all||!scope?'All':'p'+(job?.first||start)+'-p'+current)+'-'+data.length+'.xlsx')
}
async function* scan(sample,{size,url}){
 for(let n=start;n<=last&&!stop;n++){
  current=n
  let page=new Map(),expected=0,next
  for(let attempt=1;attempt<=3;attempt++){
   say('Page '+n+' • loading • '+links.size+' unique • attempt '+attempt)
   let d
   try{d=await visit(url,d=>cards(d).length&&d.body.innerText.replaceAll(',','').match(/Showing\s*(\d+)/i)?.[1]==String((n-1)*size+1))}
   catch(e){
    if(stop)throw e
    if(attempt===3)throw Error('Page '+n+' did not show product links. Open All Products, check filters and retry.')
    continue
   }
   let m=d.body.innerText.replaceAll(',','').match(/Showing\s*(\d+)\s*[-–]\s*(\d+)\s*of\s*(\d+)/i)
   if(!m)throw Error('Product count unavailable')
   if(+m[3]!==job.total||+m[2]!==Math.min(n*size,job.total))throw Error("Catalogue changed. Use Check gaps.")
   expected=+m[2]-m[1]+1
   if(n===1)size=expected
   next=[...d.links].find(a=>a.pathname==='/master-catalogue'&&new URL(a.href).searchParams.get('page')===String(n+1))?.href
   let stale=0
   for(let i=0;i<100;i++){
    let list=cards(d),before=page.size
    for(let a of list){let id=a.href.match(/view\/(\d+)/)?.[1];if(id&&!links.has(id))page.set(id,a.href)}
    say('Page '+n+' • '+page.size+' / '+expected+' • '+(links.size+page.size)+' unique')
    if(sample||stop||page.size>=expected)break
    stale=before===page.size?stale+1:0
    if(stale>12)break
    let last=list.at(-1)
    last?.scrollIntoView({block:'start'})
    if(stale===4)list[0]?.scrollIntoView({block:'start'})
    await delay(450)
   }
   if(sample||stop||page.size>=expected)break
  }
  if(stop)return
  if(!sample&&page.size!==expected)throw Error('Incomplete page '+n+' ('+page.size+'/'+expected+'). Resume from '+n)
  for(let [id,u] of page)links.set(id,u)
  if(job.page===n&&job.ids&&job.ids.join(',')!==[...page.keys()].join(','))throw Error('Order changed. Use Check gaps to match saved IDs again.')
  job.page=n;job.ids=[...page.keys()]
  yield page
  if(sample||stop)return
  completed=n
  let target=new URL(next||url);target.searchParams.set('page',String(n+1));url=target.href
 }
}
function extract(d,id){
 let txt=d.body.innerText,lines=txt.split("Base selling price").pop().split(/Updated on|Added on|photos? uploaded/)[0].split(/[\n\t]+/).map(x=>x.trim()).filter(Boolean)
 let r={DBID:id,'Product Tag':'Main',images:[],issues:[]}
 for(let h of headers.slice(3)){
  let k=lines.findIndex(l=>l.replace(/\s*[:：]$/,'').toLowerCase()===h.toLowerCase())
  let v=lines[k+1]
  if(k>=0&&v&&!headers.includes(v)&&v!=='--'&&!/^Updated on/.test(v))r[h]=v
 }
 let price=txt.match(/Base selling price\s+([A-Z]{3}|[$₹€£])?\s*([\d.,]+)\s*(per[- ]\w+)?/i)
 if(price){r['Selling Price_Currency']=price[1]||'';r['Selling Price']=price[2];r['Selling Price_Unit']=price[3]||''}
 const count=txt.match(/(\d+) photos? uploaded/i)?.[1]??txt.match(/1 of (\d+)/)?.[1]
 let imgs=[...d.querySelectorAll('.carousel .slide img, .carousel .thumb img, img[alt="something"]')]
 if(!imgs.length)imgs=[...d.images].filter(x=>x.src.includes('/assets/')&&x.src.includes('sourcerer.tech'))
 const unique=new Map()
 for(let im of imgs){
  let src=im.currentSrc||im.src
  if(!/^https?:/.test(src))continue
  let u=new URL(src),uuid=u.pathname.match(/\/assets\/([\da-f-]{36})/i)?.[1]
  if(uuid&&u.hostname.endsWith('.sourcerer.tech'))for(let p of ['width','height','quality','fit','format','key','transform','transforms'])u.searchParams.delete(p)
  let key=uuid||u.href
  if(!unique.has(key)||im.naturalWidth>unique.get(key).w)unique.set(key,{url:u.href,w:im.naturalWidth})
 }
 r.images=[...unique.values()].map(x=>x.url)
 r['Image URL']=r.images[0]||''
 if(!count||+count!==r.images.length||!r.images.length)r.issues.push('Photos '+r.images.length+' / '+(count??'?'))
 if(!r['Product ID']||!r.Category)r.issues.push('Check product ID/category')
 r.basic=txt.split('Base selling price').pop().split('Updated on')[0]
 return r
}
function restore(data){
 rows={}
 for(const [key,r] of Object.entries(data))if(/^p\d+$/.test(key)&&r?.DBID)rows[r.DBID]=r
 job=data.tracker3||null
 if(!job)total=0
 selected=new Set(job?.selected||[])
 scope=!!job
 if(job){
   current=job.page;last=job.last;start=job.first;total=job.total-(start-1)*job.size
 }
 paint()
}
async function persist(extra={}){
 job.selected=[...selected]
 await storage.set({...extra,tracker3:job})
 paint()
}
const ready=storage.get(null).then(data=>{restore(data);say(job?.done?'Complete • Excel ready':job?'Resume from the next unsaved product.':'Start from page 1 or choose another page.')})
async function run(mode){
 await ready
 if(running)return
 await navigator.locks.request('sourcewiz-tracker-3',{ifAvailable:true},async lock=>{
 if(!lock){say('Another tab is already scanning.');return}
 restore(await storage.get(null))
 if(mode==='resume'&&job?.done){say('Complete. Check gaps for new products.');return}
 let options
 if(mode==='resume'&&job){
   const u=new URL(job.url)
   start=current=job.page
   u.searchParams.set('page',String(start))
   options={size:job.size,url:u.href}
 }else{
   const previous=job?.saved
   options=choose(mode==='choose'?false:'auto')
   if(!options)return
   job={...options,total,first:start,page:start,last,saved:previous,next:{page:start,n:1},done:false}
   total-= (start-1)*options.size
 }
 running=true;stop=false;links.clear()
 try{
  await persist()
  for await(const page of scan(false,options)){
   let n=0
   for(let [id,url] of page){
    n++
    if(valid(rows[id])){selected.add(id);continue}
    let point={page:current,n,id}
    job.next=point
    await persist()
    if(stop)break
    point.code=mark(id)
    paint()
    say('Reading page '+current+' / '+last+' • Product '+n+' / '+page.size+' • DBID '+id)
    let d=await visit(url,d=>/Base selling price|photos? uploaded/i.test(d.body.innerText))
    await delay(950)
    let r=extract(d,id)
    for(let tab of d.querySelectorAll('[role=tab]')){
     let name=tab.innerText.trim()
     if(!['Variants','Packing & Loadability','Costing'].includes(name))continue
     tab.click();await delay(750)
     let panel=[...d.querySelectorAll('[role=tabpanel]')].find(p=>p.getClientRects().length)
     if(panel){
      r[name]=panel.innerText.trim()
      const values=r[name].split(/[\n\t]+/).map(x=>x.trim()).filter(Boolean)
      if(name==='Costing')for(let h of ['Product Cost','Selling Price','Price from Vendor']){
       let i=values.indexOf(h),v=values[i+1]
       if(i>=0&&!r[h]&&v&&/\d/.test(v)){
        let price=v.match(/^([A-Z]{3}|[$₹€£])?\s*([\d.,]+)\s*(per[- ]\w+)?$/i)
        if(price){r[h]=price[2];r[h+'_Currency']=price[1]||'';r[h+'_Unit']=price[3]||''}
       }
      }
     }
    }

    if(!r['Product ID']&&!r.Category&&!r.images.length)throw Error('Empty product. Check login and resume.')
    r.version=2;r.position={page:current,n};r.savedAt=new Date().toISOString()
    const previous=job.saved
    job.saved={...point,code:r['Product ID']||point.code}
    job.next=n<page.size?{page:current,n:n+1,id:job.ids[n]}:current<last?{page:current+1,n:1}:null
    selected.add(id)
    try{await persist({['p'+id]:r})}catch(e){selected.delete(id);job.saved=previous;job.next=point;throw e}
    rows[id]=r;paint()
    if(stop)break
   }
   if(stop)break
   if(current<last){
    job.page=current+1;job.next={page:job.page,n:1};delete job.ids
    await persist()
   }
  }
  if(!stop){
   if(selected.size!==total)throw Error('Count changed. Use Check gaps.')
   job.done=true;job.next=null;await persist()
   download();say('Complete • '+batch().filter(r=>r.issues.length).length+' to review')
  }else say('Paused • Resume continues here')
 }catch(e){say(stop?'Paused • Resume continues here':e.message+' • Resume to retry')}
 finally{detail.remove();gallery.remove();running=false;paint()}
 })
}
button('Start / Resume',()=>run('resume'))
button('Pause',()=>{if(running){stop=true;say('Pausing after the current product…')}})
button('Show / hide grid',()=>{follow=!follow;gallery.style.visibility=follow?'visible':'hidden'})
button('Choose page',()=>run('choose'))
button('Check gaps',()=>run('gaps'))
button('Excel',()=>download());button('All saved Excel',()=>download(true))
button('Review JSON',()=>save(new Blob([JSON.stringify({job,rows:Object.fromEntries(batch().map(r=>[r.DBID,r]))},null,2)]),'Sourcewiz-review.json'))
button('Reset',()=>navigator.locks.request('sourcewiz-tracker-3',{ifAvailable:true},async lock=>{
 if(lock&&!running&&confirm('Clear all saved rows and tracking?')){await storage.clear();restore({});say('Cleared')}
}))
})()
