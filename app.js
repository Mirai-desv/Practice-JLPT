const $ = s => document.querySelector(s);
const app = $('#app');
const LETTERS = ['①','②','③','④'];
const state = { grammar:{}, passages:[], questionCounts:{}, selected:new Set(), session:null, mixedQuestions:null, mixedSelected:new Set(), mixedCount:10 };
const esc = value => String(value ?? '').replace(/[&<>\"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',"'":'&#39;'}[c]));
// Furigana notation in JSON: 漢字《かんじ》 -> kanji with reading above it.
// Keep source text safe by escaping first, then generating only trusted ruby markup.
const jp = value => esc(value).replace(/([一-龯々ヶヵ]+)《([ぁ-ゖァ-ヺー]+)》/g, '<ruby>$1<rt>$2</rt></ruby>');
const shuffle = source => { const a=[...source]; for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; };
const grammars = () => Object.entries(state.grammar).sort((a,b)=>(a[1].order||0)-(b[1].order||0));
const passageFor = id => state.passages.find(p=>p.id===id)?.text || '（本文データなし）';
const questionFile = id => encodeURIComponent(id);
async function load(){
  const [grammar,passages,questionCounts]=await Promise.all([
    fetch('data/questions/grammar.json').then(check),
    fetch('data/questions/passages.json').then(check),
    fetch('data/questions/question_counts.json').then(check)
  ]);
  state.grammar=grammar;
  state.passages=passages;
  state.questionCounts=questionCounts;
  renderHome();
}
async function check(response){if(!response.ok)throw new Error(`HTTP ${response.status}: ${response.url}`);return response.json();}
function renderHome(){
  state.session=null;
  app.innerHTML=`
    <section class="home-page">
      <div class="home-brand">
        <div class="home-mark">N3</div>
        <p class="home-eyebrow">JAPANESE LEARNING</p>
        <h1>JLPT N3</h1>
        <p class="home-description">Chọn nội dung bạn muốn ôn tập hôm nay.</p>
      </div>
      <div class="home-navigation">
        <button class="home-card" id="go-grammar">
          <span class="home-card-icon">文</span>
          <span class="home-card-title">Grammar</span>
          <span class="home-card-description">Luyện tập ngữ pháp</span>
          <span class="home-card-arrow">→</span>
        </button>
        <button class="home-card" id="go-vocabulary">
          <span class="home-card-icon">語</span>
          <span class="home-card-title">Vocabulary</span>
          <span class="home-card-description">Từ vựng · Coming soon</span>
          <span class="home-card-arrow">→</span>
        </button>
        <a class="home-card" href="portal.html">
          <span class="home-card-icon">人</span>
          <span class="home-card-title">Tài khoản</span>
          <span class="home-card-description">Đăng nhập · Báo lỗi · Phản hồi</span>
          <span class="home-card-arrow">→</span>
        </a>
        <a class="home-card" href="admin.html">
          <span class="home-card-icon">管</span>
          <span class="home-card-title">Admin</span>
          <span class="home-card-description">Quản lý báo lỗi và phản hồi</span>
          <span class="home-card-arrow">→</span>
        </a>
      </div>
    </section>`;
  $('#go-grammar').onclick=renderGrammarPage;
  $('#go-vocabulary').onclick=renderVocabularyPage;
}
function renderVocabularyPage(){
  state.session=null;
  app.innerHTML=`
    <header class="hero">
      <button class="back" id="vocabulary-home">← Trang chủ</button>
      <div>
        <p>JLPT N3 · VOCABULARY</p>
        <h1>Từ vựng</h1>
        <div class="sub">Nội dung đang được chuẩn bị.</div>
      </div>
    </header>
    <section class="panel vocabulary-empty">
      <div class="vocabulary-empty-icon">語</div>
      <h2>Coming soon</h2>
      <p class="muted">Phần luyện tập từ vựng sẽ được cập nhật sau.</p>
    </section>`;
  $('#vocabulary-home').onclick=renderHome;
}
function renderGrammarPage(){
  state.session=null;
  const entries=grammars();
  const total=entries.reduce((n,[id])=>n+(state.selected.has(id)?1:0),0);
  const volumes=[...new Set(entries.map(([,g])=>g.volume).filter(Boolean))];
  app.innerHTML=`
    <header class="hero"><button class="back" id="grammar-home">⌂ Trang chủ</button><div class="hero-left"><div class="season">N3</div><div><p>CHẶNG 1 · TẬP 1–${volumes.length||1}</p><h1>Danh sách ngữ pháp</h1><div class="sub">${entries.length} mẫu ngữ pháp · mỗi mẫu có bộ câu hỏi riêng</div></div></div><div class="count">Đã chọn: <b>${total}</b> / ${entries.length}</div></header>
    <div class="toolbar"><div class="toolbar-left"><span class="muted">Chọn một mẫu để luyện riêng, hoặc chọn nhiều mẫu để tạo đề.</span></div><div class="toolbar-right"><button class="btn secondary" id="clear">Bỏ chọn</button><button class="btn" id="selected" ${total?'':'disabled'}>Luyện mục đã chọn (${total})</button><button class="btn" id="mixed">Luyện tổng hợp tất cả</button><button class="btn secondary" id="mixed-custom">Luyện trộn cấu trúc</button></div></div>
    <section class="grid">${entries.map(([id,g])=>cardHTML(id,g)).join('')}</section>
    <p class="muted" style="text-align:center;margin:28px 0">Dữ liệu ngữ pháp và câu hỏi được lưu tách riêng trong thư mục <code>data/</code>.</p>`;
  $('#grammar-home').onclick=renderHome;
  app.querySelectorAll('[data-open]').forEach(el=>el.addEventListener('click',e=>{if(e.target.closest('label'))return;start([el.dataset.open],false)}));
  app.querySelectorAll('[data-select]').forEach(el=>el.addEventListener('change',()=>{const id=el.dataset.select;el.checked?state.selected.add(id):state.selected.delete(id);renderGrammarPage()}));
  $('#clear').onclick=()=>{state.selected.clear();renderGrammarPage()};
  $('#selected').onclick=()=>start([...state.selected],true);
  $('#mixed').onclick=()=>start(entries.map(([id])=>id),true);
  $('#mixed-custom').onclick=renderMixedSetup;
}
async function loadMixedQuestions(){
  if(state.mixedQuestions) return state.mixedQuestions;
  const ids=grammars().map(([id])=>id);
  let dedicatedMixed=[];
  try {
    dedicatedMixed=await fetch('data/questions/mixed_questions.json').then(check);
  } catch(error) {
    if(!error.message.includes('404')) throw error;
  }
  const results=await Promise.all(ids.map(async id=>{
    try{return await fetch(`data/questions/${questionFile(id)}.json`).then(check)}
    catch(error){if(error.message.includes('404'))return [];throw error;}
  }));
  const byId=new Map();
  dedicatedMixed.forEach(q=>{
    if(!q || !q.id) return;
    const grammarIds=[...new Set((q.grammarIds||[]).filter(id=>state.grammar[id]))];
    if(grammarIds.length<2) return;
    if(q.type===3 && !state.passages.some(p=>p.id===q.passageId && p.text)) return;
    byId.set(q.id,{...q,grammarId:grammarIds[0],grammarIds,_sourceFile:'mixed_questions.json'});
  });
  results.forEach((questions,index)=>questions.forEach(q=>{
    if(!q || !q.id) return;
    // Passage questions need their source text; skip them while passages.json is empty/incomplete.
    if(q.type===3 && !state.passages.some(p=>p.id===q.passageId && p.text)) return;
    const grammarIds=[...new Set([...(q.grammarIds||[]),q.grammarId||ids[index]].filter(id=>state.grammar[id]))];
    if(!grammarIds.length)return;
    const old=byId.get(q.id);
    if(old){old.grammarIds=[...new Set([...old.grammarIds,...grammarIds])];}
    else byId.set(q.id,{...q,grammarId:grammarIds[0],grammarIds,_sourceFile:`${ids[index]}.json`});
  }));
  state.mixedQuestions=[...byId.values()];
  return state.mixedQuestions;
}
function mixedEligibleQuestions(){
  const selected=state.mixedSelected;
  if(!selected.size)return [];
  return (state.mixedQuestions||[]).filter(q=>{
    const ids=q.grammarIds||[q.grammarId];
    return ids.length>0 && ids.every(id=>selected.has(id));
  });
}
async function renderMixedSetup(){
  state.session=null;
  app.innerHTML=`<header class="hero"><div class="hero-nav"><button class="back" id="mixed-back">← Ngữ pháp</button><button class="back" id="mixed-home">⌂ Trang chủ</button></div><div><p>LUYỆN TẬP TÙY CHỌN</p><h1>Luyện trộn cấu trúc ngữ pháp</h1><div class="sub">Chọn các cấu trúc muốn ôn tập. Chỉ những câu có toàn bộ cấu trúc được chọn mới xuất hiện.</div></div></header><section class="panel"><div class="row"><h2>1. Chọn cấu trúc ngữ pháp</h2><div class="toolbar-right"><button class="btn secondary" id="select-all-grammar">Chọn tất cả</button><button class="btn secondary" id="clear-grammar">Bỏ chọn</button></div></div><input id="grammar-search" class="grammar-search" type="search" placeholder="Tìm cấu trúc ngữ pháp..."/><div id="mixed-grammar-list" class="mixed-grammar-list"><p class="muted">Đang tải dữ liệu câu hỏi…</p></div><p class="muted mixed-data-note">Chỉ sử dụng câu hỏi đã được phân loại cấu trúc ngữ pháp. Các câu chưa phân loại hoặc đang chờ kiểm tra sẽ không được đưa vào đề để tránh gán nhầm.</p></section><section class="panel"><div class="row"><h2>2. Chọn số lượng câu hỏi</h2><div class="available-count" id="available-count">Đang tính số câu…</div></div><div class="count-options" id="count-options"></div><p class="muted" id="count-hint">Chọn cấu trúc ngữ pháp để xem số câu có thể luyện.</p></section><div class="mixed-footer"><button class="btn" id="start-mixed" disabled>Bắt đầu luyện tập</button></div>`;
  $('#mixed-back').onclick=renderGrammarPage;
  $('#mixed-home').onclick=renderHome;
  try{await loadMixedQuestions();}catch(error){$('#mixed-grammar-list').innerHTML=`<p class="muted">Không tải được dữ liệu câu hỏi: ${esc(error.message)}</p>`;return;}
  const renderList=()=>{
    const term=$('#grammar-search').value.trim().toLocaleLowerCase();
    const entries=grammars().filter(([id,g])=>(g.name+' '+g.meaning+' '+id).toLocaleLowerCase().includes(term));
    $('#mixed-grammar-list').innerHTML=entries.map(([id,g])=>`<label class="mixed-grammar-item"><input type="checkbox" data-mixed-grammar="${esc(id)}" ${state.mixedSelected.has(id)?'checked':''}><span><b>${jp(g.name)}</b><small>${esc(g.meaning||'')}</small></span></label>`).join('')||'<p class="muted">Không tìm thấy cấu trúc phù hợp.</p>';
    app.querySelectorAll('[data-mixed-grammar]').forEach(input=>input.onchange=()=>{input.checked?state.mixedSelected.add(input.dataset.mixedGrammar):state.mixedSelected.delete(input.dataset.mixedGrammar);updateMixedCount();});
  };
  const updateMixedCount=()=>{
    const eligible=mixedEligibleQuestions();
    $('#available-count').textContent=`${eligible.length} câu khả dụng`;
    $('#count-options').innerHTML=[5,10,20,50].map(n=>`<button class="count-option ${state.mixedCount===n?'active':''}" data-count="${n}" ${eligible.length<n?'disabled':''}>${n} câu</button>`).join('');
    app.querySelectorAll('[data-count]').forEach(btn=>btn.onclick=()=>{state.mixedCount=Number(btn.dataset.count);updateMixedCount();});
    const selectedCount=[5,10,20,50].filter(n=>eligible.length>=n).length;
    $('#count-hint').textContent=eligible.length?`${eligible.length} câu phù hợp với ${state.mixedSelected.size} cấu trúc đã chọn. ${selectedCount? 'Các mức không đủ câu đã được khóa.':''}`:'Chưa có câu phù hợp. Hãy chọn cấu trúc có dữ liệu bài tập.';
    $('#start-mixed').disabled=eligible.length<state.mixedCount;
    $('#start-mixed').textContent=eligible.length>=state.mixedCount?`Bắt đầu luyện ${state.mixedCount} câu`:'Chưa đủ câu hỏi để bắt đầu';
  };
  $('#grammar-search').oninput=renderList;
  $('#select-all-grammar').onclick=()=>{grammars().forEach(([id])=>state.mixedSelected.add(id));renderList();updateMixedCount();};
  $('#clear-grammar').onclick=()=>{state.mixedSelected.clear();renderList();updateMixedCount();};
  $('#start-mixed').onclick=()=>{const pool=shuffle(mixedEligibleQuestions());const questions=pool.slice(0,state.mixedCount);state.session={ids:[...state.mixedSelected],questions,index:0,answers:questions.map(()=>null),graded:false,mixed:true};renderQuestion();};
  renderList();updateMixedCount();
}
function cardHTML(id,g){const count=state.questionCounts[id]||0;return `<article class="grammar-card" data-open="${esc(id)}"><div class="card-top"><label><input type="checkbox" data-select="${esc(id)}" ${state.selected.has(id)?'checked':''} aria-label="Chọn ${esc(g.name)}"><span></span></label><span class="card-meta"><span>${esc(g.category||'Ngữ pháp N3')}</span><span class="question-count">${count} câu hỏi</span></span></div><h3 class="grammar-name">${jp(g.name)}</h3><p class="meaning">${esc(g.meaning)}</p><div class="formation">${esc(g.formation||g.description||'')}</div>${g.example?`<div class="example">${jp(g.example)}</div>`:''}${g.exampleTranslation?`<div class="translation">${esc(g.exampleTranslation)}</div>`:''}</article>`;}
async function start(ids,randomize){
  try{
    const results=await Promise.all(ids.map(id=>fetch(`data/questions/${questionFile(id)}.json`).then(check).then(qs=>qs.map(q=>({...q,grammarId:id,_sourceFile:`${id}.json`})))));
    let questions=results.flat();
    if(randomize)questions=shuffle(questions);else questions=shuffle(questions);
    if(!questions.length){alert('Mẫu ngữ pháp này chưa có câu hỏi. Hãy thêm câu hỏi vào file JSON tương ứng.');return;}
    state.session={ids,questions,index:0,answers:questions.map(()=>null),graded:false}; renderQuestion();
  }catch(error){alert(`Không tải được bộ câu hỏi: ${error.message}`)}
}

function renderQuestion(){
  const s = state.session;
  const q = s.questions[s.index];
  const qGrammarIds=q.grammarIds||[q.grammarId];
  const g = state.grammar[qGrammarIds[0]] || {name:'Luyện tổng hợp',meaning:''};
  const grammarNames=qGrammarIds.map(id=>state.grammar[id]?.name).filter(Boolean);
  const chosen = s.answers[s.index];
  const done = chosen !== null;

  const right = q.type === 2
    ? q.answerParts[q.starIndex ?? 2]
    : q.answer;

  let prompt = '';

  if(q.type === 2){
    prompt = `${jp(q.prefix || '')}${
      (q.parts || []).map((part, i) =>
        i === (q.starIndex ?? 2) ? '（ ★ ）' : '（　）'
      ).join('')
    }。`;
  }
  else if(q.type === 3){
    prompt = jp(passageFor(q.passageId)).replace(
      /（(\d)）/g,
      (m, n) => +n === q.blankNumber
        ? '<b>（ ★ ）</b>'
        : m
    );
  }
  else {
    prompt = jp(q.prompt || '');
  }

  const opts = shuffle(q.type === 2 ? q.parts : q.options);

  if(!q._opts) q._opts = opts;

  const options = q._opts;

  app.innerHTML = `
    <header class="hero">
      <div class="hero-nav"><button class="back" id="back">← Ngữ pháp</button><button class="back" id="question-home">⌂ Trang chủ</button></div>
      <div>
        <div class="eyebrow">${esc(g.name)}</div>
        <h1>${esc(g.meaning)}</h1>
      </div>
    </header>

    <main class="practice">
      <div class="question-toolbar">
        <span class="question-counter">Câu ${s.index + 1}/${s.questions.length}</span>
        <button type="button" class="question-report-trigger" id="report-current-question" aria-label="Báo lỗi câu hỏi này">⚑ Báo lỗi câu này</button>
      </div>

      <div class="question">
        <div class="question-prompt">${prompt}</div>

        <div class="options">
          ${options.map((option, i) => `
            <button
              class="option ${
                done
                  ? option === right
                    ? 'correct'
                    : option === chosen
                      ? 'wrong'
                      : ''
                  : ''
              }"
              data-option="${esc(option)}"
              ${done ? 'disabled' : ''}
            >
              <span>${LETTERS[i]}</span>
              ${jp(option)}
            </button>
          `).join('')}
        </div>

        ${done ? `
          <div class="notice ${chosen === right ? 'ok' : 'ng'}">
            ${
              chosen === right
                ? 'Chính xác!'
                : 'Chưa đúng. Đáp án: ' + jp(right)
            }
          </div>

          <div class="explain">
            ${q.meaning ? `
              <div class="question-meaning">
                <b>Nghĩa</b>
                <p>${esc(q.meaning)}</p>
              </div>
            ` : ''}

            ${q.explanation ? `
              <div class="question-explanation">
                <b>Giải thích</b>
                <p>${jp(q.explanation)}</p>
              </div>
            ` : ''}
          </div>
        ` : ''}

        <div class="actions">
          ${
            done
              ? '<button id="next">Câu tiếp theo →</button>'
              : ''
          }
        </div>
      </div>
    </main>
  `;

  $('#back').onclick = renderGrammarPage;
  $('#question-home').onclick = renderHome;
  $('#report-current-question').onclick = () => openQuestionReport(q, {
    grammarId: qGrammarIds[0] || q.grammarId || '',
    grammarName: grammarNames.join(' · ') || g.name || '',
    questionIndex: s.index + 1,
    totalQuestions: s.questions.length
  });

  if(!done){
    app.querySelectorAll('.option').forEach(button => {
      button.onclick = () => {
        const answer = button.dataset.option;
        s.answers[s.index] = answer;
        renderQuestion();
      };
    });
  }
  else {
    $('#next').onclick = () => {
      s.index++;

      if(s.index >= s.questions.length){
        renderResult();
      }
      else {
        renderQuestion();
      }
    };
  }
}
async function openQuestionReport(question, context){
  // Load the report service only when a learner actually opens the report form.
  const existing = document.getElementById('question-report-modal');
  existing?.remove();
  const questionId = String(question.id ?? '').trim();
  const questionLabel = questionId || `Câu ${context.questionIndex}`;
  const locationText = [
    `grammar=${context.grammarId || 'mixed'}`,
    `question=${questionLabel}`,
    `index=${context.questionIndex}/${context.totalQuestions}`
  ].join(' | ');
  const snapshot = {
    question_id: questionId || null,
    question_type: question.type ?? null,
    grammar_id: context.grammarId || null,
    grammar_name: context.grammarName || null,
    question_index: context.questionIndex,
    prompt: question.prompt ?? null,
    prefix: question.prefix ?? null,
    parts: question.parts ?? null,
    options: question.options ?? null,
    answer: question.answer ?? null,
    answer_parts: question.answerParts ?? null,
    star_index: question.starIndex ?? null,
    meaning: question.meaning ?? null,
    explanation: question.explanation ?? null,
    passage_id: question.passageId ?? null,
    passage_text: question.passageId ? passageFor(question.passageId) : null
  };

  const modal = document.createElement('div');
  modal.id = 'question-report-modal';
  modal.className = 'question-report-overlay';
  modal.innerHTML = `
    <section class="question-report-dialog" role="dialog" aria-modal="true" aria-labelledby="question-report-title">
      <div class="question-report-heading">
        <div><p class="question-report-eyebrow">PRACTICE-JLPT · SUPPORT</p><h2 id="question-report-title">Báo lỗi câu hỏi</h2></div>
        <button type="button" class="question-report-close" aria-label="Đóng">×</button>
      </div>
      <p class="question-report-context">${esc(context.grammarName || 'Luyện tổng hợp')} · ${esc(questionLabel)} · Câu ${context.questionIndex}/${context.totalQuestions}</p>
      <p class="question-report-help">Mô tả vấn đề bạn gặp phải. Mã câu hỏi và nội dung câu hỏi sẽ được gửi kèm để Admin xác định chính xác.</p>
      <form id="question-report-form">
        <label for="question-report-message">Nội dung báo lỗi</label>
        <textarea id="question-report-message" name="message" minlength="5" maxlength="5000" rows="5" required placeholder="Ví dụ: Đáp án câu này có vẻ không chính xác…"></textarea>
        <p id="question-report-status" class="question-report-status" aria-live="polite"></p>
        <div class="question-report-actions"><button type="button" class="button-secondary question-report-cancel">Hủy</button><button type="submit" class="question-report-submit">Gửi báo lỗi</button></div>
      </form>
    </section>`;
  document.body.append(modal);
  const close = () => modal.remove();
  modal.querySelector('.question-report-close').onclick = close;
  modal.querySelector('.question-report-cancel').onclick = close;
  modal.addEventListener('click', event => { if(event.target === modal) close(); });
  modal.querySelector('#question-report-message').focus();

  modal.querySelector('#question-report-form').addEventListener('submit', async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const message = form.elements.message.value.trim();
    const status = modal.querySelector('#question-report-status');
    const submit = modal.querySelector('.question-report-submit');
    if(message.length < 5){ status.textContent = 'Vui lòng mô tả ít nhất 5 ký tự.'; status.dataset.type = 'error'; return; }
    submit.disabled = true;
    status.textContent = 'Đang gửi báo lỗi…';
    status.dataset.type = 'info';
    try {
      const { submitReport } = await import('./src/backend/reportService.js');
      await submitReport({
        report_type: 'question',
        message,
        page_url: window.location.href,
        location: locationText,
        file_name: question._sourceFile || (context.grammarId ? `${context.grammarId}.json` : 'mixed_questions.json'),
        grammar_id: context.grammarId,
        grammar_name: context.grammarName,
        question_id: questionId || questionLabel,
        content_snapshot: snapshot
      });
      status.textContent = 'Đã gửi báo lỗi thành công. Cảm ơn bạn đã giúp cải thiện bộ câu hỏi!';
      status.dataset.type = 'success';
      form.reset();
      setTimeout(() => modal.remove(), 1400);
    } catch(error) {
      status.textContent = error.message || 'Không thể gửi báo lỗi. Vui lòng thử lại.';
      status.dataset.type = 'error';
      if(/đăng nhập/i.test(status.textContent)){
        const link = document.createElement('a');
        link.href = 'portal.html';
        link.target = '_blank';
        link.rel = 'noopener';
        link.textContent = ' Đăng nhập / tạo tài khoản';
        link.className = 'question-report-login-link';
        status.append(link);
      }
      submit.disabled = false;
    }
  });
}

