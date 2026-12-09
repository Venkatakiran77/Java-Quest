import React, { useEffect, useState } from 'react';
import { CheckCircle2, Layers, Pause, Play, RotateCcw, SkipForward, Terminal, Timer, Users } from 'lucide-react';
import '../module.css';
import {
  threadLifecycle as M, STATES, ENTITIES, CONCEPTS, DIAGRAM, EVENT_BUTTONS, LIFECYCLE_CODE, SCENARIOS,
  initialThread, canFire, applyEvent, nextGuided, lockInfo,
} from '../modules/threadLifecycle.js';
import { SegTabs, PredictionCard, CodeWalkthrough, RealWorldPanel, LessonTail } from './ModulePanels.jsx';

const STATE_NAMES = Object.keys(STATES);
const REWARD_TOTAL = 2 + 1 + M.quiz.length + 1; // predictions + debug + quiz + completion

function MStat({ icon, label, value, tone }) {
  return <div className="stat-card"><div className={`stat-icon ${tone}`}>{icon}</div><div><span>{label}</span><b>{value}</b></div></div>;
}

/* ---------------- State diagram (SVG) ---------------- */
function StateDiagram({ thread, sel, onSelect }) {
  const { w, h, nodes, edges } = DIAGRAM;
  const cur = nodes[thread.name];
  const pick = (kind, id) => onSelect({ kind, id });
  const key = (fn) => (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } };
  return <div className="lc-diagram-wrap"><svg className="lc-svg" viewBox="8 -20 772 340" role="group" aria-label="Thread state diagram. Click a state to read about it.">
    <defs>
      <marker id="lc-ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#62758f" /></marker>
      <marker id="lc-ar-hot" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#6de1d3" /></marker>
    </defs>
    {edges.map(e => {
      const hot = e.a === thread.name || e.b === thread.name;
      const m = hot ? 'url(#lc-ar-hot)' : 'url(#lc-ar)';
      return <g key={e.label} className={hot ? 'lc-edge hot' : 'lc-edge'}>
        <path d={e.d} markerEnd={m} markerStart={e.dir === 'both' ? m : undefined} />
        <text x={e.lx} y={e.ly} textAnchor={e.anchor || 'middle'}>{e.label}</text>
      </g>;
    })}
    {STATE_NAMES.map(n => {
      const p = nodes[n];
      const cls = ['lc-node', thread.name === n ? 'now' : '', sel.kind === 'state' && sel.id === n ? 'sel' : ''].join(' ');
      return <g key={n} className={cls} tabIndex={0} role="button" aria-label={`${n} state${thread.name === n ? ' (current)' : ''}`} onClick={() => pick('state', n)} onKeyDown={key(() => pick('state', n))}>
        <rect x={p.x - w / 2} y={p.y - h / 2} width={w} height={h} rx="11" />
        <text x={p.x} y={p.y - 3} textAnchor="middle" className="lc-n1">{STATES[n].icon} {n}</text>
        <text x={p.x} y={p.y + 13} textAnchor="middle" className="lc-n2">{STATES[n].sub}</text>
      </g>;
    })}
    <g className="lc-token" style={{ transform: `translate(${cur.x + w / 2 - 6}px, ${cur.y - h / 2 - 4}px)` }} tabIndex={0} role="button" aria-label={`Worker-0 thread, now ${thread.name}`} onClick={() => pick('state', thread.name)} onKeyDown={key(() => pick('state', thread.name))}>
      <circle r="14" /><text textAnchor="middle" dy="5">🧵</text>
    </g>
  </svg></div>;
}

