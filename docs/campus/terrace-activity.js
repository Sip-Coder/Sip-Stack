// Let the student hear the consequence of each choice and try again
// without closing the table conversation.
export function decision(question,options){
  return (panel,redraw)=>{
    const prompt=document.createElement('p'),result=document.createElement('p');
    prompt.className='terrace-question';
    prompt.textContent=question;
    result.setAttribute('role','status');
    panel.append(prompt);
    for(const [label,explain] of options){
      const button=document.createElement('button');
      button.type='button';button.textContent=label;
      button.onclick=()=>{
        result.textContent=explain;
        result.scrollIntoView({block:'nearest'});
        for(const b of panel.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b===button));
        redraw();
      };
      panel.append(button);
    }
    panel.append(result);
  };
}
