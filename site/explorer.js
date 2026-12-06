(function(){
 const root=document.querySelector('[data-explorer]');
 if(!root)return;
 const frame=root.querySelector('#demo-frame'),stage=root.querySelector('.demo-stage');
 const output=root.querySelector('#terminal-output'),terminal=root.querySelector('.terminal-view');
 const title=root.querySelector('#example-title'),story=root.querySelector('#example-story');
 const full=root.querySelector('#demo-open'),status=root.querySelector('#demo-status');
 const examples=window.branchExamples;
 const params=new URLSearchParams(location.search);
 let id=Object.hasOwn(examples,params.get('example'))?params.get('example'):'simple';
 let mode=['map','inline','terminal'].includes(params.get('mode'))?params.get('mode'):'map';
 let loaded='simple:map';
 const sendTheme=()=>frame.contentWindow?.postMessage({type:'ctree-demo-theme',theme:document.documentElement.dataset.theme},location.origin);
 frame.addEventListener('load',sendTheme);
 document.addEventListener('ctree-theme',sendTheme);
 const composers=Array.from(root.querySelectorAll('.composer-input'));
 function setDraft(text){for(const field of composers)if(field.value!==text)field.value=text}
 for(const field of composers)field.addEventListener('input',()=>setDraft(field.value));
 window.addEventListener('message',event=>{
  if(event.source!==frame.contentWindow||event.origin!==location.origin||mode==='terminal'||event.data?.type!=='ctree-demo-draft'||typeof event.data.text!=='string')return;
  setDraft(event.data.text);
  requestAnimationFrame(()=>{
   const field=root.querySelector(mode==='inline'?'.inline-composer .composer-input':'.map-composer .composer-input');
   field?.focus();field?.setSelectionRange(field.value.length,field.value.length);
  });
 });
 function render(){
  const example=examples[id];
  root.querySelectorAll('[data-example]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.example===id)));
  root.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
  title.textContent=example.title;story.textContent=example.story;
  status.textContent=example.count+' topics · sample conversation';
  stage.dataset.mode=mode;
  const isTerminal=mode==='terminal';
  const chat=root.querySelector('#chat-messages');
  if(chat){
   root.querySelector('#chat-host-title').textContent=example.title;
   root.querySelector('#chat-host-mode').textContent=mode==='inline'?'Inline preview':'Sidebar preview';
   root.querySelector('#chat-request-text').textContent=mode==='inline'?'Show me the map here in our conversation.':'Show me the conversation map.';
   chat.replaceChildren();
   for(const message of example.messages??[]){
    const article=document.createElement('article');article.className='chat-message '+(message.role==='You'?'user':'assistant');
    const role=document.createElement('span');role.className='chat-role';role.textContent=message.role;
    const text=document.createElement('p');text.textContent=message.text;
    article.append(role,text);chat.append(article);
   }
   if(mode==='inline')requestAnimationFrame(()=>{const pane=stage.querySelector('.host-body'),request=stage.querySelector('.chat-request');pane.scrollTop+=request.getBoundingClientRect().top-pane.getBoundingClientRect().top-18});
   else requestAnimationFrame(()=>{const pane=stage.querySelector('.chat-scroll');pane.scrollTop=pane.scrollHeight});
  }
  terminal.hidden=!isTerminal;frame.hidden=isTerminal;
  if(isTerminal){
   output.replaceChildren();
   // Format the actual terminal renderer's plain text output, without altering the copied text.
   const pieces=example.terminal.split(/(\[(?:Done|In progress|Blocked|Pending|Abandoned|Superseded|Unknown)\]|← current)/g);
   const statuses={'[Done]':'completed','[In progress]':'active','[Blocked]':'blocked','[Pending]':'pending','[Abandoned]':'abandoned','[Superseded]':'superseded','[Unknown]':'unknown','← current':'head'};
   for(const piece of pieces){if(Object.hasOwn(statuses,piece)){const span=document.createElement('span');span.className='terminal-status '+statuses[piece];span.textContent=piece;output.append(span)}else output.append(document.createTextNode(piece))}
   output.scrollTop=0;
  }else if(loaded!==id+':'+mode){frame.src='examples/'+id+'.html?v='+encodeURIComponent(window.branchExamplesRevision)+(mode==='inline'?'&view=inline':'');loaded=id+':'+mode}
  if(full)full.href='demo.html?example='+encodeURIComponent(id)+'&mode='+encodeURIComponent(mode);
 }
 root.addEventListener('click',async e=>{
  const button=e.target.closest('button');if(!button)return;
  if(button.dataset.example){if(id!==button.dataset.example)setDraft('');id=button.dataset.example;render()}
  else if(button.dataset.mode){mode=button.dataset.mode;render()}
  else if(button.id==='copy-terminal'){
   try{await navigator.clipboard.writeText(examples[id].terminal);button.textContent='Copied';setTimeout(()=>button.textContent='Copy tree',1800)}catch{button.textContent='Select text to copy'}
  }
 });
 render();sendTheme();
})();
