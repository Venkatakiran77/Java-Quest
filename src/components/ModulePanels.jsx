import React, { useEffect, useState } from 'react';
import { ArrowRight, Bug, Check, ChevronDown, CircleHelp, Code2, Coins, GraduationCap, RotateCcw, Trophy } from 'lucide-react';

/* Reusable, config-driven lesson panels. A new module supplies a config object
   (see src/modules/threadLifecycle.js) and reuses these as-is. */

export function SegTabs({ tabs, value, onChange, label }) {
  return <div className="mx-seg" role="tablist" aria-label={label}>
    {tabs.map(t => <button key={t.id} role="tab" aria-selected={value === t.id} className={value === t.id ? 'on' : ''} onClick={() => onChange(t.id)}>{t.label}</button>)}
  </div>;
}

/* Prediction challenge shown BEFORE the simulation is unlocked. result: null | 'correct' | 'wrong' | 'skipped' */
export function PredictionCard({ p, result, onResolve, xp }) {
  const [choice, setChoice] = useState('');
  const locked = result !== null;
  return <section className="panel mx-predict" aria-label="Prediction challenge">
    <div className="boss-head"><span className="boss-tag">{p.tag}</span><span className="reward"><Coins size={15} /> +{xp} XP</span></div>
    <h2>{p.question}</h2>
    {p.code && <pre className="code-block mx-mini-code"><code>{p.code}</code></pre>}
    <div className="mx-options" role="radiogroup" aria-label="Prediction options">
      {p.options.map(o => {
        const cls = ['mx-option', choice === o.id ? 'chosen' : '', locked && o.id === p.answer ? 'correct' : '', locked && choice === o.id && o.id !== p.answer ? 'wrong' : ''].join(' ');
        return <button key={o.id} role="radio" aria-checked={choice === o.id} className={cls} disabled={locked} onClick={() => setChoice(o.id)}><b>{o.id.toUpperCase()}</b><span>{o.label}</span></button>;
      })}
    </div>
    {!locked && <div className="mx-actions">
      <button className="primary-btn" disabled={!choice} onClick={() => onResolve(choice === p.answer ? 'correct' : 'wrong')}>Lock in prediction <ArrowRight size={16} /></button>
      <button className="secondary-btn" onClick={() => onResolve('skipped')}>Skip, just explore (no XP)</button>
    </div>}
    {locked && <div className={`feedback ${result === 'correct' ? 'good' : result === 'wrong' ? 'bad' : 'neutral'}`}>
      <b>{result === 'correct' ? 'Correct! ' : result === 'wrong' ? 'Not quite. ' : 'Skipped. '}</b>{p.explain} <em>{p.verify}</em>
    </div>}
  </section>;
}

/* Java code with a line-by-line explanation. `active` = array of highlighted line indexes. */
export function CodeWalkthrough({ kicker, title, lines, active = [] }) {
  const [focus, setFocus] = useState(false);
  return <div className="panel code-panel mx-walk">
    <div className="panel-head compact"><div><span className="section-kicker">{kicker}</span><h2>{title}</h2></div>
      <button className="tiny-btn" onClick={() => setFocus(f => !f)} aria-pressed={focus}>{focus ? 'Show all explanations' : 'Focus on active line'}</button></div>
    <ol className="mx-lines" aria-label="Java code with line-by-line explanation">
      {lines.map((l, i) => {
        if (!l.code && !l.en) return null;
        const on = active.includes(i);
        const showExplain = l.en && (!focus || on);
        return <li key={i} className={on ? 'on' : ''} aria-current={on ? 'true' : undefined}>
          <div className="mx-code"><span className="line-no">{i + 1}</span><code>{l.code || ' '}</code></div>
          {showExplain && <p className="mx-explain">{l.en}{l.te && <span lang="te"> · {l.te}</span>}</p>}
        </li>;
      })}
    </ol>
  </div>;
}

