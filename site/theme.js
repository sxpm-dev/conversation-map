(function(){
 const root=document.documentElement,key='conversation-tree-theme',media=matchMedia('(prefers-color-scheme: dark)');
 let choice;
 try{choice=localStorage.getItem(key)}catch{}
 const apply=theme=>{
  root.dataset.theme=theme;
  const toggle=document.querySelector('.theme-toggle');
  if(toggle){
   toggle.setAttribute('aria-pressed',String(theme==='dark'));
   toggle.setAttribute('aria-label',theme==='dark'?'Switch to light theme':'Switch to dark theme');
   toggle.title=toggle.getAttribute('aria-label');
  }
  document.dispatchEvent(new CustomEvent('ctree-theme',{detail:theme}));
 };
 apply(choice==='light'||choice==='dark'?choice:media.matches?'dark':'light');
 media.addEventListener('change',e=>{if(!choice)apply(e.matches?'dark':'light')});
 document.addEventListener('DOMContentLoaded',()=>{
  const nav=document.querySelector('.top .nav');if(!nav)return;
  const button=document.createElement('button');
  button.type='button';button.className='theme-toggle';
  button.innerHTML='<svg class="theme-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></svg><svg class="theme-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 15a8.8 8.8 0 0 1-11.5-11.5A9 9 0 1 0 20.5 15Z"/></svg>';
  nav.append(button);apply(root.dataset.theme);
  button.addEventListener('click',()=>{choice=root.dataset.theme==='dark'?'light':'dark';try{localStorage.setItem(key,choice)}catch{}apply(choice)});
 });
})();
