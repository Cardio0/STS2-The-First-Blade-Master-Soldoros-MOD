const panel=document.querySelector('aside')
const gallery=document.querySelector('#gallery')
const search=panel.querySelector('input')
const upgrade=document.querySelector('#upgrade')
const groups=[
 ['카드 유형','type',TYPE_KOR],
 ['희귀도','rarity',Object.fromEntries(RARITY_ORDER.map(k=>[k,RARITY_KOR[k]||k]))],
 ['비용','cost',{0:'0',1:'1',2:'2',3:'3+','-1':'X'}]
]
for(const [title,key,labels] of groups){
 const field=document.createElement('fieldset')
 field.innerHTML='<legend>'+title+'</legend>'+Object.entries(labels).filter(([v])=>CARDS.some(c=>value(c,key)===v||value(c,key,true)===v)).map(([v,label])=>'<button type="button" aria-pressed="false" data-key="'+key+'" data-value="'+v+'">'+label+'</button>').join('')
 document.querySelector('#filters').append(field)
}
function value(c,k,up=false){
 if(k!=='cost')return c[k]
 return String(Math.min(3,up?(CARD_UPGRADES[c.key]?.cost??c.cost):c.cost))
}
function draw(){
 const up=upgrade.checked
 const q=search.value.replace(/\s/g,'')
 const list=CARDS.filter(c=>{
 const d=up?CARD_UPGRADES[c.key]?.desc:null
 return (c.name+(d??c.desc)).replace(/\[.*?\]|\s/g,'').includes(q)&&groups.every(([,k])=>{
 const on=[...panel.querySelectorAll('[data-key="'+k+'"][aria-pressed=true]')]
 return !on.length||on.some(b=>b.dataset.value===value(c,k,up))
 })
 })
 const order=document.querySelector('select').value
 const index=(c,k)=>Object.keys(groups.find(g=>g[1]===k)[2]).indexOf(value(c,k,up))
 list.sort((a,b)=>(order==='name'?0:order==='cost'?index(a,'cost')-index(b,'cost'):index(a,'rarity')-index(b,'rarity')||index(a,'type')-index(b,'type')||index(a,'cost')-index(b,'cost'))||a.name.localeCompare(b.name,'ko'))
 gallery.innerHTML=list.map(c=>{
 const u=up&&CARD_UPGRADES[c.key]
 return makeCardHTML(u?{...c,name:c.name+'+',desc:u.desc??c.desc,cost:u.cost??c.cost}:c)
 }).join('')||'<p>조건에 맞는 카드가 없습니다.</p>'
 document.querySelector('output').textContent=list.length+' / '+CARDS.length+'장'
 gallery.classList.toggle('enhanced',up)
 window.scrollTo(0,0)
 fitCards()
}
function fitCards(){
 document.querySelectorAll('.card-name,.card-desc-area').forEach(el=>{
 if(!el.clientWidth)return
 el.style.fontSize=''
 let size=parseFloat(getComputedStyle(el).fontSize)
 while(size>8&&(el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1))el.style.fontSize=(size-=.5)+'px'
 })
}
panel.oninput=draw
panel.onclick=e=>{
 const b=e.target.closest('button')
 if(!b)return
 if(b.dataset.key)b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')==='false')
 if(b.id==='reset'){
 panel.querySelectorAll('[aria-pressed]').forEach(x=>x.setAttribute('aria-pressed','false'))
 search.value='';upgrade.checked=false;panel.querySelector('select').selectedIndex=0
 }
 draw()
}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')document.querySelectorAll('.modal-bg.open').forEach(x=>closeModal(x.id))
 if(e.target.matches('.card-frame')&&['Enter',' '].includes(e.key)){e.preventDefault();e.target.click()}
})
window.addEventListener('resize',fitCards)
draw()
document.fonts.ready.then(fitCards)
