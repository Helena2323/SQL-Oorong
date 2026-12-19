importScripts('sql-wasm.js','vahetus.js');
onmessage=async({data})=>{
 let db;
 try{
  const engine=await initSqlJs();
  db=new engine.Database();
  const response=await fetch('andmebaas.sql'); if(!response.ok) throw Error('Andmebaasi laadimine ebaõnnestus.'); db.run(await response.text()); setupBookings(db,data.shift,data.bookings); if(data.inspect){
    for(const row of data.shift.rows) db.run('INSERT INTO rongid VALUES (?,?,?)',row);
    const tables={};
    for(const name of ['rongid','jaamad','broneeringud']){
      tables[name]=db.exec('SELECT * FROM '+name)[0];
    }
    postMessage({tables});
    return;
  }
  if(data.step>=3){ postMessage(runStationTask(db,data)); return; }
  const s=data.shift;
  const ids=data.step===0?s.projection:data.step===1?[0,1,2]:[1,2];
  function expected(rows){
   let wanted=rows;
   if(data.step===1)wanted=rows.filter(r=>r[s.filterField]===s.filterValue);
   if(data.step===2){
    wanted=rows.filter(r=>r[0]===s.destination&&(s.before?r[1]<s.boundary:r[1]>s.boundary));
    wanted.sort((a,b)=>s.before?b[1].localeCompare(a[1]):a[1].localeCompare(b[1]));
    wanted=wanted.slice(0,1);
   }
   return wanted.map(row=>ids.map(i=>row[i]));
  }
  function run(rows){
   db.run('PRAGMA query_only=OFF; DELETE FROM rongid');
   for(const r of rows)db.run('INSERT INTO rongid VALUES (?,?,?)',r);
   db.run('PRAGMA query_only=ON');
   const it=db.iterateStatements(data.sql);let columns,values=[];
   for(const stmt of it){
     if(columns)throw Error('READ');
     columns=stmt.getColumnNames();if(!columns.length)throw Error('READ');
     while(stmt.step()){if(values.length>=100)throw Error('LIMIT');values.push(stmt.get());}
   }
   if(!columns)throw Error('EMPTY');
   return {columns,values};
  }
  function permutations(a){return a.length===0?[[]]:a.flatMap((v,i)=>permutations(a.filter((_,k)=>k!==i)).map(p=>[v,...p]));}
  function compatible(rows,values,mappings){
   const wanted=expected(rows).map(r=>JSON.stringify(r)).sort();
   return mappings.filter(order=>{
    const actual=values.map(r=>JSON.stringify(order.map(i=>r[i]))).sort();
    return actual.length===wanted.length && actual.every((v,i)=>v===wanted[i]);
   });
  }
  const visible=run(s.rows);
  const target=expected(s.rows);
  let reason='';
  if(visible.columns.length!==ids.length)reason='Kontrolli veergude arvu. Ülesandes küsitakse '+ids.length+' veergu, sinu päring näitas '+visible.columns.length+'.';
  else if(!visible.values.length)reason='Ühtegi väljumist ei leitud. Kontrolli linna kirjapilti ja kasutatud tingimusi.';
  else if(visible.values.length!==target.length)reason=visible.values.length>target.length?'Tulemuses on üleliigseid ridu. Vaata, millised väljumised ülesande tingimustele vastavad.':'Osa sobivaid väljumisi jäi välja. Kontrolli, kas mõni tingimus on liiga piirav.';
  let mappings=reason?[]:compatible(s.rows,visible.values,permutations(ids.map((_,i)=>i)));
  if(!reason&&!mappings.length)reason=data.step===2?'Võrdle valitud rongi sihtkohta ja aega. Kas see on õigele poole piirajast jääv lähim väljumine?':'Ridade arv sobib. Vaata üle valitud veerud ja nende väärtused.';
  if(!reason){
   const [h,m]=s.boundary.split(':').map(Number),boundary=60*h+m;
   const offset=d=>[Math.floor((boundary+d)/60),(boundary+d)%60].map(x=>String(x).padStart(2,'0')).join(':');
   const other=s.rows.find(r=>r[0]!==s.destination)[0];
   const reserved=new Set([-5,-1,0,1,5].map(offset));
   const alternate=s.rows.filter(row=>row[0]!==s.destination||!reserved.has(row[1])).reverse().map(([city,time,p])=>[city,time,p%4+1]);
   alternate.unshift([s.destination,offset(0),4],[s.destination,offset(5),1],[s.destination,offset(-5),2],[other,offset(1),3]);
   alternate.push([s.destination,offset(-1),3],[s.destination,offset(1),2]);
   const second=run(alternate);
   if(!compatible(alternate,second.values,mappings).length)reason='Selle tablooga tulemus sobis. Proovi sama reeglit väljendada nii, et see leiaks sobivad rongid ka teistsugusest sõiduplaanist.';
  }
  postMessage({...visible,correct:!reason,reason});
 }catch(e){postMessage({error:e.message});}finally{if(db)db.close();}
 };
