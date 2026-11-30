const OWNER_WA='9647822507024';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const TYPES={flight:'حجز طيران',hotel:'حجز فندق',tour:'رحلة سياحية',program:'برنامج سياحي',offer:'عرض خاص',other:'استفسار'};
const LBL={name:'الاسم',phone:'الهاتف',item:'الخدمة',from:'من',to:'إلى',date:'التاريخ',back:'العودة',persons:'العدد',cls:'الدرجة',notes:'ملاحظات'};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const stCls=s=>s==='تم الحجز فعلياً'?'ok':s==='ملغي'?'no':'';
const sum=b=>Object.entries(b.data||{}).filter(([k,v])=>v&&k!=='name'&&k!=='phone').map(([k,v])=>`${LBL[k]||k}: ${esc(v)}`).join(' | ');
// drawer
const bg=$('.burger'),dr=$('.drawer');
if(bg&&dr){bg.onclick=()=>{bg.classList.toggle('open');dr.classList.toggle('open')};
document.addEventListener('click',e=>{if(!dr.contains(e.target)&&!bg.contains(e.target)){bg.classList.remove('open');dr.classList.remove('open')}});}
// slider: auto move every 10s
const sl=$('.slider');
if(sl&&$$('.icon-card',sl).length){const cards=$$('.icon-card',sl);let i=0,t;
 const per=()=>innerWidth<=600?1:innerWidth<=900?2:3;
 const dots=$('.dots')||document.createElement('div');const pages=()=>Math.max(1,cards.length-per()+1);
 const draw=()=>{dots.innerHTML='';for(let k=0;k<pages();k++){const d=document.createElement('i');if(k===i)d.className='on';d.onclick=()=>{go(k);reset()};dots.appendChild(d)}};
 const go=n=>{i=(n+pages())%pages();cards[i].scrollIntoView({behavior:'smooth',inline:'start',block:'nearest'});draw()};
 const reset=()=>{clearInterval(t);t=setInterval(()=>go(i+1),10000)};
 const al=$('.arrow.l'),ar=$('.arrow.r');if(al)al.onclick=()=>{go(i+1);reset()};if(ar)ar.onclick=()=>{go(i-1);reset()};
 addEventListener('resize',draw);draw();reset();}
// booking forms (Firebase)
const q=new URLSearchParams(location.search);
if(q.get('item')&&$('[name=item]'))$('[name=item]').value=q.get('item');
if(q.get('type')&&$('[name=type]'))$('[name=type]').value=q.get('type');
if($('input[type=date]')){const n=new Date(),today=new Date(n.getTime()-n.getTimezoneOffset()*60000).toISOString().slice(0,10);$$('input[type=date]').forEach(d=>d.min=today)}
const myIds=()=>{try{return JSON.parse(localStorage.getItem('mh_ids')||'[]')}catch(e){return[]}};
async function mine(){const box=$('#mine');if(!box||!window.db)return;const ids=myIds();
 if(!ids.length){box.innerHTML='<div class="bk">لا توجد حجوزات مسجلة على هذا الجهاز بعد.</div>';return}
 box.innerHTML='<div class="bk">جاري التحميل...</div>';
 const docs=await Promise.all(ids.map(id=>db.collection('bookings').doc(id).get().catch(()=>null)));
 const list=docs.filter(d=>d&&d.exists).map(d=>d.data()).reverse();
 box.innerHTML=list.length?list.map(b=>`<div class="bk"><b>${esc(b.ref)}</b> — ${TYPES[b.type]||''} <span class="st ${stCls(b.status)}">${esc(b.status)}</span><br>${sum(b)}</div>`).join(''):'<div class="bk">لا توجد حجوزات.</div>'}
