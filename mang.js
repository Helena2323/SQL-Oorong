const byId=id=>document.getElementById(id);
const fields=['sihtkoht','valjumisaeg','perroon'];
const cities=['Viljandi','Tartu','Türi','Tallinn','Narva','Jõgeva','Valga','Tapa','Rakvere','Keila'];
const pick=list=>list[Math.floor(Math.random()*list.length)];
function shuffled(list){
 const result=[...list];for(let i=result.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[result[i],result[j]]=[result[j],result[i]];}return result;
}
function clock(minutes){return [Math.floor(minutes/60),minutes%60].map(n=>String(n).padStart(2,'0')).join(':');}
function newShift(previous){
 const destinations=shuffled(cities.filter(c=>c!==previous?.destination)).slice(0,3);
 const [destination,b,c]=destinations;
 const stops=[destination,b,destination,c,destination,b,destination,c];
 const start=17*60+Math.floor(Math.random()*135),gap=6+Math.floor(Math.random()*9);
 const rows=stops.map((city,i)=>[city,clock(start+i*gap+Math.floor(Math.random()*4)),1+Math.floor(Math.random()*4)]);
 const before=Math.random()<.5;
 const cut=before?4:2;
 const boundary=clock(start+cut*gap+4);
 const alternatives=[[0,1],[1,2],[0,2],[0,1,2]].filter(cols=>String(cols)!==String(previous?.projection));
 const projection=pick(alternatives);
 const filterField=previous? (previous.filterField===0?2:0) : pick([0,2]);
 // Choose a repeated, non-universal platform for a meaningful filter.
 rows[1][2]=rows[3][2];rows[5][2]=rows[1][2]%4+1;
 return {rows,projection,filterField,filterValue:rows[1][filterField],destination,before,boundary};
}
function legacyShift(){return {rows:[['Viljandi','20:05',2],['Tartu','20:25',1],['Türi','20:40',3],['Viljandi','21:10',1]],projection:[0,1,2],filterField:0,filterValue:'Viljandi',destination:'Viljandi',boundary:'20:15',before:false};}
function lessonsFor(s){
 const filter=s.filterField===0?'sihtkoht on '+s.filterValue:'perroon on '+s.filterValue;
 const direction=s.before?'viimast enne':'esimest pärast';
 return [
 {title:'Vahetuse algus',task:'Kontrolli kõiki tänaseid väljumisi. Kuva iga rongi kohta järgmised veerud: '+s.projection.map(i=>fields[i]).join(', ')+'.',hints:['Otsi päringuabist tabeli nimi ja ülesandes küsitud veerud.','SELECT-i järel loetle valitud veerud komadega, FROM-i järel tabel.']},
 {title:s.filterField===0?'Reisija sihtkoht':'Õige perroon',task:'Leia kõik väljumised, mille '+filter+'. Näita nende kõiki kolme veergu.',hints:['Vaata tabloolt, millised read vastavad reisija tingimusele.','WHERE piirab ridu. Võrdle sobivat veergu reisija antud väärtusega.']},
 {title:'Viimane pilet',task:'Reisija sihtkoht on '+s.destination+'. Ta otsib '+direction+' kella '+s.boundary+' väljuvat rongi. Kuva ainult selle väljumisaeg ja perroon.',hints:['Piira ridu korraga linna ja kellaaja järgi. Täpselt piirajal väljuv rong ei sobi.','Järjesta sobivad ajad '+(s.before?'kahanevalt':'kasvavalt')+' ja jäta alles üks rida.']}
 ];
}
function fresh(previous){return {step:0,hints:0,draft:'',solved:false,done:false,shift:newShift(previous)};}
const key='oorong-et-v2';let state=fresh(),active;
try{
 const old=JSON.parse(localStorage.getItem(key) || localStorage.getItem("oorong-et-v1"));
 if(old && Number.isInteger(old.step) && old.step>=0 && old.step<10 && typeof old.draft==='string'){
   state={...old,step:old.done && !old.version ? 3 : old.step, done:old.version ? old.done : false, solved:old.done && !old.version ? false : old.solved, shift:old.shift||legacyShift()};
 }
}catch{}
function drawBoard(){
 const body=document.querySelector('.board tbody');body.replaceChildren();
 for(const [city,time,platform] of state.shift.rows){
  const row=body.insertRow();for(const v of [time,city,platform])row.insertCell().textContent=v;
 }
}