export function RealWorldPanel({ rw }) {
  return <div className="panel insight-panel">
    <div className="panel-head compact"><div><span className="section-kicker">{rw.kicker}</span><h2>{rw.title}</h2></div><Code2 size={19} /></div>
    <p>{rw.body}</p>
    <div className="flow-mini">{rw.flow.map((f, i) => <React.Fragment key={f}>{i > 0 && <ArrowRight size={16} />}<span className={i === 1 ? 'flow-gate' : ''}>{f}</span></React.Fragment>)}</div>
    <small>{rw.note}</small>
  </div>;
}

export function DebugCard({ d, solved, onSolve }) {
  const [choice, setChoice] = useState('');
  const [checked, setChecked] = useState(false);
  const ok = choice === d.answer;
  return <div className="debug-grid mx-debug">
    <div className="panel code-panel">
      <div className="panel-head compact"><div><span className="section-kicker">{d.kicker}</span><h2>{d.title}</h2></div><span className="bug-label">BUG FOUND?</span></div>
      <pre className="code-block bug-code">{d.lines.map((line, i) => <div className={i === d.bugLine ? 'bug-line' : ''} key={i}><span className="line-no">{i + 1}</span>{line || ' '}</div>)}</pre>
      <p className="code-note warning-note"><Bug size={14} /> {d.note}</p>
    </div>
    <div className="panel debug-options">
      <span className="section-kicker">CHOOSE THE FIX</span><h2>How would you fix it?</h2>
      {d.options.map(o => <button key={o.id} onClick={() => { setChoice(o.id); setChecked(false); }} className={choice === o.id ? 'debug-option selected' : 'debug-option'} aria-pressed={choice === o.id}><span className="radio-dot" /><span><b>{o.title}</b><small>{o.desc}</small></span></button>)}
      <button className="primary-btn" disabled={!choice} onClick={() => { setChecked(true); if (ok) onSolve(); }}>Submit fix <Check size={16} /></button>
      {(checked || solved) && choice && <div className={ok ? 'feedback good' : 'feedback bad'}>{ok ? d.good : d.bad[choice]}</div>}
    </div>
  </div>;
}

export function InterviewList({ items, followUps }) {
  const [open, setOpen] = useState(null);
  return <div className="mx-interview">{items.map(q => <div className="question-card" key={q.number}>
    <button className="question-head" onClick={() => setOpen(open === q.number ? null : q.number)} aria-expanded={open === q.number}>
      <span className="q-num">Q2.{q.number}</span><b>{q.title}</b><ChevronDown className={open === q.number ? 'rotate' : ''} size={17} />
    </button>
    {open === q.number && <div className="question-body">
      <div className="section-kicker">ANSWER FROM YOUR PDF · Q2.{q.number}</div><p>{q.answer}</p>
      {q.example && <><div className="section-kicker">EXAMPLE FROM YOUR PDF</div><pre>{q.example}</pre></>}
      {followUps?.[q.number] && <div className="mx-extra"><div className="section-kicker">EXTRA PRACTICE FOLLOW-UP · NOT FROM THE PDF</div><p>{followUps[q.number]}</p></div>}
    </div>}
  </div>)}</div>;
}