/* ---------------- start() vs run() timeline ---------------- */
function Timeline({ scn, step, sel, onSelect }) {
  const sc = SCENARIOS[scn];
  const n = sc.steps.length;
  const tState = step >= 0 ? sc.steps[step].tState : 'NEW';
  const showGhost = scn === 'run' && step >= 1;
  const lanes = [{ id: 'main', title: 'main', sub: 'caller' }, { id: 'worker', title: 'Thread-0', sub: scn === 'run' ? 'never created' : 'new thread' }];
  return <div className="sr-wrap">
    <div className="sr-top">
      <button className={`sr-chip ${sel.kind === 'entity' && sel.id === 'tobj' ? 'sel' : ''}`} onClick={() => onSelect({ kind: 'entity', id: 'tobj' })} aria-label="Thread object t, click to inspect">📦 t.getState() → <b className={`sr-state ${tState}`}>{tState}</b></button>
      <button className={`sr-chip ${sel.kind === 'entity' && sel.id === 'scheduler' ? 'sel' : ''}`} onClick={() => onSelect({ kind: 'entity', id: 'scheduler' })} aria-label="Scheduler, click to inspect">🎛️ Scheduler</button>
    </div>
    <div className="sr-scroll"><div className="sr-grid" style={{ gridTemplateColumns: `104px repeat(${n}, minmax(112px, 1fr))` }}>
      {lanes.map(l => <React.Fragment key={l.id}>
        <button className={`sr-lane ${l.id} ${sel.kind === 'entity' && sel.id === l.id ? 'sel' : ''} ${l.id === 'worker' && scn === 'run' ? 'ghost' : ''}`} onClick={() => onSelect({ kind: 'entity', id: l.id })} aria-label={`${l.title} thread, click to inspect`}>
          <span>{ENTITIES[l.id].icon}</span><b>{l.title}</b><small>{l.sub}</small>
        </button>
        {l.id === 'worker' && scn === 'run'
          ? <div className="sr-cell sr-ghostcell" style={{ gridColumn: `2 / span ${n}` }}>{showGhost && <span>{sc.ghost}</span>}</div>
          : sc.steps.map((s, i) => {
            const b = s[l.id];
            return <div className="sr-cell" key={i}>{b && i <= step && <div className={`sr-block ${b.kind} ${i === step ? 'now' : ''}`}>{b.label}</div>}</div>;
          })}
      </React.Fragment>)}
    </div></div>
  </div>;
}

function Console({ scn, step }) {
  const lines = step < 0 ? [] : SCENARIOS[scn].steps.slice(0, step + 1).flatMap(s => s.out || []);
  return <div className="sr-console" aria-live="polite" aria-label="Program output">
    <div className="sr-console-head"><Terminal size={13} /> OUTPUT</div>
    <div className="sr-console-body">
      <div className="dim">$ java Demo</div>
      {lines.map((l, i) => <div key={i} className={`out ${l.lane}`}>{l.lane !== 'err' && <span className="tag">[{l.lane === 'main' ? 'main' : 'Thread-0'}]</span>} {l.t}</div>)}
      {step >= 0 && scn === 'start' && step >= 2 && <div className="dim">(print order may differ between runs)</div>}
    </div>
  </div>;
}