function save(){try{localStorage.setItem(key,JSON.stringify({...state,version:2}));byId('save').textContent='Salvestatud selles brauseris';}catch{byId('save').textContent='Brauseris salvestamine pole saadaval';}}
function resultTable(data){
 const table=document.createElement('table'),head=table.createTHead().insertRow(),body=table.createTBody();data.columns.forEach(c=>{const th=document.createElement('th');th.textContent=c;head.append(th);});data.values.forEach(r=>{const tr=body.insertRow();r.forEach(v=>tr.insertCell().textContent=v??'NULL');});
 return table;
}
let previewWorker;
function refreshTables(){
 if(previewWorker) previewWorker.terminate();
 const opened=[...document.querySelectorAll('#table-help details[open]')];
 if(!opened.length) return;
 const worker=new Worker('worker.js');
 previewWorker=worker;
 for(const panel of opened) panel.querySelector('.table-preview').textContent='Laadin tabelit…';
 function finish(tables){
   if(previewWorker!==worker) return;
   worker.terminate();
   previewWorker=null;
   for(const panel of opened){
     const preview=panel.querySelector('.table-preview');
     const data=tables?.[panel.dataset.table];
     if(!data){
       preview.textContent=tables?'Tabelis pole veel ridu.':'Tabeli laadimine ebaõnnestus. Sule tabel ja ava uuesti.';
       continue;
     }
     preview.replaceChildren(resultTable(data));
   }
 }
 worker.onmessage=({data})=>finish(data.tables);
 worker.onerror=()=>finish();
 worker.postMessage({inspect:true,shift:state.shift,bookings:state.practice ? practiceBookings() : state.bookings});
}
for(const panel of document.querySelectorAll('#table-help details')) panel.addEventListener('toggle',refreshTables);
function display(){
 refreshTables();
 drawBoard();const lessons=[...lessonsFor(state.shift),...extraLessons(state.shift)];const total=lessons.length;const l=lessons[state.step];byId('progress').textContent=(state.done?total:state.step)+' / '+total+' ülesannet läbitud';
 byId('number').textContent=state.done?'Vahetus lõppenud':'Ülesanne '+(state.step+1)+' / '+total;
 byId('title').textContent=state.done?'Head ööd, jaamakorraldaja!':l.title;
 byId('task').textContent=state.done?'Reisijad on kirjas, rühma lisakoht kinnitatud ja aegunud broneering vabastatud. Vahetus on lõppenud.':l.task;
 byId('query').value=state.draft;byId('hint').hidden=state.done||state.hints>=2;byId('hinttext').replaceChildren();
 if(!state.done)l.hints.slice(0,state.hints).forEach(h=>{const p=document.createElement('p');p.textContent=h;byId('hinttext').append(p);});
 byId('next').hidden=!state.solved||state.done;byId('next').textContent=state.step===9?'Lõpeta vahetus':'Järgmine ülesanne →';
 if(state.practice && !state.done){
   byId('number').textContent='Vahetuse lõpu harjutus';
   byId('progress').textContent='10 / 10 ülesannet läbitud';
   const missing=skillsByStep[state.step].filter(skill=>!(state.skills||[]).includes(skill));
   byId('task').textContent+=' Algne lahendus sobis. Proovi sama ülesannet harjutusandmetel järgmiste võtetega: '+(missing.join(', ')||'kõik proovitud')+'.';
   byId('next').textContent=missingPractice()<0?'Lõpeta vahetus':'Jätka';
 }
 byId('suggestions').replaceChildren();
}
byId('hint').onclick=()=>{state.hints++;display();save();};byId('query').oninput=e=>{state.draft=e.target.value;save();};
byId('next').onclick=()=>{
 if(active)active();
 const missing=missingPractice();
 if(state.step===9 || state.practice){
   if(missing<0){state.done=true;state.practice=false;}
   else{state.practice=true;state.step=missing;state.solved=false;state.draft='';state.hints=0;}
 }else{state.step++;state.hints=0;state.solved=false;state.draft='';}
 clean();display();save();
};
function clean(){byId('feedback').textContent='';byId('ticket').hidden=true;}
byId('restart').onclick=()=>{if(confirm('Kas alustada uut vahetust?')){if(active)active();state=fresh(state.shift);clean();display();save();}};
function errorMessage(e){if(e==='EMPTY')return 'Kirjuta kõigepealt päring.';if(e==='READ'||/readonly|read.only/i.test(e))return 'Käivita üks SELECT-päring korraga.';if(e==='LIMIT')return 'Tulemus on liiga suur. Piira ridade arvu.';if(/no such (column|table)/i.test(e))return 'Kontrolli tabeli või veeru nime: '+e.split(': ').pop()+'.';return 'Kontrolli käsu kirjapilti ja andmeid. SQLite’i teade: '+e;}
byId('run').onclick=()=>{
 if(active)return;clean();const sql=byId('query').value.trim();if(!sql){byId('feedback').textContent=errorMessage('EMPTY');return;}
 const worker=new Worker('worker.js');byId('run').disabled=true;byId('feedback').textContent='Kontrollin päringut…';
 const end=()=>{clearTimeout(timer);worker.terminate();active=null;byId('run').disabled=false;};
 const timer=setTimeout(()=>{end();byId('feedback').textContent='Päring võttis liiga kaua aega. Proovi lühemat päringut.';},8000);active=end;
 worker.onerror=()=>{end();byId('feedback').textContent='SQL-i töölaud ei käivitunud. Ava fail Chrome’is või Edge’is.';};
 worker.onmessage=({data})=>{end();if(data.error){byId('feedback').textContent=errorMessage(data.error);return;}
 const table=resultTable(data);
 byId('output').replaceChildren(table);byId('ticket').hidden=false;
 byId('feedback').textContent=data.correct?'Õige! Päring leidis soovitud tulemuse.':data.reason;
 if(data.correct){
   if(data.bookings && !state.practice)state.bookings=data.bookings;
   rememberSkills(sql,state.step);
   state.solved=true;display();save();
 }};
 worker.postMessage({sql,step:state.step,shift:state.shift,bookings:state.practice ? practiceBookings() : state.bookings});
};
const skillsByStep=[
 ['SELECT','FROM'],['WHERE','võrdlus'],['AND','ORDER BY','LIMIT'],
 ['DISTINCT','IN'],['LIKE','OR'],['INNER JOIN'],['COUNT','SUM','GROUP BY'],
 ['INSERT'],['UPDATE'],['DELETE']
];
function practiceBookings(){
 const rows=initialBookings(state.shift);
 if(state.step>=8)rows.push(['ÖÖ-7',rows[0][1],state.step===8?2:3]);
 return rows;
}
function missingPractice(){
 return skillsByStep.findIndex(group=>group.some(skill=>!(state.skills||[]).includes(skill)));
}
function rememberSkills(sql,step){
 const cleaned=sql.replace(/'(?:''|[^'])*'|"(?:""|[^"])*"|`[^`]*`|\[[^\]]*\]|--[^\n]*|\/\*[\s\S]*?\*\//g,' ').toUpperCase();
 const used=new Set(state.skills||[]);
 for(const skill of skillsByStep[step]){
   const pattern=skill==='võrdlus'? /[<>=]/ : new RegExp('\\b'+skill.replace(' ','\\s+')+'\\b');
   if(pattern.test(cleaned))used.add(skill);
 }
 state.skills=[...used];
}
const input=byId('query'),suggestions=byId('suggestions');
const words='SELECT DISTINCT FROM WHERE AND OR IN LIKE ORDER BY ASC DESC LIMIT INNER JOIN ON COUNT SUM GROUP INSERT INTO VALUES UPDATE SET DELETE'.split(' ').concat(['rongid','jaamad','broneeringud','sihtkoht','valjumisaeg','perroon','jaamakood','nimi','pilet','kohti']);
function suggest(){
 const selected=suggestions.querySelector('button[aria-pressed="true"]')?.textContent;
 suggestions.replaceChildren();
 const prefix=input.value.slice(0,input.selectionStart);
 const match=prefix.match(/[a-z_]+$/i);
 if(!match)return;
 const options=prefix.trim()===match[0]?['SELECT','INSERT','UPDATE','DELETE']:words;
 const matches=options.filter(w=>w.toUpperCase().startsWith(match[0].toUpperCase()) && w.toUpperCase()!==match[0].toUpperCase()).slice(0,5);
 const selectedIndex=Math.max(0,matches.indexOf(selected));
 for(const [index,word] of matches.entries()){
   const button=document.createElement('button');button.type='button';button.className='secondary';button.textContent=word;
   button.setAttribute('aria-pressed',String(index===selectedIndex));
   button.onclick=()=>{input.setRangeText(word+' ',prefix.length-match[0].length,prefix.length,'end');input.focus();input.dispatchEvent(new Event('input'));};
   suggestions.append(button);
 }
}
input.addEventListener('input',suggest);
display();save();
input.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && (event.ctrlKey || event.metaKey) && !event.shiftKey && !event.altKey && !event.isComposing) {
    event.preventDefault();
    byId('run').click();
    return;
  }

  if (event.shiftKey || event.ctrlKey || event.altKey || event.metaKey || event.isComposing) return;

  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    suggest();
    const buttons = [...suggestions.querySelectorAll('button')];
    if (!buttons.length) return;

    const currentIndex = buttons.findIndex(button => button.getAttribute('aria-pressed') === 'true');
    const direction = event.key === 'ArrowDown' ? 1 : -1;
    const nextIndex = currentIndex < 0
      ? (direction > 0 ? 0 : buttons.length - 1)
      : (currentIndex + direction + buttons.length) % buttons.length;
    buttons.forEach((button, index) => button.setAttribute('aria-pressed', String(index === nextIndex)));
    event.preventDefault();
    return;
  }

  if (event.key !== 'Tab' && event.key !== 'Enter') return;

  suggest();
  const button = suggestions.querySelector('button[aria-pressed="true"]') || suggestions.querySelector('button');
  if (!button) return;

  event.preventDefault();
  button.click();
});