// Loaded before the game scripts. Only authored labels enter the dictionary.
function createWords(pack) {
 const {locale, direction, messages}=pack
 const t=key=>Object.hasOwn(messages,key)&&messages[key]||key
 const format=(key,...values)=>t(key).replace(/\{([0-9])\}/g,(mark,i)=>i<values.length?String(values[i]):mark)
 const escape=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
 const html=(key,...values)=>escape(format(key,...values))
 // Only called during bootstrap, before profiles, lobby data and user input are populated.
 function bootstrap(doc) {
  doc.documentElement.lang=locale
  doc.documentElement.dir=direction
  if(!Object.keys(messages).length)return
  const localize=s=>s.replace(/^(\s*)([\s\S]*?)(\s*)$/,(_,before,key,after)=>before+t(key)+after)
  for(const el of doc.body.querySelectorAll('*')){
   if(el.closest('[translate=no],script,style,svg,code'))continue
   for(const attr of ['aria-label','title','alt','placeholder']){
    if(el.hasAttribute(attr))el.setAttribute(attr,localize(el.getAttribute(attr)))
   }
   for(const node of el.childNodes)if(node.nodeType===3 && node.data.trim())node.data=localize(node.data)
  }
 }
 return Object.freeze({locale,direction,t,format,html,bootstrap,active:Object.keys(messages).length>0})
}
if(typeof module!=='undefined')module.exports=createWords

const Words=createWords({"locale": "en", "direction": "ltr", "messages": {}})
Words.bootstrap(document)