/* ---------------- Main lab ---------------- */
export default function ThreadLifecycleLab({ questions, claimed, claim, clearQuests, openQuestMap }) {
  const [lab, setLab] = useState('lifecycle');
  const [pred, setPred] = useState({ lifecycle: null, startrun: null });
  const unlocked = pred[lab] !== null;

  // lifecycle lab
  const [th, setTh] = useState(initialThread);
  const [used, setUsed] = useState(new Set());
  const [visited, setVisited] = useState(new Set(['NEW']));
  const [moves, setMoves] = useState(0);
  const [lastKey, setLastKey] = useState('init');
  const [log, setLog] = useState([{ id: 0, kind: 'ok', text: 'Thread object created (new Thread(task, "Worker-0")). State: NEW.' }]);
  const [playing, setPlaying] = useState(false);
  const [sel, setSel] = useState({ kind: 'state', id: 'NEW' });

  // start() vs run() lab
  const [scn, setScn] = useState('start');
  const [step, setStep] = useState(-1);
  const [srPlaying, setSrPlaying] = useState(false);
  const steps = SCENARIOS[scn].steps;

  const pushLog = (kind, text) => setLog(l => [{ id: (l[0]?.id ?? 0) + 1, kind, text }, ...l].slice(0, 7));

  const fire = (id) => {
    const r = applyEvent(th, id);
    setLastKey(r.key);
    if (r.error) { pushLog('error', r.error); return; }
    setTh(r.next); setSel({ kind: 'state', id: r.next.name });
    setUsed(u => new Set(u).add(id));
    setVisited(v => new Set(v).add(r.next.name));
    setMoves(m => m + 1);
    pushLog('ok', r.text);
  };

  const resetLifecycle = () => {
    setPlaying(false); setTh(initialThread); setUsed(new Set()); setVisited(new Set(['NEW'])); setMoves(0); setLastKey('init');
    setLog([{ id: 0, kind: 'ok', text: 'Reset. Thread object created. State: NEW.' }]); setSel({ kind: 'state', id: 'NEW' });
  };

  // guided auto-play of the lifecycle
  useEffect(() => {
    if (!playing) return undefined;
    const next = nextGuided(th, used);
    if (!next) { setPlaying(false); return undefined; }
    const t = window.setTimeout(() => fire(next), 1500);
    return () => window.clearTimeout(t);
  }, [playing, th, used]); // eslint-disable-line react-hooks/exhaustive-deps

  // start/run auto-play
  useEffect(() => {
    if (!srPlaying) return undefined;
    if (step >= steps.length - 1) { setSrPlaying(false); return undefined; }
    const t = window.setTimeout(() => setStep(s => s + 1), 1600);
    return () => window.clearTimeout(t);
  }, [srPlaying, step, steps.length]);

  const changeScenario = (id) => { setScn(id); setStep(-1); setSrPlaying(false); setSel({ kind: 'entity', id: 'main' }); };
  const resetSr = () => { setStep(-1); setSrPlaying(false); };
  const changeLab = (id) => { setLab(id); setPlaying(false); setSrPlaying(false); setSel(id === 'lifecycle' ? { kind: 'state', id: th.name } : { kind: 'entity', id: 'main' }); };
  const resolvePred = (result) => {
    setPred(p => ({ ...p, [lab]: result }));
    if (result === 'correct') claim(`${M.id}:predict:${lab}`, M.xp.predict, `Correct prediction · +${M.xp.predict} XP`);
  };

  // inspector content
  const info = sel.kind === 'state' ? { ...STATES[sel.id], name: sel.id, tag: sel.id } : { ...ENTITIES[sel.id], tag: 'THREAD' };
  const lock = lockInfo(th);
  const rewardsEarned = [...claimed].filter(k => k.startsWith(`${M.id}:`)).length;
  const codeLines = lab === 'lifecycle' ? LIFECYCLE_CODE : SCENARIOS[scn].code.map((c, i) => ({ code: c, en: SCRIPT_EXPLAIN[scn][i] }));
  const active = lab === 'lifecycle'
    ? LIFECYCLE_CODE.map((l, i) => (l.on?.includes(lastKey) ? i : -1)).filter(i => i >= 0)
    : (step >= 0 ? [steps[step].line] : []);
  const concept = CONCEPTS[lab];
  const stepNow = step >= 0 ? steps[step] : null;

  return <div className="mx-page">
    <section className="hero-row"><div><div className="eyebrow"><span className="pulse" /> MODULE 01 · Q2.6 · Q2.8 – Q2.11</div><h1>Thread Lifecycle <em>&amp; start() vs run()</em></h1><p>Follow one thread from NEW to TERMINATED, then see why calling run() directly never creates a thread. Predict first, then run.</p></div><div className="hero-badge"><span>🧵</span><div><b>THREAD BASICS</b><small>Module {String(M.number).padStart(2, '0')} / {M.total}</small></div></div></section>

    <section className="stats-grid">
      <MStat icon={<Layers />} label="THREAD STATE" value={lab === 'lifecycle' ? th.name.replace('_', ' ') : (stepNow ? stepNow.tState : 'NEW')} tone="blue" />
      <MStat icon={<Timer />} label={lab === 'lifecycle' ? 'TRANSITIONS' : 'STEP'} value={lab === 'lifecycle' ? moves : `${Math.max(0, step + 1)} / ${steps.length}`} tone="purple" />
      <MStat icon={<Users />} label={lab === 'lifecycle' ? 'STATES SEEN' : 'THREADS RUNNING'} value={lab === 'lifecycle' ? `${visited.size} / ${STATE_NAMES.length}` : (scn === 'run' ? 1 : (step >= 1 && stepNow && stepNow.tState !== 'TERMINATED' ? 2 : 1))} tone="orange" />
      <MStat icon={<CheckCircle2 />} label="MODULE REWARDS" value={`${rewardsEarned} / ${REWARD_TOTAL}`} tone="green" />
    </section>

    <PredictionCard key={lab} p={M.predictions[lab]} result={pred[lab]} onResolve={resolvePred} xp={M.xp.predict} />

    <div className="workspace-grid mx-workspace">
      <section className={`panel simulator-panel ${unlocked ? '' : 'mx-locked'}`}>
        <div className="panel-head"><div><span className="section-kicker">LIVE SIMULATION</span><h2>{lab === 'lifecycle' ? 'One thread, six states' : 'Who runs the task?'}</h2></div>
          <SegTabs label="Choose simulation" value={lab} onChange={changeLab} tabs={[{ id: 'lifecycle', label: 'Lifecycle states' }, { id: 'startrun', label: 'start() vs run()' }]} /></div>
        {!unlocked && <div className="mx-lockmsg" role="status">🔒 Make (or skip) your prediction above to unlock the controls.</div>}

        {lab === 'lifecycle' && <>
          <StateDiagram thread={th} sel={sel} onSelect={setSel} />
          <div className="lc-status">
            <span className={`lc-lock ${lock.cls}`} title="Monitor lock named lock">🔒 lock: {lock.text}</span>
            <code className="lc-getstate">worker.getState() → <b>{th.name}</b></code>
          </div>
          <div className="lc-events" role="group" aria-label="Thread events">
            {EVENT_BUTTONS.map(e => <button key={e.id} className={`lc-ev ${e.danger ? 'danger' : ''}`} disabled={!unlocked || playing || (!canFire(th, e.id) && !(e.id === 'wait' && th.name === 'RUNNABLE'))} onClick={() => fire(e.id)} title={e.hint}><b>{e.label}</b><small>{e.hint}</small></button>)}
          </div>
          <div className="sim-controls">
            <button className="primary-btn" disabled={!unlocked || th.name === 'TERMINATED'} onClick={() => setPlaying(p => !p)}>{playing ? <><Pause size={16} /> Pause guided run</> : <><Play size={16} /> Start guided run</>}</button>
            <button className="secondary-btn" disabled={!unlocked || playing || th.name === 'TERMINATED'} onClick={() => { const nx = nextGuided(th, used); if (nx) fire(nx); }}><SkipForward size={15} /> Step</button>
            <button className="icon-btn" onClick={resetLifecycle} title="Reset simulation" aria-label="Reset lifecycle simulation"><RotateCcw size={16} /></button>
            <span className={playing ? 'status-running' : 'status-idle'}><i /> {playing ? 'RUNNING' : 'PAUSED'}</span>
          </div>
          <ul className="lc-log" aria-live="polite" aria-label="Event log">{log.map(l => <li key={l.id} className={l.kind}>{l.kind === 'error' ? '⚠ ' : '→ '}{l.text}</li>)}</ul>
        </>}

        {lab === 'startrun' && <>
          <div className="sr-scn" role="group" aria-label="Choose scenario">{Object.entries(SCENARIOS).map(([id, s]) => <button key={id} className={scn === id ? 'on' : ''} aria-pressed={scn === id} onClick={() => changeScenario(id)}>{s.label}</button>)}</div>
          <Timeline scn={scn} step={step} sel={sel} onSelect={setSel} />
          <div className="sr-narr" aria-live="polite">{stepNow ? <><b>Step {step + 1}:</b> {stepNow.text}<span lang="te">{stepNow.te}</span></> : <span className="dim">Press Start to run “{SCENARIOS[scn].label}” step by step.</span>}</div>
          <Console scn={scn} step={step} />
          <div className="sim-controls">
            <button className="primary-btn" disabled={!unlocked} onClick={() => { if (step >= steps.length - 1) setStep(-1); setSrPlaying(p => !p); }}>{srPlaying ? <><Pause size={16} /> Pause</> : <><Play size={16} /> {step >= steps.length - 1 ? 'Run again' : step >= 0 ? 'Resume' : 'Start'}</>}</button>
            <button className="secondary-btn" disabled={!unlocked || srPlaying || step >= steps.length - 1} onClick={() => setStep(s => s + 1)}><SkipForward size={15} /> Step</button>
            <button className="icon-btn" onClick={resetSr} title="Reset simulation" aria-label="Reset start/run simulation"><RotateCcw size={16} /></button>
            <span className={srPlaying ? 'status-running' : 'status-idle'}><i /> {srPlaying ? 'RUNNING' : 'PAUSED'}</span>
          </div>
          <div className="progress-line"><span style={{ width: `${(Math.max(0, step + 1) / steps.length) * 100}%` }} /></div>
        </>}
      </section>

      <aside className="right-stack">
        <section className="panel inspector"><div className="panel-head compact"><div><span className="section-kicker">THREAD INSPECTOR</span><h2>{lab === 'lifecycle' ? 'Click a state' : 'Click a thread'}</h2></div><span className="inspect-icon">⌁</span></div>
          <div className="selected-thread"><div className="big-car">{info.icon}</div><div><b>{info.name}</b><span className="state-tag active">{info.tag}</span></div></div>
          <p className="telugu-explain" lang="te">{info.te}</p>
          <p className="mx-en">{info.en}</p>
          <div className="inspector-meta"><span>Java</span><code>{info.java}</code></div>
        </section>
        <section className="panel concept-card"><div className="concept-top"><span className="concept-icon">{concept.icon}</span><span className="section-kicker">CORE CONCEPT</span></div><h3>{concept.title}</h3><p lang="te">{concept.te}</p>{concept.rows.map(r => <div className="method-row" key={r[0]}><code>{r[0]}</code><span>{r[1]}</span></div>)}</section>
      </aside>
    </div>

    <section className="bottom-grid">
      <CodeWalkthrough kicker="REAL JAVA CODE" title={lab === 'lifecycle' ? 'What the simulator represents' : `Scenario: ${SCENARIOS[scn].label}`} lines={codeLines} active={active} />
      <RealWorldPanel rw={M.realWorld} />
    </section>

    <LessonTail config={M} questions={questions} claimed={claimed} claim={claim} clearQuests={clearQuests} openQuestMap={openQuestMap} />
  </div>;
}

const SCRIPT_EXPLAIN = {
  run: [
    'The task: print the name of whichever thread executes it.',
    'getName() reveals WHO is running this line.',
    'Creates a Thread object only. State: NEW.',
    'run() is an ordinary method call on the current thread. No new thread; t stays NEW.',
  ],
  start: [
    'The task: print the name of whichever thread executes it.',
    'getName() reveals WHO is running this line.',
    'Creates a Thread object only. State: NEW.',
    'start() makes the JVM create a new thread, which calls run() on its own stack. start() returns immediately.',
    'main does not wait, so this can print before or after Thread-0.',
  ],
  twice: [
    'The task: print the name of whichever thread executes it.',
    'getName() reveals WHO is running this line.',
    'Creates a Thread object only. State: NEW.',
    'Legal: NEW → RUNNABLE. A new thread begins.',
    'State is no longer NEW → IllegalThreadStateException. Create a new Thread instead.',
  ],
};
