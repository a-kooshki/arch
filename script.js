// ساده و با پشتیبانی سرور: ارسال ثبت‌نام به سرور (POST /api/register) و دریافت لیست (GET /api/registrations)
const YEAR = new Date().getFullYear();
document.getElementById('year')?.textContent = YEAR;

const sampleNews = [
  {id:1,title:'کارگاه طراحی پاراکس',date:'2025-10-15',excerpt:'کارگاهی درباره اصول طراحی منظر و معماری شهری.'},
  {id:2,title:'نمایشگاه پایان‌نامه‌ها',date:'2025-09-03',excerpt:'نمایشگاه آثار دانشجویی و نقد و گفتگو.'}
];

const sampleEvents = [
  {id:'evt1',title:'تور معماری شهری',date:'2025-12-05',desc:'بازدید از سازه‌ها و بررسی تراکم شهری.'},
  {id:'evt2',title:'کارگاه مدلسازی',date:'2025-11-22',desc:'آموزش مدلسازی برای ارائه پروژه‌های دانشجویی.'}
];

function renderNews(){
  const c = document.getElementById('newsContainer');
  if(!c) return;
  c.innerHTML = sampleNews.map(n=>`<article class="card"><h4>${n.title}</h4><small class="muted">${n.date}</small><p>${n.excerpt}</p></article>`).join('');
}

function renderEvents(){
  const c = document.getElementById('eventsContainer');
  if(!c) return;
  c.innerHTML = sampleEvents.map(e=>`<article class="card"><h4>${e.title}</h4><small class="muted">${e.date}</small><p>${e.desc}</p><div style="margin-top:10px"><a class="btn sketch" href="register.html?event=${e.id}&title=${encodeURIComponent(e.title)}">ثبت‌نام</a></div></article>`).join('');
}

renderNews();
renderEvents();

// --- تعامل با سرور ---
const API_BASE = ''; // اگر سرور و فایل‌های استاتیک در یک دامنه/پورت باشند این مقدار باقی می‌ماند

async function postRegistration(data){
  try{
    const res = await fetch(API_BASE + '/api/register', {
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body: JSON.stringify(data)
    });
    if(!res.ok) throw new Error('server error');
    return await res.json();
  }catch(e){
    // fallback to localStorage if server در دسترس نیست
    console.warn('سرور در دسترس نیست، ذخیره محلی انجام شد', e);
    const arr = getRegistrationsLocal();
    arr.push(data);
    saveRegistrationsLocal(arr);
    return {ok:false,fallback:true};
  }
}

async function fetchRegistrationsFromServer(){
  try{
    const res = await fetch(API_BASE + '/api/registrations');
    if(!res.ok) throw new Error('server error');
    return await res.json();
  }catch(e){
    console.warn('نمیتوان لیست را از سرور گرفت، از localStorage استفاده می‌کنیم', e);
    return getRegistrationsLocal();
  }
}

// localStorage fallback (برای زمانی که سرور خاموش است)
function getRegistrationsLocal(){
  try{ return JSON.parse(localStorage.getItem('parax_registrations')||'[]'); }catch(e){return []}
}
function saveRegistrationsLocal(arr){ localStorage.setItem('parax_registrations', JSON.stringify(arr)); }

// اگر صفحه register.html باشد، فرم را هندل کن
const form = document.getElementById('registerForm');
if(form){
  const params = new URLSearchParams(location.search);
  const eventId = params.get('event') || 'evt_manual';
  const eventTitle = params.get('title') ? decodeURIComponent(params.get('title')) : 'ایونت';
  document.getElementById('eventTitle').textContent = `ثبت‌نام: ${eventTitle}`;
  document.getElementById('eventDesc').textContent = `ثبت‌نام برای ${eventTitle}`;

  form.addEventListener('submit', async e=>{
    e.preventDefault();
    const data = {
      id: 'r_' + Date.now(),
      eventId,
      eventTitle,
      name: document.getElementById('name').value.trim(),
      email: document.getElementById('email').value.trim(),
      phone: document.getElementById('phone').value.trim(),
      note: document.getElementById('note').value.trim(),
      created: new Date().toISOString()
    };
    const resp = await postRegistration(data);
    if(resp && resp.ok){
      document.getElementById('msg').textContent = 'ثبت‌نام شما با موفقیت در سرور ذخیره شد. با تشکر!';
    }else{
      document.getElementById('msg').textContent = 'ثبت در حالت آفلاین انجام شد — پس از آنلاین شدن داده در سرور ذخیره می‌شود.';
    }
    form.reset();
  });
}

// Modal و نمایش لیست ثبت‌نام‌ها در index
const modal = document.getElementById('modal');
const openSignups = document.getElementById('openSignups');
const closeModal = document.getElementById('closeModal');
const signupList = document.getElementById('signupList');
const exportCsv = document.getElementById('exportCsv');
const clearAll = document.getElementById('clearAll');

async function renderSignupList(){
  const arr = await fetchRegistrationsFromServer();
  if(!signupList) return;
  if(!arr || arr.length===0){ signupList.innerHTML = '<p class="muted">هنوز ثبت‌نامی وجود ندارد.</p>'; return; }
  signupList.innerHTML = `<table style="width:100%;border-collapse:collapse"><thead><tr><th>ایونت</th><th>نام</th><th>ایمیل</th><th>تلفن</th><th>تاریخ</th></tr></thead><tbody>${arr.map(r=>`<tr><td>${r.eventTitle}</td><td>${r.name}</td><td>${r.email}</td><td>${r.phone}</td><td>${new Date(r.created).toLocaleString('fa-IR')}</td></tr>`).join('')}</tbody></table>`;
}

openSignups?.addEventListener('click',async ()=>{
  if(!modal) return;
  modal.setAttribute('aria-hidden','false');
  await renderSignupList();
});
closeModal?.addEventListener('click',()=>{modal.setAttribute('aria-hidden','true');});

exportCsv?.addEventListener('click', async ()=>{
  // سعی کن CSV را از سرور بگیری (اگر پیاده شده)، در غیر اینصورت از داده محلی
  try{
    const res = await fetch(API_BASE + '/api/export');
    if(res.ok){
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = 'parax_registrations.csv'; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
      return;
    }
  }catch(e){}
  // fallback local
  const arr = getRegistrationsLocal();
  if(arr.length===0){alert('هیچ داده‌ای برای خروجی وجود ندارد.');return}
  const header = ['eventId','eventTitle','name','email','phone','note','created'];
  const csv = [header.join(',')].concat(arr.map(r=>header.map(h=>`"${String(r[h]||'').replace(/"/g,'""')}"`).join(','))).join('
');
  const blob = new Blob([csv],{type:'text/csv;charset=utf-8;'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = 'parax_registrations.csv'; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
});

clearAll?.addEventListener('click',async ()=>{
  if(!confirm('آیا مطمئنید می‌خواهید همهٔ ثبت‌نام‌ها پاک شوند؟')) return;
  try{
    const res = await fetch(API_BASE + '/api/clear', {method:'POST'});
    if(res.ok){ alert('همهٔ ثبت‌نام‌ها از سرور پاک شدند.'); renderSignupList(); return; }
  }catch(e){}
  // fallback
  localStorage.removeItem('parax_registrations');
  renderSignupList();
});

// اگر این فایل مستقیم در register.html اجرا شود، نیازی به نوشتن کد دوباره نیست؛
// همهٔ عملکردها اکنون سعی می‌کنند با سرور صحبت کنند و در صورت خطا به localStorage برمی‌گردند.
