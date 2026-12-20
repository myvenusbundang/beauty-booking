// 비밀번호 잠금: 소개 페이지와 프로그램이 함께 써요. 한 번 맞게 넣은 기기는 기억해요.
// 저장된 고객·예약 데이터는 건드리지 않아요. 비밀번호를 바꾸려면 SALT와 CHECK를 새로 만들어야 해요.
(()=>{
const KEY='beauty-booking-gate', SALT='EG9srZfxe9dVW8BCFfDHzQ==', CHECK='3cb95b24f3eee54b46a0cdf6883b8195b82f2889d96af7a3dc40c71f288b9b57';
const root=document.documentElement, enc=new TextEncoder();
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
const sha=async t=>hex(await crypto.subtle.digest('SHA-256',enc.encode(t)));
const derive=async pw=>{
  const k=await crypto.subtle.importKey('raw',enc.encode(pw),'PBKDF2',false,['deriveBits']);
  return hex(await crypto.subtle.deriveBits({name:'PBKDF2',salt:Uint8Array.from(atob(SALT),c=>c.charCodeAt(0)),iterations:200000,hash:'SHA-256'},k,256));
};
const css=document.createElement('style');
css.textContent=`html.gated body>*:not(#gate){visibility:hidden!important}html.gated,html.gated body{overflow:hidden!important}
#gate{position:fixed;inset:0;z-index:99999;background:#f6efe4;color:#2a1f1a;display:grid;place-items:center;padding:20px;color-scheme:light}
#gate form{width:min(340px,100%);background:#fdfaf4;border:1px solid #eadfd2;border-radius:22px;padding:28px 20px;display:flex;flex-direction:column;gap:12px;text-align:center}
#gate b{font-size:20px;line-height:1.3}#gate p{margin:0;font-size:14px;color:#75665b}
#gate input{font:inherit;font-size:18px;width:100%;box-sizing:border-box;padding:12px;border:1px solid #cdbfb0;border-radius:12px;background:#fff;color:#2a1f1a;text-align:center}
#gate button{font:inherit;font-size:17px;font-weight:700;min-height:50px;border:0;border-radius:999px;background:#a51f1b;color:#f6efe4;cursor:pointer}
#gate .err{color:#a51f1b;font-size:14px;font-weight:600;min-height:1.5em}`;
document.head.appendChild(css);
root.classList.add('gated');
const ready=new Promise(r=>document.readyState==='loading'?document.addEventListener('DOMContentLoaded',r):r());
const open=()=>{const g=document.getElementById('gate');if(g)g.remove();root.classList.remove('gated')};
(async()=>{
  let saved='';try{saved=localStorage.getItem(KEY)||''}catch(e){}
  try{if(saved&&await sha(saved)===CHECK){open();return}}catch(e){}
  await ready;
  const g=document.createElement('div');g.id='gate';
  g.innerHTML='<form><b>🔒 비밀번호를 입력해 주세요</b><p>마이비너스에서 받은 비밀번호를 넣으면 열려요. 이 기기에서는 한 번만 넣으면 돼요.</p><input type="password" inputmode="numeric" autocomplete="off" enterkeyhint="go" aria-label="비밀번호" placeholder="비밀번호"><span class="err" role="alert"></span><button>열기</button></form>';
  document.body.appendChild(g);
  const inp=g.querySelector('input'),err=g.querySelector('.err');
  for(const t of ['keydown','click','input','change'])g.addEventListener(t,e=>e.stopPropagation());
  setTimeout(()=>inp.focus(),80);
  g.querySelector('form').onsubmit=async e=>{
    e.preventDefault();const pw=inp.value.trim();if(!pw)return;err.textContent='여는 중…';
    try{
      const t=await derive(pw);
      if(await sha(t)===CHECK){try{localStorage.setItem(KEY,t)}catch(x){}open();return}
      err.textContent='비밀번호가 맞지 않아요';inp.value='';inp.focus();
    }catch(x){err.textContent='이 브라우저에서는 열 수 없어요. 크롬이나 사파리로 열어 주세요.'}
  };
})();
})();
