const $ = s => document.querySelector(s);
const app = $('#app');
const LETTERS = ['①','②','③','④'];
const state = { grammar:{}, passages:[], selected:new Set(), session:null };
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuffle = source => { const a=[...source]; for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; };
const grammars = () => Object.entries(state.grammar).sort((a,b)=>(a[1].order||0)-(b[1].order||0));
const passageFor = id => state.passages.find(p=>p.id===id)?.text || '（本文データなし）';
async function load(){
  const [grammar,passages]=await Promise.all([
    fetch('data/grammar.json').then(check), fetch('data/passages.json').then(check)
  ]);
  state.grammar=grammar; state.passages=passages; renderHome();
}
async function check(response){if(!response.ok)throw new Error(`HTTP ${response.status}: ${response.url}`);return response.json();}
function renderHome(){
  state.session=null;
  const entries=grammars();
  const total=entries.reduce((n,[id])=>n+(state.selected.has(id)?1:0),0);
  const volumes=[...new Set(entries.map(([,g])=>g.volume).filter(Boolean))];
  app.innerHTML=`
    <header class="hero"><div class="hero-left"><div class="season">N3</div><div><p>CHẶNG 1 · TẬP 1–${volumes.length||1}</p><h1>Danh sách ngữ pháp</h1><div class="sub">${entries.length} mẫu ngữ pháp · mỗi mẫu có bộ câu hỏi riêng</div></div></div><div class="count">Đã chọn: <b>${total}</b> / ${entries.length}</div></header>
    <div class="toolbar"><div class="toolbar-left"><span class="muted">Chọn một mẫu để luyện riêng, hoặc chọn nhiều mẫu để tạo đề.</span></div><div class="toolbar-right"><button class="btn secondary" id="clear">Bỏ chọn</button><button class="btn" id="selected" ${total?'':'disabled'}>Luyện mục đã chọn (${total})</button><button class="btn" id="mixed">Luyện tổng hợp tất cả</button></div></div>
    <section class="grid">${entries.map(([id,g])=>cardHTML(id,g)).join('')}</section>
    <p class="muted" style="text-align:center;margin:28px 0">Dữ liệu ngữ pháp và câu hỏi được lưu tách riêng trong thư mục <code>data/</code>.</p>`;
  app.querySelectorAll('[data-open]').forEach(el=>el.addEventListener('click',e=>{if(e.target.closest('label'))return;start([el.dataset.open],false)}));
  app.querySelectorAll('[data-select]').forEach(el=>el.addEventListener('change',()=>{const id=el.dataset.select;el.checked?state.selected.add(id):state.selected.delete(id);renderHome()}));
  $('#clear').onclick=()=>{state.selected.clear();renderHome()};
  $('#selected').onclick=()=>start([...state.selected],true);
  $('#mixed').onclick=()=>start(entries.map(([id])=>id),true);
}
function cardHTML(id,g){return `<article class="grammar-card" data-open="${esc(id)}"><div class="card-top"><label><input type="checkbox" data-select="${esc(id)}" ${state.selected.has(id)?'checked':''} aria-label="Chọn ${esc(g.name)}"><span></span></label><span>${esc(g.set||'Chưa xếp tập')}</span></div><h3 class="grammar-name">${esc(g.name)}</h3><p class="meaning">${esc(g.meaning)}</p><div class="formation">${esc(g.formation)}</div>${g.example?`<div class="example">${esc(g.example)}</div>`:''}${g.exampleTranslation?`<div class="translation">${esc(g.exampleTranslation)}</div>`:''}</article>`;}
async function start(ids,randomize){
  try{
    const results=await Promise.all(ids.map(id=>fetch(`data/questions/${encodeURIComponent(id)}.json`).then(check).then(qs=>qs.map(q=>({...q,grammarId:id})))));
    let questions=results.flat();
    if(randomize)questions=shuffle(questions);else questions=shuffle(questions);
    if(!questions.length){alert('Mẫu ngữ pháp này chưa có câu hỏi. Hãy thêm câu hỏi vào file JSON tương ứng.');return;}
    state.session={ids,questions,index:0,answers:questions.map(()=>null),graded:false}; renderQuestion();
  }catch(error){alert(`Không tải được bộ câu hỏi: ${error.message}`)}
}
function renderQuestion(){
  const s=state.session,q=s.questions[s.index],g=state.grammar[q.grammarId],chosen=s.answers[s.index],done=chosen!==null;
  const right=q.type===2?q.answerParts[q.starIndex??2]:q.answer;
  let prompt='';
  if(q.type===2){prompt=`${esc(q.prefix||'')}${(q.parts||[]).map((part,i)=>i===(q.starIndex??2)?'（ ★ ）':'（　）').join('')}。`;}
  else if(q.type===3){prompt=esc(passageFor(q.passageId)).replace(/（(\d)）/g,(m,n)=>+n===q.blankNumber?'<b>（ ★ ）</b>':m);}
  else prompt=esc(q.prompt||'');
  const opts=shuffle(q.type===2?q.parts:q.options);
  // Keep option order stable while revisiting the same question.
  if(!q._opts)q._opts=opts;
  const options=q._opts;
  app.innerHTML=`<header class="hero"><div><p>LUYỆN NGỮ PHÁP · ${esc(g.name)}</p><h1>${esc(g.meaning)}</h1></div><div class="count">Câu ${s.index+1} / ${s.questions.length}</div></header>
    <div class="progress"><span style="width:${(s.index+1)/s.questions.length*100}%"></span></div>
    <section class="panel"><div class="row"><span class="pill">${q.type===1?'問題1 · 文の文法':q.type===2?'問題2 · 文の組み立て':'問題3 · 文章の文法'}</span><button class="back" id="back">← Danh sách ngữ pháp</button></div><div class="question">${prompt}</div><div class="options">${options.map((o,i)=>{let cls='option';if(done&&o===right)cls+=' correct';else if(done&&o===chosen)cls+=' wrong';return `<button class="${cls}" data-answer="${esc(o)}" ${done?'disabled':''}>${LETTERS[i]||'•'} ${esc(o)}</button>`}).join('')}</div>${done?`<div class="notice ${chosen===right?'ok':'ng'}">${chosen===right?'Chính xác!':'Chưa đúng. Đáp án: '+esc(right)}</div><div class="explain"><b>${esc(g.name)}</b><p>${esc(g.meaning)}</p><p><b>Cách kết hợp:</b> ${esc(g.formation)}</p><p>${esc(q.explanation||'')}</p>${q.wrongExplanation?`<p>${esc(q.wrongExplanation)}</p>`:''}<p>${esc(q.translation||'')}</p></div>`:''}</section>
    <div class="row"><span class="muted">${s.ids.length===1?'Luyện riêng một mẫu ngữ pháp':'Đề luyện tổng hợp'}</span><button class="btn" id="next" ${done?'':'disabled'}>${s.index===s.questions.length-1?'Xem kết quả':'Câu tiếp →'}</button></div>`;
  $('#back').onclick=renderHome;
  app.querySelectorAll('[data-answer]').forEach(btn=>btn.onclick=()=>{s.answers[s.index]=btn.dataset.answer;renderQuestion()});
  $('#next').onclick=()=>{if(s.index<s.questions.length-1){s.index++;renderQuestion()}else renderResult()};
}
function renderResult(){
  const s=state.session;let correct=0;
  const rows=s.questions.map((q,i)=>{const answer=q.type===2?q.answerParts[q.starIndex??2]:q.answer;const ok=s.answers[i]===answer;if(ok)correct++;return `<div class="option ${ok?'correct':'wrong'}" style="margin:8px 0"><b>${ok?'✓':'✗'} ${esc(state.grammar[q.grammarId].name)}</b><div>${esc(q.prompt||q.prefix||passageFor(q.passageId))}</div><div class="muted">Đáp án: ${esc(answer)}</div></div>`}).join('');
  app.innerHTML=`<header class="hero"><div><p>HOÀN THÀNH</p><h1>Kết quả luyện tập</h1><div class="sub">${correct} / ${s.questions.length} câu đúng · ${Math.round(correct/s.questions.length*100)}%</div></div></header><section class="panel"><div class="row"><h2>Chi tiết câu trả lời</h2><button class="btn" id="home">Về danh sách ngữ pháp</button></div>${rows}</section>`;
  $('#home').onclick=renderHome;
}
load().catch(error=>{app.innerHTML=`<section class="panel"><h1>Không tải được dữ liệu</h1><p>${esc(error.message)}</p><p>Hãy chạy ứng dụng bằng local server: <code>python -m http.server 8000</code>, sau đó mở <code>http://localhost:8000</code>.</p></section>`});
