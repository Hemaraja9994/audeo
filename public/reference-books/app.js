(function(){
'use strict';
var I=window.RB_INDEX, main=document.getElementById('main'), L=['A','B','C','D'], timer=null, S=null;
var KEY='audeo-refbooks-v1';
function load(){try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return {}}}
function save(o){try{localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}}
var P=load(); P.best=P.best||{}; P.wrong=P.wrong||{};
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function book(id){return I.books.filter(function(b){return b.id===id})[0]}
function bookOf(qid){return I.codes[qid.split('-')[1]]}
function subj(m){return I.subjects.filter(function(s){return s.mock===m})[0]}
function need(ids,cb){
  var left=ids.filter(function(i){return !(window.RB_DATA&&window.RB_DATA[i])}), n=left.length;
  if(!n){cb();return}
  main.innerHTML='<p>Loading questions…</p>';
  left.forEach(function(i){var s=document.createElement('script');s.src='./data/'+i+'.js?v=2';
    s.onload=function(){if(--n===0)cb()};
    s.onerror=function(){main.innerHTML='<h1>Questions could not be loaded</h1><p>Check your connection and <a href="" onclick="location.reload();return false">reload the page</a>.</p>'};
    document.body.appendChild(s)});
}
function find(id){var d=window.RB_DATA[bookOf(id)];for(var i=0;i<d.length;i++)if(d[i].id===id)return d[i]}
function show(h,title){main.innerHTML=h;document.title=(title?title+' — ':'')+'Reference Book Series — Audeo';window.scrollTo(0,0);main.focus({preventScroll:true})}
function best(k){var b=P.best[k];return b?'Best score: '+b.s+'/'+b.n:'Not attempted yet'}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function mins(n){return Math.ceil(n*1.2/5)*5}
function crumb(x){return '<p class="crumb noprint"><a href="#/">Reference books</a>'+(x||'')+'</p>'}

function cards(sid){return '<div class="grid">'+I.books.filter(function(b){return b.s===sid}).map(function(b){return '<section class="card book" style="--bk:'+b.colour+'"><h3>'+esc(b.title)+'</h3><p class="mut">'+esc(b.authors)+'<br>'+esc(b.edition)+'</p><p>'+b.n+' MCQs · '+b.tests.length+(b.tests.length>1?' tests':' test')+'</p><a class="btn" href="#/book/'+b.id+'">Select this book</a></section>'}).join('')+'</div>'}
function home(){
  var w=Object.keys(P.wrong).filter(bookOf).length;
  show('<h1>Prepare from the book you are reading</h1><p class="lead">'+I.total+' difficult and very difficult MCQs in '+(['no','one','two','three','four','five','six','seven','eight','nine'][I.subjects.length]||I.subjects.length)+(I.subjects.length===1?' subject':' subjects')+'. Practise a chapter with instant answers, or sit a timed test and see the key at the end.</p>'+
  '<p class="row noprint">'+I.subjects.map(function(s){return '<a class="btn alt" href="#/subject/'+s.id+'">'+esc(s.title)+' ('+s.total+')</a>'}).join('')+'</p>'+
  I.subjects.map(function(s){return '<h2>'+esc(s.title)+'</h2><p class="lead">'+esc(s.lead)+' '+s.total+' MCQs.</p>'+cards(s.id)}).join('')+
  '<h2>Mock papers</h2><p class="lead">Papers of 100 questions for each subject. No question is repeated between the papers of a subject.</p><a class="btn alt" href="#/mocks">See mock papers</a>'+
  (w?'<h2>Your mistakes</h2><p>'+w+' question'+(w>1?'s':'')+' answered wrongly and not yet corrected.</p><a class="btn alt" href="#/mistakes">Practise my mistakes</a>':''));
}
function mockCards(s){return '<div class="tests">'+s.papers.map(function(t,i){var k=s.mock+'-'+(i+1);return '<div class="card"><h3>Mock paper '+(i+1)+'</h3><p class="mut">'+t.length+' questions · '+mins(t.length)+' minutes</p><p class="mut">'+best(k)+'</p><a class="btn" href="#/test/'+s.mock+'/'+(i+1)+'" aria-label="Open '+esc(s.title)+' mock paper '+(i+1)+'">Open paper '+(i+1)+'</a></div>'}).join('')+'</div>'}
function subjectPage(id){var s=I.subjects.filter(function(x){return x.id===id})[0];if(!s)return home();
  show(crumb()+'<h1>'+esc(s.title)+'</h1><p class="lead">'+esc(s.lead)+' '+s.total+' MCQs.</p>'+cards(id)+'<h2>Mock papers</h2>'+mockCards(s),s.title)}
function bookPage(id){
  var b=book(id); if(!b)return home();
  var ch=Object.keys(b.ch);
  show(crumb()+'<h1>'+esc(b.title)+'</h1><p class="lead">'+esc(b.authors)+'. '+esc(b.edition)+'. '+b.n+' MCQs.</p>'+
  '<h2>Practise with instant answers</h2><form class="set card" id="pf"><label class="f">Chapter<select name="c"><option value="">All chapters ('+b.n+')</option>'+ch.map(function(c){return '<option value="'+c+'">'+c+'. '+esc(b.ch[c])+' ('+b.chn[c]+')</option>'}).join('')+'</select></label>'+
  '<label class="f">Difficulty<select name="d"><option value="">Difficult and very difficult</option><option>Difficult</option><option>Very difficult</option></select></label>'+
  '<label class="f">Number of questions<select name="n"><option>10</option><option selected>20</option><option>50</option><option value="999">All</option></select></label>'+
  '<button class="btn">Start practice</button></form>'+
  '<h2>Test series</h2><div class="tests">'+b.tests.map(function(t,i){return '<div class="card"><h3>Test '+(i+1)+'</h3><p class="mut">'+t.length+' questions · '+mins(t.length)+' minutes</p><p class="mut">'+best(id+'-'+(i+1))+'</p><a class="btn" href="#/test/'+id+'/'+(i+1)+'">Open test '+(i+1)+'</a></div>'}).join('')+'</div>'+
  '<h2>Answer key</h2><p>All questions of this book with answers, explanations and references.</p><a class="btn alt" href="#/key/'+id+'">Open answer key</a><p class="mut" style="margin-top:22px">Source: '+esc(b.cite)+'</p>',b.short);
  document.getElementById('pf').onsubmit=function(e){e.preventDefault();var f=this;need([id],function(){
    var q=window.RB_DATA[id].filter(function(x){return(!f.c.value||x.c==f.c.value)&&(!f.d.value||x.d===f.d.value)});
    if(!q.length){return bookPage(id)}
    run({mode:'practice',title:b.short+(f.c.value?': Chapter '+f.c.value:': Practice'),back:'#/book/'+id,qs:shuffle(q).slice(0,+f.n.value)})})};
}
function mocks(){show(crumb()+'<h1>Mock papers</h1><p class="lead">Each paper has 100 questions drawn from all the books of one subject, to be completed in 120 minutes.</p>'+I.subjects.map(function(s){return '<h2>'+esc(s.title)+'</h2>'+mockCards(s)}).join(''),'Mock papers')}
function testIntro(id,n){
  var g=subj(id), b=g?null:book(id), t=g?g.papers[n-1]:(b&&b.tests[n-1]); if(!t)return home();
  var name=g?g.title+': Mock paper '+n:b.short+': Test '+n, back=g?'#/mocks':'#/book/'+id;
  show(crumb(' / <a href="'+back+'">'+(g?'Mock papers':esc(b.short))+'</a>')+'<h1>'+esc(name)+'</h1><p class="lead">'+t.length+' questions in '+mins(t.length)+' minutes. One mark for each correct answer and no negative marking. You may move between questions and mark any for review. The answer key appears after you submit.</p><p class="note">The timer starts when you press the button, and the test is submitted automatically when time ends. Leaving or reloading the page ends the attempt.</p><button class="btn" id="go">Start test</button>',name);
  document.getElementById('go').onclick=function(){var ids={};t.forEach(function(x){ids[bookOf(x)]=1});need(Object.keys(ids),function(){
    run({mode:'test',key:id+'-'+n,title:name,back:back,qs:t.map(find),end:Date.now()+mins(t.length)*60000})})};
}
function mistakes(){var ids=Object.keys(P.wrong).filter(bookOf);if(!ids.length){show(crumb()+'<h1>No mistakes to practise</h1><p>Questions you answer wrongly will be collected here.</p>','Mistakes');return}
  var bs={};ids.forEach(function(x){bs[bookOf(x)]=1});need(Object.keys(bs),function(){run({mode:'practice',title:'My mistakes',back:'#/',qs:shuffle(ids.map(find).filter(Boolean))})})}
function run(o){S=o;S.i=0;S.ans={};S.mark={};clearInterval(timer);if(S.mode==='test')timer=setInterval(tick,500);draw(true)}
function tick(){var el=document.getElementById('tm'),r=Math.max(0,Math.round((S.end-Date.now())/1000));if(el){el.textContent=Math.floor(r/60)+':'+('0'+r%60).slice(-2);el.className='time'+(r<120?' low':'')}if(r<=0)finish()}
function optHtml(q,sel,rev,dis){return q.o.map(function(t,k){var c='opt',g='';
  if(rev){if(k===q.a){c+=' good';g='Correct answer'}else if(k===sel){c+=' bad';g='Your answer'}}else if(k===sel)c+=' sel';
  return '<label class="'+c+'"><input type="radio" name="o" value="'+k+'"'+(k===sel?' checked':'')+(dis?' disabled':'')+'><b>'+L[k]+'</b><span>'+esc(t)+'</span>'+(g?'<span class="tag">'+g+'</span>':'')+'</label>'}).join('')}
function expl(q){return '<div class="exp"><p><strong>Answer: '+L[q.a]+'.</strong> '+esc(q.e)+'</p><p class="meta">'+esc(q.r)+' · '+q.d+' · '+q.b+' · '+q.k+'</p></div>'}
function record(q,ok){if(ok)delete P.wrong[q.id];else P.wrong[q.id]=1}
function draw(top){
  var q=S.qs[S.i],n=S.qs.length,sel=S.ans[q.id],pr=S.mode==='practice',done=pr&&sel!==undefined;
  var h='<div class="bar"><strong>'+esc(S.title)+'</strong><span>Question '+(S.i+1)+' of '+n+'</span>'+(pr?'<button class="btn alt" id="end">Finish</button>':'<span class="time" id="tm" aria-label="Time left"></span><button class="btn alt" id="end">Submit test</button>')+'</div>'+
  '<article class="q"><div class="meta">'+q.id+' · '+esc(q.t)+'</div><p class="stem" id="stem">'+esc(q.q)+'</p><fieldset class="opts" aria-labelledby="stem">'+optHtml(q,sel,done,done)+'</fieldset><div aria-live="polite">'+(done?expl(q):'')+'</div></article>'+
  '<div class="row" style="margin-top:16px"><button class="btn alt" id="prev"'+(S.i?'':' disabled')+'>Previous</button><button class="btn" id="next"'+(S.i<n-1?'':' disabled')+'>Next</button>'+(pr?'':'<button class="btn alt" id="mk">'+(S.mark[q.id]?'Remove review mark':'Mark for review')+'</button>'+(sel!==undefined?'<button class="btn alt" id="clr">Clear answer</button>':''))+'</div>'+
  '<div class="pal" aria-label="Question list">'+S.qs.map(function(x,i){return '<button data-i="'+i+'" aria-label="Question '+(i+1)+(S.ans[x.id]!==undefined?', answered':'')+(S.mark[x.id]?', marked':'')+'" class="'+(S.ans[x.id]!==undefined?'done ':'')+(S.mark[x.id]?'mark ':'')+(i===S.i?'cur':'')+'">'+(i+1)+'</button>'}).join('')+'</div><div id="cf"></div>';
  main.innerHTML=h; if(top)window.scrollTo(0,0); if(!pr)tick();
  main.querySelectorAll('.opt input').forEach(function(r){r.onchange=function(){S.ans[q.id]=+r.value;if(pr){record(q,+r.value===q.a);save(P)}draw();var x=main.querySelector('.opt input:checked');if(x&&!pr)x.focus();else if(pr)document.getElementById('next').focus({preventScroll:true})}});
  function go(i){S.i=i;draw(true)}
  document.getElementById('prev').onclick=function(){go(S.i-1)};document.getElementById('next').onclick=function(){go(S.i+1)};
  main.querySelectorAll('.pal button').forEach(function(b){b.onclick=function(){go(+b.dataset.i)}});
  var mk=document.getElementById('mk');if(mk)mk.onclick=function(){S.mark[q.id]=!S.mark[q.id];draw()};
  var cl=document.getElementById('clr');if(cl)cl.onclick=function(){delete S.ans[q.id];draw()};
  document.getElementById('end').onclick=function(){if(pr)return finish();
    var u=n-Object.keys(S.ans).length,c=document.getElementById('cf');
    c.innerHTML='<div class="note"><p>'+(u?u+' question'+(u>1?'s are':' is')+' unanswered. ':'All questions are answered. ')+'Submit now?</p><div class="row"><button class="btn" id="yes">Submit test</button><button class="btn alt" id="nope">Keep working</button></div></div>';
    c.scrollIntoView({block:'center'});document.getElementById('yes').focus();document.getElementById('yes').onclick=finish;document.getElementById('nope').onclick=function(){c.innerHTML=''}};
}
function finish(){
  clearInterval(timer);var pr=S.mode==='practice',list=pr?S.qs.filter(function(q){return S.ans[q.id]!==undefined}):S.qs,ok=0,by={};
  list.forEach(function(q){var r=S.ans[q.id]===q.a,b=book(bookOf(q.id)),k=b.id+'|'+q.c;by[k]=by[k]||[0,0];by[k][1]++;if(r){ok++;by[k][0]++}
    if(!pr&&S.ans[q.id]!==undefined)record(q,r)});
  if(S.key){var o=P.best[S.key];if(!o||ok>o.s)P.best[S.key]={s:ok,n:list.length}} save(P);
  if(!list.length){location.hash=S.back;S=null;return}
  var un=list.filter(function(q){return S.ans[q.id]===undefined}).length;
  var multi={};Object.keys(by).forEach(function(k){multi[k.split('|')[0]]=1});multi=Object.keys(multi).length>1;
  show('<h1>'+esc(S.title)+': result</h1><p class="score">'+ok+' / '+list.length+'</p><p class="lead">'+Math.round(ok/list.length*100)+'% correct. '+(un?un+' not answered.':'')+'</p><div class="row noprint"><a class="btn" href="'+S.back+'">Back</a><button class="btn alt" onclick="window.print()">Print or save as PDF</button></div>'+
  '<h2>Performance by chapter</h2><div class="tw"><table><thead><tr>'+(multi?'<th>Book</th>':'')+'<th>Chapter</th><th>Correct</th></tr></thead><tbody>'+Object.keys(by).sort(function(a,b){a=a.split('|');b=b.split('|');return a[0]<b[0]?-1:a[0]>b[0]?1:a[1]-b[1]}).map(function(k){var p=k.split('|'),b=book(p[0]);return '<tr>'+(multi?'<td>'+esc(b.short)+'</td>':'')+'<td>'+p[1]+'. '+esc(b.ch[p[1]])+'</td><td>'+by[k][0]+' of '+by[k][1]+'</td></tr>'}).join('')+'</tbody></table></div>'+
  '<h2>Answer key and explanations</h2>'+list.map(function(q,i){return '<article class="keyitem"><p class="meta">Question '+(i+1)+' · '+q.id+(S.ans[q.id]===undefined?' · Not answered':'')+'</p><p><strong>'+esc(q.q)+'</strong></p><div class="opts">'+optHtml(q,S.ans[q.id],true,true).replace(/name="o"/g,'name="r'+i+'"')+'</div>'+expl(q)+'</article>'}).join(''),S.title);
  S=null;
}
function key(id){var b=book(id);if(!b)return home();need([id],function(){
  function list(c){return window.RB_DATA[id].filter(function(q){return !c||q.c==c}).map(function(q){return '<article class="keyitem"><p class="meta">'+q.id+' · Chapter '+q.c+' · '+esc(q.t)+'</p><p><strong>'+esc(q.q)+'</strong></p>'+q.o.map(function(t,k){return '<p>'+L[k]+'. '+esc(t)+'</p>'}).join('')+expl(q)+'</article>'}).join('')}
  show(crumb(' / <a href="#/book/'+id+'">'+esc(b.short)+'</a>')+'<h1>Answer key: '+esc(b.short)+'</h1><p class="lead">Attempt the tests first. The key shows every answer.</p><div class="row noprint" style="margin-bottom:18px"><label class="f">Chapter<select id="kc"><option value="">All chapters</option>'+Object.keys(b.ch).map(function(c){return '<option value="'+c+'">'+c+'. '+esc(b.ch[c])+'</option>'}).join('')+'</select></label><button class="btn alt" onclick="window.print()" style="align-self:end">Print or save as PDF</button></div><div id="kl">'+list('')+'</div>','Answer key');
  document.getElementById('kc').onchange=function(){document.getElementById('kl').innerHTML=list(this.value)}})}
function route(){clearInterval(timer);S=null;var p=location.hash.replace(/^#\/?/,'').split('/');
  if(p[0]==='book')bookPage(p[1]);else if(p[0]==='subject')subjectPage(p[1]);else if(p[0]==='mocks')mocks();else if(p[0]==='test')testIntro(p[1],+p[2]);else if(p[0]==='key')key(p[1]);else if(p[0]==='mistakes')mistakes();else home()}
window.addEventListener('hashchange',route);
window.addEventListener('beforeunload',function(e){if(S&&S.mode==='test'&&Object.keys(S.ans).length){e.preventDefault();e.returnValue=''}});
route();
})();
