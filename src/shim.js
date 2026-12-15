{
const CFG={url:'__URL__',key:'__KEY__',team:'team@vitalis-magazin.com'};
const sb=supabase.createClient(CFG.url,CFG.key,{auth:{persistSession:true,autoRefreshToken:true,storageKey:'vh-auth'}});
const $g=s=>document.querySelector(s);
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let ME=null,ROLE=null,members=[];
let resolveReady;const ready=new Promise(r=>resolveReady=r);
const loc=()=>{try{if(window.parent!==window&&window.parent.location.href)return window.parent.location}catch(e){}return location};
const baseUrl=()=>{const l=loc();return l.href.split('#')[0]};
const hashInvite=()=>{const m=/einladung=([^&]+)/.exec(loc().hash||'');return m?decodeURIComponent(m[1]):null};
const clearHash=()=>{try{const l=loc();if(/einladung=/.test(l.hash))(window.parent!==window?window.parent:window).history.replaceState(null,'',baseUrl())}catch(e){}};
const errTxt=e=>{const m=String(e&&e.message||e||'');
 if(/Invalid login/i.test(m))return 'E-Mail oder Passwort stimmt nicht.';
 if(/already registered|already exists/i.test(m))return 'Für diese E-Mail gibt es schon ein Konto. Bitte unter „Eigenes Konto“ mit deinem Passwort anmelden.';
 if(/at least|should be|too_short|weak/i.test(m))return 'Das Passwort ist zu kurz (mindestens 8 Zeichen).';
 if(/Email not confirmed/i.test(m))return 'Die E-Mail ist noch nicht bestätigt. In Supabase „Confirm email“ ausschalten.';
 if(/fetch|network/i.test(m))return 'Keine Verbindung. Bitte Internet prüfen.';
 return m||'Das hat nicht geklappt.'};

/* ---------- Anmeldung ---------- */
function gate(html){window.__hideSplash&&window.__hideSplash();const g=$g('#gate');g.hidden=false;$g('#gCard').innerHTML=`<div class="lg">${$g('.brand svg')?$g('.brand svg').outerHTML:''}<b>Heftplanung</b></div>`+html;const f=g.querySelector('input:not([readonly])');if(f)setTimeout(()=>f.focus(),50)}
const msg=(t,ok)=>{const m=$g('#gMsg');if(m){m.className='msg'+(ok?' ok':'');m.textContent=t;m.hidden=!t}};
const busy=(on)=>{const b=$g('#gate form .btn');if(b){b.disabled=on;b.style.opacity=on?.6:1}};
function showLogin(mode){
 mode=mode||'team';
 gate(`<h2>Anmelden</h2>
 <div class="seg" role="group"><button type="button" data-m="team" aria-pressed="${mode==='team'}">Team-Passwort</button><button type="button" data-m="own" aria-pressed="${mode==='own'}">Eigenes Konto</button></div>
 <form id="gForm">${mode==='own'?'<label class="f">E-Mail<input type="email" id="gMail" autocomplete="username" required></label>':''}
 <label class="f">${mode==='own'?'Passwort':'Team-Passwort'}<input type="password" id="gPw" autocomplete="current-password" required></label>
 <div class="msg" id="gMsg" hidden></div><button class="btn">Öffnen</button></form>
 <button type="button" class="lnk" id="gSetup">Ersteinrichtung (nur beim allerersten Mal)</button>`);
 $g('#gCard .seg').onclick=e=>{const b=e.target.closest('[data-m]');if(b)showLogin(b.dataset.m)};
 $g('#gSetup').onclick=showSetup;
 $g('#gForm').onsubmit=async e=>{e.preventDefault();busy(true);msg('');
  const email=mode==='own'?$g('#gMail').value.trim().toLowerCase():CFG.team;
  const {error}=await sb.auth.signInWithPassword({email,password:$g('#gPw').value});
  busy(false);if(error)return msg(mode==='team'&&/Invalid login/i.test(error.message)?'Das Team-Passwort stimmt nicht.':errTxt(error));
  afterLogin()};
}
function showInvite(email){
 gate(`<h2>Willkommen!</h2><p>Du wurdest zur Vitalis Heftplanung eingeladen. Lege einmalig dein Passwort fest.</p>
 <form id="gForm"><label class="f">E-Mail<input type="email" id="gMail" value="${E(email)}" readonly></label>
 <label class="f">Dein Name<input id="gName" autocomplete="name" required></label>
 <label class="f">Passwort (mind. 8 Zeichen)<input type="password" id="gPw" autocomplete="new-password" minlength="8" required></label>
 <div class="msg" id="gMsg" hidden></div><button class="btn">Konto anlegen und öffnen</button></form>
 <button type="button" class="lnk" id="gHave">Ich habe schon ein Passwort</button>`);
 $g('#gHave').onclick=()=>{clearHash();showLogin('own');setTimeout(()=>{const m=$g('#gMail');if(m)m.value=email},0)};
 $g('#gForm').onsubmit=async e=>{e.preventDefault();busy(true);msg('');
  const {data,error}=await sb.auth.signUp({email:email.toLowerCase(),password:$g('#gPw').value});
  if(error){busy(false);return msg(errTxt(error))}
  if(!data.session){busy(false);return msg('Konto angelegt, aber noch nicht aktiv. In Supabase muss „Confirm email“ ausgeschaltet sein.')}
  await sb.rpc('set_my_name',{p_name:$g('#gName').value});clearHash();busy(false);afterLogin()};
}
function showSetup(){
 gate(`<h2>Ersteinrichtung</h2><p>Das erste Konto wird Admin und kann danach Leute einladen und das Team-Passwort festlegen.</p>
 <form id="gForm"><label class="f">Deine E-Mail<input type="email" id="gMail" autocomplete="username" required></label>
 <label class="f">Dein Name<input id="gName" autocomplete="name" required></label>
 <label class="f">Passwort (mind. 8 Zeichen)<input type="password" id="gPw" autocomplete="new-password" minlength="8" required></label>
 <div class="msg" id="gMsg" hidden></div><button class="btn">Admin-Konto anlegen</button></form>
 <button type="button" class="lnk" id="gBack">Zurück zur Anmeldung</button>`);
 $g('#gBack').onclick=()=>showLogin();
 $g('#gForm').onsubmit=async e=>{e.preventDefault();busy(true);msg('');
  const email=$g('#gMail').value.trim().toLowerCase(),password=$g('#gPw').value;
  let r=await sb.auth.signUp({email,password});
  if(r.error&&/already/i.test(r.error.message))r=await sb.auth.signInWithPassword({email,password});
  if(r.error||!r.data.session){busy(false);return msg(r.error?errTxt(r.error):'In Supabase muss „Confirm email“ ausgeschaltet sein.')}
  const c=await sb.rpc('claim_admin',{p_name:$g('#gName').value});busy(false);
  if(c.error)return msg('Die Datenbank ist noch nicht eingerichtet (Skript 1 im SQL Editor ausführen).');
  if(!c.data){await sb.auth.signOut();return msg('Die Ersteinrichtung ist schon erledigt. Bitte den Admin um eine Einladung.')}
  afterLogin()};
}
async function afterLogin(){
 const {data:{session}}=await sb.auth.getSession();
 if(!session)return showLogin();
 ME=(session.user.email||'').toLowerCase();
 const {data,error}=await sb.from('members').select('email,name,role');
 if(error)return gate(`<h2>Fehler</h2><p>${E(errTxt(error))}</p><button class="btn" onclick="location.reload()">Erneut versuchen</button>`);
 members=data||[];const m=members.find(x=>x.email===ME);
 if(!m){gate(`<h2>Noch nicht freigeschaltet</h2><p>Das Konto ${E(ME)} hat noch keinen Zugang. Bitte die Person, die dich eingeladen hat, dich in der Heftplanung unter „Zugang“ hinzuzufügen.</p><button class="btn ghost" id="gOut">Abmelden</button>`);$g('#gOut').onclick=logout;return}
 ROLE=m.role;
 $g('#gate').hidden=true;
 $g('#who').textContent=ME===CFG.team?'Team':(m.name||ME);
 $g('#bAcc').hidden=ROLE!=='admin';
 resolveReady();
}
async function logout(){await sb.auth.signOut();location.reload()}

/* ---------- Datenbank wie in der Claude-Version ---------- */
const cache={},loaded={},subs={},dsubs={};let tmr={};
const rid=()=>Array.from(crypto.getRandomValues(new Uint8Array(20)),b=>'abcdefghijklmnopqrstuvwxyz0123456789'[b%36]).join('');
const snapDoc=(coll,id)=>{const r=cache[coll]&&cache[coll].get(id);return {id,exists:!!r,data:()=>r?r.data:undefined}};
function emit(coll){clearTimeout(tmr[coll]);tmr[coll]=setTimeout(()=>{
 const docs=[...(cache[coll]||new Map()).keys()].map(id=>snapDoc(coll,id));
 (subs[coll]||new Set()).forEach(f=>{try{f({docs})}catch(e){console.error(e)}});
 Object.entries(dsubs).forEach(([p,s])=>{const [c,i]=p.split('/');if(c===coll)s.forEach(f=>{try{f(snapDoc(c,i))}catch(e){console.error(e)}})});
},20)}
async function load(coll,errCb){
 const m=new Map();let from=0;
 for(;;){const {data,error}=await sb.from('docs').select('id,data,version').eq('coll',coll).range(from,from+999);
  if(error){console.error(error);if(errCb)errCb(error);return}
  data.forEach(r=>m.set(r.id,{data:r.data,version:r.version}));if(data.length<1000)break;from+=1000}
 cache[coll]=m;loaded[coll]=true;emit(coll)}
const apply=r=>{if(!r||!r.coll)return;(cache[r.coll]||(cache[r.coll]=new Map())).set(r.id,{data:r.data,version:r.version});emit(r.coll)};
let chan=null;
function live(){if(chan)return;chan=sb.channel('vh-docs').on('postgres_changes',{event:'*',schema:'public',table:'docs'},p=>{
  if(p.eventType==='DELETE'){const o=p.old||{};if(o.coll&&cache[o.coll]){cache[o.coll].delete(o.id);emit(o.coll)}}else apply(p.new)})
 .subscribe(st=>{if(st==='SUBSCRIBED')Object.keys(loaded).forEach(c=>load(c))})}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')Object.keys(loaded).forEach(c=>load(c))});
const ok=({data,error})=>{if(error)throw error;return data};
function docRef(path){const [coll,id]=path.split('/');return {id,
 onSnapshot(next,err){(dsubs[path]||(dsubs[path]=new Set())).add(next);if(loaded[coll])next(snapDoc(coll,id));else load(coll,err);live();return()=>dsubs[path].delete(next)},
 async set(data){apply(ok(await sb.from('docs').upsert({coll,id,data},{onConflict:'coll,id'}).select('coll,id,data,version').single()))},
 async update(patch){apply(ok(await sb.rpc('doc_update',{p_coll:coll,p_id:id,p_patch:patch})))},
 async delete(){ok(await sb.from('docs').delete().eq('coll',coll).eq('id',id));if(cache[coll]){cache[coll].delete(id);emit(coll)}}}}
const db={collection:c=>({onSnapshot(next,err){(subs[c]||(subs[c]=new Set())).add(next);if(loaded[c])emit(c);else load(c,err);live();return()=>subs[c].delete(next)},doc:id=>docRef(c+'/'+(id||rid()))}),doc:docRef};
const userApi={id:async()=>ME,can:async()=>true,profiles:async ids=>{const o={};ids.forEach(i=>{const m=members.find(x=>x.email===i);o[i]={name:i===CFG.team?'Team':m?(m.name||m.email):(String(i).includes('@')?i:'Teammitglied')}});return o}};
/* Dateien (Supabase Storage, Bucket „artikel“) */
const BUCKET='artikel';
const filesApi={
 async upload(file,prefix){const base=String(file.name||'datei').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss').replace(/[^\w.\-]+/g,'_').slice(-80);
  const path=`${prefix}/${Date.now().toString(36)}-${base}`;
  const {error}=await sb.storage.from(BUCKET).upload(path,file,{contentType:file.type||'application/octet-stream',upsert:false});
  if(error){if(/bucket not found|not found/i.test(error.message||''))throw new Error('Der Dateispeicher ist noch nicht eingerichtet (SQL-Skript 3 ausführen).');throw error}return path},
 async url(path,download){const {data,error}=await sb.storage.from(BUCKET).createSignedUrl(path,3600,download?{download}:undefined);if(error)throw error;return data.signedUrl},
 async remove(paths){const {error}=await sb.storage.from(BUCKET).remove(paths);if(error)throw error}};
window.claude={use:async n=>{await ready;return n==='db'?db:n==='user'?userApi:n==='files'?filesApi:null}};

/* ---------- Zugang & Team (Admin) ---------- */
async function refreshMembers(){const {data}=await sb.from('members').select('email,name,role').order('created_at');members=data||members;
 $g('#accList').innerHTML=members.map(m=>`<div class="row"><div><b>${E(m.email===CFG.team?'Team-Zugang':(m.name||m.email))}</b><small>${E(m.email)}</small></div><span class="tag">${m.role==='admin'?'Admin':'Team'}</span>${m.email===ME?'<span></span>':`<button type="button" class="ib" data-rm="${E(m.email)}" aria-label="Zugang entfernen" title="Zugang entfernen"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg></button>`}</div>`).join('')}
const invLink=email=>baseUrl()+'#einladung='+encodeURIComponent(email);
function showLink(email){const l=invLink(email);$g('#aOut').innerHTML=`<div class="inv"><b>Einladungslink für ${E(email)}</b><code>${E(l)}</code><button type="button" class="btn" id="aCopy">Link kopieren</button><small style="color:var(--mut)">Per WhatsApp oder Mail schicken. Wer den Link öffnet, legt sein Passwort fest und ist sofort drin.</small></div>`;
 $g('#aCopy').onclick=async()=>{try{await navigator.clipboard.writeText(l);$g('#aCopy').textContent='Kopiert ✔'}catch(e){$g('#aCopy').textContent='Bitte Link markieren und kopieren'}}}
function initAcc(){
 $g('#bAcc').onclick=async()=>{$g('#aOut').innerHTML='';await refreshMembers();$g('#acc').showModal()};
 $g('#bOut').onclick=logout;
 $g('#accList').onclick=async e=>{const b=e.target.closest('[data-rm]');if(!b)return;const em=b.dataset.rm;
  if(b.dataset.sure!=='1'){b.dataset.sure='1';b.style.color='#c8381f';b.title='Nochmal klicken zum Entfernen';return}
  const {error}=await sb.from('members').delete().eq('email',em);if(error)return alertA(errTxt(error));refreshMembers()};
 $g('#aInv').onclick=async()=>{const email=$g('#aMail').value.trim().toLowerCase(),name=$g('#aName').value.trim();
  if(!/^\S+@\S+\.\S+$/.test(email))return alertA('Bitte eine gültige E-Mail-Adresse eingeben.');
  const {error}=await sb.from('members').upsert({email,name:name||null,role:$g('#aAdmin').checked?'admin':'member'},{onConflict:'email'});
  if(error)return alertA(errTxt(error));showLink(email);$g('#aMail').value='';$g('#aName').value='';$g('#aAdmin').checked=false;refreshMembers()};
 $g('#aTeamSet').onclick=async()=>{const pw=$g('#aTeam').value;if(pw.length<8)return alertA('Das Team-Passwort braucht mindestens 8 Zeichen.');
  const r=await sb.rpc('admin_set_password',{p_email:CFG.team,p_password:pw});if(r.error)return alertA(errTxt(r.error));
  if(!r.data){const tmp=supabase.createClient(CFG.url,CFG.key,{auth:{persistSession:false,autoRefreshToken:false,storageKey:'vh-tmp'}});
   const s=await tmp.auth.signUp({email:CFG.team,password:pw});if(s.error)return alertA(errTxt(s.error));}
  await sb.from('members').upsert({email:CFG.team,name:'Team',role:'member'},{onConflict:'email',ignoreDuplicates:true});
  $g('#aTeam').value='';$g('#aOut').innerHTML='<div class="inv"><b>Team-Passwort gespeichert ✔</b><small style="color:var(--mut)">Ab jetzt kommt jeder mit diesem Passwort über „Team-Passwort“ rein.</small></div>';refreshMembers()};
}
const alertA=t=>{$g('#aOut').innerHTML=`<div class="msg" style="font-size:14px;border-radius:8px;padding:9px 12px;background:#fde7e2;color:#a3301b">${E(t)}</div>`};

/* ---------- Start ---------- */
initAcc();
(async()=>{const inv=hashInvite();const {data:{session}}=await sb.auth.getSession();
 if(inv&&(!session||(session.user.email||'').toLowerCase()!==inv.toLowerCase())){if(session)await sb.auth.signOut();return showInvite(inv)}
 if(session)afterLogin();else showLogin()})();
}
