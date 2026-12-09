const siteBase=(()=>{try{return JSON.parse(document.getElementById('assistant-data')?.textContent||'{}').basePath||'/';}catch{return '/';}})();
const iconPath=siteBase.replace(/\/$/,'')+'/assets/arrow-right.svg';
function appendArrow(link){const img=document.createElement('img');img.className='icon';img.src=iconPath;img.alt='';img.width=14;img.height=14;img.setAttribute('aria-hidden','true');link.append(img);}

function keyboardTabs(container,buttons,choose){
  container.addEventListener('keydown',event=>{
    const current=buttons.indexOf(event.target);if(current<0)return;
    let next=current;
    if((event.key==='ArrowRight'||event.key==='ArrowDown'))next=(current+1)%buttons.length;
    else if((event.key==='ArrowLeft'||event.key==='ArrowUp'))next=(current-1+buttons.length)%buttons.length;
    else if(event.key==='Home')next=0;
    else if(event.key==='End')next=buttons.length-1;
    else return;
    event.preventDefault();choose(buttons[next]);buttons[next].focus();
  });
}
function selectTab(buttons,selected){for(const button of buttons){const active=button===selected;button.setAttribute('aria-selected',String(active));button.tabIndex=active?0:-1;}}

const folio=document.querySelector('[data-folio]');
if(folio){
  const buttons=[...folio.querySelectorAll('[data-folio-tab]')];
  const choose=button=>{selectTab(buttons,button);let order=0;for(const tab of buttons){tab.dataset.sheetOrder=String(tab===button?buttons.length-1:order++);tab.querySelector('.sheet-action').firstChild.textContent=tab===button?'Selected ':'View project ';}for(const panel of folio.querySelectorAll('[role=tabpanel]'))panel.hidden=panel.id!==`folio-${button.dataset.folioTab}`;};
  for(const button of buttons)button.addEventListener('click',()=>choose(button));
  keyboardTabs(folio.querySelector('[role=tablist]'),buttons,choose);
}

// Native dialogs retain keyboard focus, support Escape, and return to the opener.
const dialogOpeners=new WeakMap();
function openDialog(dialog,opener){
  for(const other of document.querySelectorAll('dialog[open]'))other.close();
  const fallback=document.querySelector('.mobile-dock [data-chat-open]')?.offsetParent?document.querySelector('.mobile-dock [data-chat-open]'):document.querySelector('.chat-launcher');
  dialogOpeners.set(dialog,opener.closest('dialog')?fallback:opener);
  dialog.showModal();
}
for(const button of document.querySelectorAll('[data-dialog-open]'))button.addEventListener('click',()=>openDialog(document.getElementById(button.dataset.dialogOpen),button));
for(const dialog of document.querySelectorAll('dialog')){
  dialog.querySelector('[data-dialog-close]')?.addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',event=>{
    if(event.target!==dialog)return;
    const rect=dialog.getBoundingClientRect();
    if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)dialog.close();
  });
  dialog.addEventListener('close',()=>dialogOpeners.get(dialog)?.focus());
}
const navigationDialog=document.getElementById('mobile-navigation');
matchMedia('(min-width:1025px)').addEventListener('change',event=>{if(event.matches&&navigationDialog?.open)navigationDialog.close();});