function renderResult(){
  const s=state.session;let correct=0;
  const rows=s.questions.map((q,i)=>{const answer=q.type===2?q.answerParts[q.starIndex??2]:q.answer;const ok=s.answers[i]===answer;if(ok)correct++;return `<div class="option ${ok?'correct':'wrong'}" style="margin:8px 0"><b>${ok?'✓':'✗'} ${esc((q.grammarIds||[q.grammarId]).map(id=>state.grammar[id]?.name||id).join(' · '))}</b><div>${jp(q.prompt||q.prefix||passageFor(q.passageId))}</div><div class="muted">Đáp án: ${jp(answer)}</div></div>`}).join('');
  app.innerHTML=`<header class="hero"><div><p>HOÀN THÀNH</p><h1>Kết quả luyện tập</h1><div class="sub">${correct} / ${s.questions.length} câu đúng · ${Math.round(correct/s.questions.length*100)}%</div></div></header><section class="panel"><div class="row"><h2>Chi tiết câu trả lời</h2><div class="hero-nav"><button class="back back-result" id="home">← ${s.mixed?'Quay lại luyện trộn cấu trúc':'Quay lại danh sách ngữ pháp'}</button><button class="back" id="result-home">⌂ Trang chủ</button></div></div>${rows}</section>`;
  $('#home').onclick=()=>s.mixed?renderMixedSetup():renderGrammarPage;
  $('#result-home').onclick=renderHome;
}
load().catch(error=>{app.innerHTML=`<section class="panel"><h1>Không tải được dữ liệu</h1><p>${esc(error.message)}</p><p>Hãy chạy ứng dụng bằng local server: <code>python -m http.server 8000</code>, sau đó mở <code>http://localhost:8000</code>.</p></section>`});