mine();
const f=$('form.bk');
if(f&&window.db)f.onsubmit=async e=>{e.preventDefault();const btn=f.querySelector('button');btn.disabled=true;
 const data=Object.fromEntries(new FormData(f));const type=data.type||f.dataset.type;delete data.type;
 const ref='MH-'+Date.now().toString().slice(-6),id=ref+'-'+Math.random().toString(36).slice(2,12);
 const rec={ref,type,data,status:'جديد',created:new Date().toLocaleString('ar-IQ'),createdAt:firebase.firestore.FieldValue.serverTimestamp()};
 try{await db.collection('bookings').doc(id).set(rec)}catch(err){alert('تعذّر إرسال الحجز. تأكد من الاتصال وحاول مرة ثانية.');btn.disabled=false;return}
 try{const ids=myIds();ids.push(id);localStorage.setItem('mh_ids',JSON.stringify(ids))}catch(e){}
 const msg=`طلب حجز جديد (${ref})\n${TYPES[type]||''}\n`+Object.entries(data).filter(([k,v])=>v).map(([k,v])=>(LBL[k]||k)+': '+v).join('\n');
 const d=$('#done');d.style.display='block';
 d.innerHTML=`<b>تم تسجيل طلبك رقم ${ref}</b><br>سنتواصل معك لتأكيد الحجز.<br><br><a class="btn" target="_blank" rel="noopener" href="https://wa.me/${OWNER_WA}?text=${encodeURIComponent(msg)}">تأكيد سريع عبر واتساب (اختياري)</a> <a class="btn line" style="color:#143561" href="booking.html#mine">حجوزاتي</a>`;
 f.reset();btn.disabled=false;mine();d.scrollIntoView({behavior:'smooth'})};
// admin (login required)
const ad=$('#admin');
if(ad&&window.auth){let unsub;
 auth.onAuthStateChanged(u=>{$('#login').style.display=u?'none':'block';$('#panel').style.display=u?'block':'none';if(unsub){unsub();unsub=null}if(u)listen()});
 $('#loginForm').onsubmit=async e=>{e.preventDefault();const fd=new FormData(e.target);$('#loginErr').textContent='';
  try{await auth.signInWithEmailAndPassword(fd.get('email'),fd.get('password'))}catch(err){$('#loginErr').textContent='الإيميل أو كلمة المرور غير صحيحة.'}};
 $('#logout').onclick=()=>auth.signOut();
 const listen=()=>{unsub=db.collection('bookings').orderBy('createdAt','desc').onSnapshot(snap=>render(snap.docs),()=>{ad.innerHTML='<div class="bk">لا تملك صلاحية عرض الحجوزات. تأكد من قواعد الأمان وإيميل المالك.</div>'})};
 const render=docs=>{ad.innerHTML=docs.length?docs.map(x=>{const b=x.data();return `<div class="bk"><b>${esc(b.ref)}</b> — ${TYPES[b.type]||''} — ${esc(b.created||'')}<br>👤 ${esc(b.data.name)} — 📞 <a href="tel:${esc(b.data.phone)}">${esc(b.data.phone)}</a><br>${sum(b)}<br><br>
  <select data-id="${x.id}">${['جديد','قيد المعالجة','تم الحجز فعلياً','ملغي'].map(s=>`<option ${s===b.status?'selected':''}>${s}</option>`).join('')}</select>
  <a class="btn" target="_blank" rel="noopener" href="https://wa.me/${esc(String(b.data.phone).replace(/^0/,'964').replace(/\D/g,''))}" style="padding:6px 18px">واتساب</a>
  <button class="btn" data-del="${x.id}" style="padding:6px 18px">حذف</button></div>`}).join(''):'<div class="bk">لا توجد حجوزات حتى الآن.</div>';
  $$('select[data-id]',ad).forEach(s=>s.onchange=()=>db.collection('bookings').doc(s.dataset.id).update({status:s.value}));
  $$('[data-del]',ad).forEach(x=>x.onclick=()=>{if(confirm('حذف هذا الحجز؟'))db.collection('bookings').doc(x.dataset.del).delete()})}}