const chat=document.getElementById('portfolio-chat');
if(chat){
  const input=chat.querySelector('textarea'),form=chat.querySelector('form'),send=chat.querySelector('[type=submit]'),messages=chat.querySelector('.chat-messages'),status=chat.querySelector('.chat-status'),welcome=chat.querySelector('.chat-welcome'),suggestions=[...chat.querySelectorAll('[data-chat-question]')];
  const history=[];let busy=false;
  function resizeInput(){input.style.height='auto';input.style.height=Math.min(input.scrollHeight,112)+'px';}
  for(const button of document.querySelectorAll('[data-chat-open]'))button.addEventListener('click',()=>{openDialog(chat,button);input.focus();});
  function appendMessage(author,text,links=[]){
    const message=document.createElement('div');message.className='chat-message '+(author==='You'?'visitor-message':'guide-message');
    const label=document.createElement('p');label.className='message-author';label.textContent=author;
    const body=document.createElement('p');body.className='chat-message-body';body.textContent=text;message.append(label,body);
    if(links.length){const list=document.createElement('div');list.className='chat-answer-links';for(const item of links){
      if(!/^\/(?!\/)|^(?:mailto:|https:\/\/)/.test(item.href))continue;
      const a=document.createElement('a');a.className='text-link';a.href=item.href;a.textContent=item.label;if(item.href.startsWith('https://')){a.target='_blank';a.rel='noopener noreferrer';}appendArrow(a);list.append(a);
    }message.append(list);}
    messages.append(message);messages.scrollTop=messages.scrollHeight;return message;
  }
  async function submitQuestion(value,retry=false){
    const question=String(value).trim().slice(0,500);if(!question||busy)return;
    if(!retry){welcome.hidden=true;appendMessage('You',question);input.value='';resizeInput();}
    if(chat.open)input.focus();
    busy=true;send.disabled=true;for(const button of suggestions)button.disabled=true;
    for(const button of chat.querySelectorAll('[data-chat-retry]'))button.remove();
    status.textContent='Thinking…';status.hidden=false;messages.setAttribute('aria-busy','true');
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),25000);
    try{
      const response=await fetch('/api/guide/',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question,history:history.slice(-6)}),signal:controller.signal});
      let answer;try{answer=await response.json();}catch{throw Error('The AI guide is unavailable. Please retry shortly.');}
      if(!response.ok)throw Error(answer.error?.message||(response.status===429?'Too many questions. Wait a minute, then retry.':'The AI guide is unavailable. Please retry shortly.'));
      if(typeof answer.text!=='string'||!answer.text.trim()||!Array.isArray(answer.links))throw Error('The AI guide could not answer. Please retry.');
      appendMessage('Portfolio guide',answer.text,answer.links);
      history.push({role:'user',content:question},{role:'assistant',content:answer.text});if(history.length>6)history.splice(0,history.length-6);
    }catch(error){
      const message=appendMessage('Portfolio guide',error.name==='AbortError'?'The answer took too long. Please retry your question.':error.message);
      const button=document.createElement('button');button.type='button';button.className='text-link';button.dataset.chatRetry='';button.textContent='Retry question';button.addEventListener('click',()=>submitQuestion(question,true));message.append(button);
    }finally{
      clearTimeout(timer);busy=false;status.textContent='';status.hidden=true;messages.setAttribute('aria-busy','false');send.disabled=!input.value.trim();for(const button of suggestions)button.disabled=false;
    }
  }
  input.addEventListener('input',()=>{send.disabled=busy||!input.value.trim();resizeInput();});
  input.addEventListener('keydown',event=>{if(event.key==='Enter'&&!event.shiftKey&&!event.isComposing&&event.keyCode!==229){event.preventDefault();submitQuestion(input.value);}});
  form.addEventListener('submit',event=>{event.preventDefault();submitQuestion(input.value);});
  for(const button of chat.querySelectorAll('[data-chat-question]'))button.addEventListener('click',()=>submitQuestion(button.dataset.chatQuestion));
}

// Static index that filters in place; without scripting every entry stays visible.
const search=document.querySelector('[data-search]');
if(search){
  const input=search.querySelector('input[type=search]'),items=[...search.querySelectorAll('[data-search-item]')],empty=search.querySelector('[data-search-empty]');
  const filter=()=>{const query=input.value.trim().toLowerCase();let shown=0;for(const item of items){const match=!query||item.dataset.searchItem.includes(query);item.hidden=!match;if(match)shown++;}if(empty)empty.hidden=shown>0;};
  input.addEventListener('input',filter);
  const initial=new URLSearchParams(location.search).get('q');if(initial){input.value=initial;filter();}
}

// The calendar ships baked into the release; refresh it from the cached live
// endpoint so it never trails recent commits. Any failure keeps the baked copy.
const githubCalendar=document.querySelector('[data-github-calendar]');
if(githubCalendar){
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),8000);
  Promise.all([import('./calendar.mjs'),fetch('/api/github-activity/',{headers:{accept:'application/json'},signal:controller.signal}).then(response=>response.ok?response.json():null)])
    .then(([{calendarHtml,isActivity},activity])=>{
      if(!isActivity(activity)||activity.username.toLowerCase()!==githubCalendar.dataset.username.toLowerCase())return;
      if(Date.parse(activity.fetchedAt)<=(Date.parse(githubCalendar.dataset.fetchedAt)||0))return;
      githubCalendar.innerHTML=calendarHtml(activity);githubCalendar.dataset.fetchedAt=activity.fetchedAt;
    })
    .catch(()=>{})
    .finally(()=>clearTimeout(timer));
}
