(function(){
 const contents=document.querySelector('.docs-contents');
 if(!contents)return;
 const media=matchMedia('(max-width: 720px)');
 const layout=()=>{contents.open=!media.matches};
 layout();media.addEventListener('change',layout);
 const links=[...contents.querySelectorAll('a[href^="#"]')];
 const active=()=>links.forEach(link=>{
  if(link.hash===location.hash)link.setAttribute('aria-current','location');
  else link.removeAttribute('aria-current');
 });
 active();addEventListener('hashchange',active);
 for(const link of links)link.addEventListener('click',()=>{if(media.matches)contents.open=false});
})();