export function QuizCard({ quiz, onCorrect, xp }) {
  const [picked, setPicked] = useState({});
  const score = quiz.filter((q, i) => picked[i] === q.answer).length;
  const answered = Object.keys(picked).length;
  return <div className="panel mx-quiz">
    <div className="panel-head compact"><div><span className="section-kicker">QUICK QUIZ · +{xp} XP PER CORRECT ANSWER</span><h2>Lock it in</h2></div><span className="mx-score" aria-live="polite">{score}/{quiz.length}</span></div>
    {quiz.map((q, i) => <fieldset className="mx-q" key={i} disabled={picked[i] !== undefined}>
      <legend><span>{i + 1}.</span> {q.q}</legend>
      <div className="mx-qopts">{q.options.map((o, j) => {
        const done = picked[i] !== undefined;
        const cls = ['mx-qopt', done && j === q.answer ? 'correct' : '', done && picked[i] === j && j !== q.answer ? 'wrong' : ''].join(' ');
        return <button key={j} className={cls} onClick={() => { setPicked(p => ({ ...p, [i]: j })); if (j === q.answer) onCorrect(i); }}>{o}</button>;
      })}</div>
      {picked[i] !== undefined && <p className={picked[i] === q.answer ? 'mx-why good' : 'mx-why bad'}>{picked[i] === q.answer ? 'Correct. ' : 'Not quite. '}{q.why}</p>}
    </fieldset>)}
    {answered === quiz.length && <button className="secondary-btn" onClick={() => setPicked({})}><RotateCcw size={14} /> Retry quiz (XP is only awarded once)</button>}
  </div>;
}

/* Debug + interview + quiz + completion. Rewards are claimed through App-level `claim`, so they survive tab switches. */
export function LessonTail({ config, questions, claimed, claim, clearQuests, openQuestMap }) {
  const id = config.id;
  const items = config.questionIds.map(n => questions.find(q => q.number === n)).filter(Boolean);
  const quizDone = config.quiz.filter((_, i) => claimed.has(`${id}:quiz:${i}`)).length;
  const debugDone = claimed.has(`${id}:debug`);
  const complete = claimed.has(`${id}:complete`);
  const ready = debugDone && quizDone >= config.passMark;

  useEffect(() => {
    if (ready && !complete && claim(`${id}:complete`, config.xp.complete, `Module complete · +${config.xp.complete} XP`)) clearQuests(config.questionIds);
  }, [ready, complete]); // eslint-disable-line react-hooks/exhaustive-deps

  return <>
    <section className="mx-section" aria-label="Debugging challenge">
      <div className="mx-sec-head"><Bug size={16} /><b>Debugging challenge</b><span className="reward"><Coins size={14} /> +{config.xp.debug} XP</span></div>
      <DebugCard d={config.debug} solved={debugDone} onSolve={() => claim(`${id}:debug`, config.xp.debug, `Bug fixed · +${config.xp.debug} XP`)} />
    </section>
    <section className="mx-section" aria-label="Interview questions">
      <div className="mx-sec-head"><GraduationCap size={16} /><b>5 interview questions</b><small>All five come from your PDF (Section 2). Extra follow-ups are labelled.</small></div>
      <InterviewList items={items} followUps={config.followUps} />
    </section>
    <section className="mx-section" aria-label="Quiz">
      <div className="mx-sec-head"><CircleHelp size={16} /><b>Short quiz</b></div>
      <QuizCard quiz={config.quiz} xp={config.xp.quiz} onCorrect={i => claim(`${id}:quiz:${i}`, config.xp.quiz, `Correct · +${config.xp.quiz} XP`)} />
    </section>
    <section className={`panel mx-complete ${complete ? 'done' : ''}`} aria-label="Module progress">
      <div className="mx-sec-head"><Trophy size={16} /><b>{complete ? 'Module complete!' : 'Finish this module'}</b><span className="reward"><Coins size={14} /> +{config.xp.complete} XP</span></div>
      <ul className="mx-check">
        <li className={debugDone ? 'ok' : ''}>{debugDone ? '✓' : '○'} Fix the debugging challenge</li>
        <li className={quizDone >= config.passMark ? 'ok' : ''}>{quizDone >= config.passMark ? '✓' : '○'} Get {config.passMark}/{config.quiz.length} quiz answers right ({quizDone} so far)</li>
      </ul>
      {complete && <p>The matching Quest Map entries (Q2.{config.questionIds.join(', Q2.')}) are now marked as cleared.</p>}
      {complete && <button className="secondary-btn" onClick={openQuestMap}>Open Quest Map <ArrowRight size={15} /></button>}
    </section>
  </>;
}
