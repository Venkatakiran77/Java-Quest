import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Activity, ArrowRight, BookOpen, BrainCircuit, Bug, Check, CheckCircle2, ChevronDown, CircleHelp, Code2, Coins, Gauge, GraduationCap, LockKeyhole, Pause, Play, Plus, RotateCcw, Search, ShieldCheck, Sparkles, Timer, Trash2, Trophy, Users, Workflow, X } from 'lucide-react';
import questions from './data/questions.json';
import ThreadLifecycleLab from './components/ThreadLifecycleLab.jsx';

const groups = [
  {name:'Thread fundamentals', range:'Q2.6–Q2.13', ids:[6,7,8,9,10,11,12,13], icon:'🧵'},
  {name:'Thread safety & synchronization', range:'Q2.1–Q2.5, Q2.32–Q2.36', ids:[1,2,3,4,5,32,33,34,35,36], icon:'🔐'},
  {name:'Concurrent collections & queues', range:'Q2.14–Q2.19', ids:[14,15,16,17,18,19], icon:'📦'},
  {name:'Locks & resource control', range:'Q2.20–Q2.26, Q2.45–Q2.51', ids:[20,21,22,23,24,25,26,45,46,47,48,49,50,51], icon:'🚦'},
  {name:'Java Memory Model (JMM)', range:'Q2.27–Q2.31', ids:[27,28,29,30,31], icon:'🧠'},
  {name:'Executors & asynchronous work', range:'Q2.37–Q2.44', ids:[37,38,39,40,41,42,43,44], icon:'⚙️'},
  {name:'Distributed & database concurrency', range:'Q2.52–Q2.57', ids:[52,53,54,55,56,57], icon:'🌐'}
];
const initialThreads = Array.from({length:8}, (_,i)=>({id:i+1,status:'waiting'}));
const snippets = {
  safe: 'Semaphore permits = new Semaphore(3);\n\npermits.acquire();\ntry {\n    accessSharedResource();\n} finally {\n    permits.release();\n}',
  buggy: 'Semaphore permits = new Semaphore(3);\n\npermits.acquire();\naccessSharedResource();\npermits.release(); // What if access throws?'
};

function App(){
  const [tab,setTab] = useState('simulator');
  const [permits,setPermits] = useState(3);
  const [threads,setThreads] = useState(initialThreads);
  const [running,setRunning] = useState(false);
  const [selected,setSelected] = useState(1);
  const [done,setDone] = useState([]);
  const [completedIds,setCompletedIds] = useState([]);
  const [completed,setCompleted] = useState(new Set());
  const [search,setSearch] = useState('');
  const [expanded,setExpanded] = useState(20);
  const [challengeAnswer,setChallengeAnswer] = useState('');
  const [challengeChecked,setChallengeChecked] = useState(false);
  const [debugChoice,setDebugChoice] = useState('');
  const [debugChecked,setDebugChecked] = useState(false);
  const [xp,setXp] = useState(0);
  const [toast,setToast] = useState('');
  const claimedRef = useRef(new Set());
  const [claimed,setClaimed] = useState(new Set());

  const activeCount = threads.filter(t=>t.status==='active').length;
  const waitingCount = threads.filter(t=>t.status==='waiting').length;
  const finishedCount = threads.filter(t=>t.status==='done').length;
  const selectedThread = threads.find(t=>t.id===selected);

  const showToast = (msg)=>{setToast(msg); window.setTimeout(()=>setToast(''),2100)};
  // Module rewards: each key pays XP once, and survives tab switches.
  const claimReward = (key,amount,msg)=>{if(claimedRef.current.has(key)) return false;claimedRef.current.add(key);setClaimed(new Set(claimedRef.current));setXp(x=>x+amount);showToast(msg||`+${amount} XP`);return true;};
  const clearQuests = (ids)=>setCompleted(prev=>{const n=new Set(prev);ids.forEach(i=>n.add(i));return n;});
  const start = ()=>{
    setThreads(prev=>{
      let slots = Math.max(0,permits-prev.filter(t=>t.status==='active').length);
      return prev.map(t=>{if(t.status==='waiting' && slots>0){slots--;return {...t,status:'active'}}return t});
    });
    setRunning(true);
  };
  const reset = ()=>{setRunning(false);setThreads(initialThreads);setSelected(1);setCompletedIds([]);setChallengeAnswer('');setChallengeChecked(false);};
  const addThread = ()=>{const id=Math.max(0,...threads.map(t=>t.id))+1;setThreads(p=>[...p,{id,status:'waiting'}]);setSelected(id);};
  const removeThread = ()=>{const target=[...threads].reverse().find(t=>t.status==='waiting');if(!target){showToast('No waiting thread to remove');return;}setThreads(p=>p.filter(t=>t.id!==target.id));};

  useEffect(()=>{
    if(!running) return;
    const timer=window.setInterval(()=>{
      setThreads(prev=>{
        let next=prev.map(t=>({...t}));
        const active=next.find(t=>t.status==='active');
        if(active){active.status='done';setCompletedIds(ids=>ids.includes(active.id)?ids:[...ids,active.id]);}
        let slots=Math.max(0,permits-next.filter(t=>t.status==='active').length);
        for(const t of next){if(t.status==='waiting' && slots>0){t.status='active';slots--;}}
        if(next.every(t=>t.status==='done')) setRunning(false);
        return next;
      });
    },1550);
    return ()=>window.clearInterval(timer);
  },[running,permits]);

  const questionList = useMemo(()=>questions.filter(q=>`${q.number} ${q.title} ${q.answer}`.toLowerCase().includes(search.toLowerCase())),[search]);
  const markComplete = (id)=>{setCompleted(prev=>{const n=new Set(prev);n.add(id);return n});setXp(x=>x+20);showToast('Mission complete · +20 XP');};
  const challengeSubmit=()=>{setChallengeChecked(true);if(challengeAnswer==='3'){setXp(x=>x+50);showToast('Correct prediction · +50 XP');}};
  const debugSubmit=()=>{setDebugChecked(true);if(debugChoice==='finally'){setXp(x=>x+50);showToast('Bug fixed · +50 XP');}};

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><BrainCircuit size={23}/></div><div><b>JAVA QUEST</b><span>CONCURRENCY LAB</span></div></div>
      <div className="profile-card"><div className="avatar">J</div><div><b>Java Explorer</b><span>Level 02 · Thread Tamer</span></div><Sparkles size={16} className="gold"/></div>
      <div className="side-label">YOUR PLAYGROUND</div>
      <nav>
        <button className={tab==='simulator'?'nav-item active':'nav-item'} onClick={()=>setTab('simulator')}><Activity size={17}/> Semaphore Lab <span className="live-dot"/></button>
        <button className={tab==='lifecycle'?'nav-item active':'nav-item'} onClick={()=>setTab('lifecycle')}><Workflow size={17}/> Thread Lifecycle <span className="nav-count">M1</span></button>
        <button className={tab==='map'?'nav-item active':'nav-item'} onClick={()=>setTab('map')}><BookOpen size={17}/> Quest Map <span className="nav-count">57</span></button>
        <button className={tab==='challenge'?'nav-item active':'nav-item'} onClick={()=>setTab('challenge')}><Trophy size={17}/> Boss Challenge</button>
        <button className={tab==='debug'?'nav-item active':'nav-item'} onClick={()=>setTab('debug')}><Bug size={17}/> Bug Hunter</button>
      </nav>
      <div className="sidebar-bottom"><div className="streak"><span>🔥</span><div><b>Keep the streak alive</b><small>One mission a day is enough.</small></div></div><div className="side-foot">Built around your interview PDF<br/>Multithreading · Concurrency · JMM</div></div>
    </aside>

    <main className="main-area">
      <header className="topbar"><div className="crumb">JAVA FULL-STACK <span>/</span> <b>{tab==='lifecycle'?'THREAD LIFECYCLE':tab==='simulator'?'SIMULATOR':tab==='map'?'QUEST MAP':tab==='challenge'?'BOSS CHALLENGE':'BUG HUNTER'}</b></div><div className="top-right"><div className="xp-pill"><Coins size={16}/><b>{xp} XP</b></div><div className="level-pill">LEVEL 02</div></div></header>
      {tab==='lifecycle' && <ThreadLifecycleLab questions={questions} claimed={claimed} claim={claimReward} clearQuests={clearQuests} openQuestMap={()=>setTab('map')}/>}
      {tab==='simulator' && <>
        <section className="hero-row"><div><div className="eyebrow"><span className="pulse"/> ACTIVE MISSION · Q2.20 & Q2.21</div><h1>Semaphore <em>Parking Rush</em></h1><p>Only a limited number of threads can enter the resource at once. You're the traffic controller.</p></div><div className="hero-badge"><span>🚗</span><div><b>THREAD CONTROL</b><small>Mission 01 / 07</small></div></div></section>
        <section className="stats-grid"><Stat icon={<Users/>} label="TOTAL THREADS" value={threads.length} tone="blue"/><Stat icon={<LockKeyhole/>} label="PERMITS IN USE" value={`${activeCount} / ${permits}`} tone="purple"/><Stat icon={<Timer/>} label="WAITING QUEUE" value={waitingCount} tone="orange"/><Stat icon={<CheckCircle2/>} label="COMPLETED" value={finishedCount} tone="green"/></section>
        <div className="workspace-grid">
          <section className="panel simulator-panel">
            <div className="panel-head"><div><span className="section-kicker">LIVE SIMULATION</span><h2>Resource parking lot</h2></div><span className={running?'status-running':'status-idle'}><i/> {running?'RUNNING':'PAUSED'}</span></div>
            <div className="lot-toolbar"><div className="capacity-control"><span>Parking capacity</span><button onClick={()=>setPermits(v=>Math.max(1,v-1))} aria-label="Decrease permits">−</button><b>{permits}</b><button onClick={()=>setPermits(v=>Math.min(8,v+1))} aria-label="Increase permits">+</button><small>permits</small></div><div className="lot-hint">Click a car to inspect its thread</div></div>
            <div className="parking-area">
              <div className="zone-title"><span>🅿️</span> RESOURCE ZONE <small>{activeCount} occupied · {Math.max(0,permits-activeCount)} free</small></div>
              <div className="slots-grid">{Array.from({length:permits},(_,i)=>{const car=threads.filter(t=>t.status==='active')[i];return <button key={i} className={`parking-slot ${car?'occupied':''} ${selected===car?.id?'selected':''}`} onClick={()=>car&&setSelected(car.id)}><span className="slot-number">SLOT 0{i+1}</span>{car?<span className="car-icon">🚙</span>:<span className="empty-slot"><Plus size={19}/></span>}{car&&<b>Thread {car.id}</b>}<small>{car?'USING RESOURCE':'AVAILABLE'}</small></button>})}</div>
              <div className="road-line"><span>THREAD TRAFFIC FLOW</span><div className="road-dashes"/></div>
              <div className="queue-zone"><div className="zone-title"><span>🚧</span> WAITING LANE <small>{waitingCount} threads queued</small></div><div className="cars-row">{threads.filter(t=>t.status==='waiting').map(t=><button key={t.id} className={`thread-car waiting-car ${selected===t.id?'selected':''}`} onClick={()=>setSelected(t.id)}><span>🚗</span><b>T{t.id}</b></button>)}{waitingCount===0&&<div className="empty-message">Queue is clear. Nice work!</div>}</div></div>
              <div className="done-zone"><div className="zone-title"><span>🏁</span> EXIT LANE <small>{finishedCount} completed</small></div><div className="cars-row">{threads.filter(t=>t.status==='done').map(t=><button key={t.id} className={`thread-car done-car ${selected===t.id?'selected':''}`} onClick={()=>setSelected(t.id)}><span>🚘</span><b>T{t.id}</b></button>)}{finishedCount===0&&<div className="empty-message">No threads have finished yet.</div>}</div></div>
            </div>
            <div className="sim-controls"><button className="primary-btn" onClick={running?()=>setRunning(false):start}>{running?<><Pause size={16}/> Pause simulation</>:<><Play size={16}/> {finishedCount===threads.length?'Run again':'Start simulation'}</>}</button><button className="secondary-btn" onClick={addThread}><Plus size={16}/> Add thread</button><button className="secondary-btn" onClick={removeThread}><Trash2 size={15}/> Remove waiting</button><button className="icon-btn" onClick={reset} title="Reset simulation"><RotateCcw size={16}/></button></div>
            <div className="progress-line"><span style={{width:`${threads.length?finishedCount/threads.length*100:0}%`}}/></div>
            <div className="progress-caption"><span>MISSION PROGRESS</span><b>{finishedCount}/{threads.length} threads completed</b></div>
          </section>
          <aside className="right-stack">
            <section className="panel inspector"><div className="panel-head compact"><div><span className="section-kicker">THREAD INSPECTOR</span><h2>What's happening?</h2></div><span className="inspect-icon">⌁</span></div>
              {selectedThread?<><div className="selected-thread"><div className="big-car">{selectedThread.status==='active'?'🚙':selectedThread.status==='done'?'🏁':'🚗'}</div><div><b>Thread {selectedThread.id}</b><span className={`state-tag ${selectedThread.status}`}>{selectedThread.status.toUpperCase()}</span></div></div><p className="telugu-explain">{selectedThread.status==='waiting'?'ఈ thread resource లోకి enter అవ్వడానికి permit కోసం wait చేస్తోంది. Semaphore లో available permits లేనప్పుడు acquire() call block అవుతుంది.':' '}{selectedThread.status==='active'?'ఈ thread ఒక permit acquire చేసుకుంది. ఇప్పుడు shared resource ని access చేస్తోంది. ఇంకో thread enter అవ్వాలంటే permit available కావాలి.':''}{selectedThread.status==='done'?'ఈ thread పని పూర్తి చేసి permit release చేసిన తర్వాత exit అయ్యింది. ఇప్పుడు ఆ permit ని మరో waiting thread ఉపయోగించుకోవచ్చు.':''}</p><div className="inspector-meta"><span>Java call</span><code>{selectedThread.status==='waiting'?'acquire()':selectedThread.status==='active'?'inside critical section':'release()'}</code></div></>:<p className="muted">Select a thread to inspect it.</p>}
            </section>
            <section className="panel concept-card"><div className="concept-top"><span className="concept-icon">🔑</span><span className="section-kicker">CORE CONCEPT</span></div><h3>Semaphore = Limited permits</h3><p>ఒక parking lot లో 3 slots మాత్రమే ఉంటే, ఒకేసారి 3 cars మాత్రమే park చేయగలవు. మిగతావి wait చేయాలి. ఇదే Semaphore idea.</p><div className="method-row"><code>acquire()</code><span>Take a permit</span></div><div className="method-row"><code>release()</code><span>Return a permit</span></div></section>
          </aside>
        </div>
        <section className="bottom-grid"><div className="panel code-panel"><div className="panel-head compact"><div><span className="section-kicker">REAL JAVA CODE</span><h2>What the simulator represents</h2></div><Code2 size={19}/></div><pre className="code-block"><code><span className="code-purple">Semaphore</span> dbPermits = <span className="code-purple">new</span> Semaphore({permits});{`\n\n`}dbPermits.acquire();{`\n`}<span className="code-purple">try</span> {'{'}{`\n    `}queryDatabase();{`\n`}{'}'} <span className="code-purple">finally</span> {'{'}{`\n    `}dbPermits.release();{`\n`}{'}'}</code></pre><p className="code-note"><ShieldCheck size={14}/> Always release in <code>finally</code> so exceptions don't leak permits.</p></div>
          <div className="panel insight-panel"><div className="panel-head compact"><div><span className="section-kicker">REAL-WORLD CONNECTION</span><h2>In a Spring Boot API</h2></div><Gauge size={19}/></div><p>Imagine 100 incoming API requests but you want at most 10 expensive report-generation jobs to run concurrently.</p><div className="flow-mini"><span>100 requests</span><ArrowRight size={16}/><span className="flow-gate">Semaphore<br/><b>10 permits</b></span><ArrowRight size={16}/><span>10 active jobs</span></div><small>Note: Semaphore limits concurrent work. A connection pool such as HikariCP separately manages actual database connections.</small></div></section>
      </>}

      {tab==='map' && <section className="map-view"><div className="hero-row"><div><div className="eyebrow"><span className="pulse"/> YOUR PDF · SECTION 02</div><h1>Concurrency <em>Quest Map</em></h1><p>All 57 questions from “Multithreading, Concurrency & JMM” in your interview PDF, grouped into learning missions.</p></div><div className="map-progress"><b>{completed.size}/57</b><span>QUESTS CLEARED</span><div className="progress-line"><span style={{width:`${completed.size/57*100}%`}}/></div></div></div><div className="map-summary"><div><b>57</b><span>Questions</span></div><div><b>7</b><span>Learning zones</span></div><div><b>{xp}</b><span>XP earned</span></div><div><b>{completed.size===57?'100%':Math.round(completed.size/57*100)+'%'}</b><span>Completion</span></div></div><div className="search-box"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search questions, e.g. volatile, deadlock, ThreadLocal..."/><kbd>⌘ K</kbd></div>
        {search?<div className="question-list">{questionList.map(q=><QuestionCard key={q.number} q={q} expanded={expanded===q.number} onToggle={()=>setExpanded(expanded===q.number?null:q.number)} complete={completed.has(q.number)} onComplete={()=>markComplete(q.number)}/>)}</div>:<div className="zone-grid">{groups.map(g=>{const qs=questions.filter(q=>g.ids.includes(q.number));const cleared=qs.filter(q=>completed.has(q.number)).length;return <div className="zone-card" key={g.name}><div className="zone-card-top"><span className="zone-emoji">{g.icon}</span><span className="zone-range">{g.range}</span></div><h3>{g.name}</h3><p>{qs.length} questions · {cleared} cleared</p><div className="progress-line"><span style={{width:`${qs.length?cleared/qs.length*100:0}%`}}/></div><div className="zone-questions">{qs.map(q=><button key={q.number} onClick={()=>setExpanded(expanded===q.number?null:q.number)} className={completed.has(q.number)?'mini-q cleared':'mini-q'}><span>Q2.{q.number}</span><b>{q.title}</b>{completed.has(q.number)?<Check size={15}/>:<ChevronDown size={15}/>}</button>)}</div>{qs.some(q=>expanded===q.number)&&qs.filter(q=>expanded===q.number).map(q=><div className="inline-detail" key={q.number}><b>{q.title}</b><p>{q.answer}</p>{q.example&&<pre>{q.example}</pre>}<button className="tiny-btn" onClick={()=>markComplete(q.number)}>{completed.has(q.number)?'Cleared ✓':'Mark as cleared +20 XP'}</button></div>)}</div>})}</div>}
        </section>}

      {tab==='challenge' && <section className="challenge-view"><div className="hero-row"><div><div className="eyebrow"><span className="pulse"/> THINK BEFORE YOU RUN</div><h1>Boss <em>Challenge</em></h1><p>Predict the behavior first. Then run the simulation to verify your mental model.</p></div><div className="boss-avatar">👾</div></div><div className="challenge-card panel"><div className="boss-head"><span className="boss-tag">BOSS 01 · SEMAPHORE</span><span className="reward"><Coins size={15}/> +50 XP</span></div><h2>You have 3 permits and 8 threads.</h2><p>All 8 threads call <code>acquire()</code> at almost the same time. Before any thread releases a permit, how many can enter the critical section?</p><div className="answer-grid">{['1','2','3','8'].map(v=><button key={v} className={challengeAnswer===v?'answer-option chosen':'answer-option'} onClick={()=>{setChallengeAnswer(v);setChallengeChecked(false)}}><b>{v}</b><span>{v==='1'?'One thread':v==='2'?'Two threads':v==='3'?'Three threads':'All threads'}</span></button>)}</div><button className="primary-btn" disabled={!challengeAnswer} onClick={challengeSubmit}>Lock in my prediction <ArrowRight size={16}/></button>{challengeChecked&&<div className={challengeAnswer==='3'?'feedback good':'feedback bad'}>{challengeAnswer==='3'?'Correct! Semaphore(3) starts with 3 permits, so 3 threads acquire immediately. The remaining 5 wait.':'Not quite. Think of permits as tokens: each entering thread must take one. Three permits allow three threads in at once.'}</div>}<div className="challenge-footer"><span><BrainCircuit size={15}/> Interview thinking drill</span><span>Based on PDF Q2.20</span></div></div><div className="panel followup"><h3>Now prove it visually</h3><p>Go to Semaphore Lab, set capacity to 3, add 8 threads and press Start. Watch the active count never exceed 3.</p><button className="secondary-btn" onClick={()=>setTab('simulator')}>Open Semaphore Lab <ArrowRight size={15}/></button></div></section>}

      {tab==='debug' && <section className="debug-view"><div className="hero-row"><div><div className="eyebrow"><span className="pulse"/> DEBUGGING ARENA</div><h1>Find the <em>permit leak</em></h1><p>A real interview-style bug. Read the code, spot the failure path and choose the fix.</p></div><div className="bug-avatar">🐛</div></div><div className="debug-grid"><div className="panel code-panel"><div className="panel-head compact"><div><span className="section-kicker">BROKEN JAVA CODE</span><h2>What could go wrong?</h2></div><span className="bug-label">BUG FOUND?</span></div><pre className="code-block bug-code">{snippets.buggy.split('\n').map((line,i)=><div className={i===4?'bug-line':''} key={i}><span className="line-no">{i+1}</span>{line||' '}</div>)}</pre><p className="code-note warning-note"><Bug size={14}/> If accessSharedResource() throws an exception, execution skips release().</p></div><div className="panel debug-options"><span className="section-kicker">CHOOSE THE FIX</span><h2>How would you fix it?</h2>{[{id:'finally',title:'Move release() into finally',desc:'Permit is returned even if the operation throws.'},{id:'sleep',title:'Add Thread.sleep(1000)',desc:'Give other threads time to acquire.'},{id:'more',title:'Increase permits to 100',desc:'Avoid waiting by allowing more threads.'}].map(o=><button key={o.id} onClick={()=>{setDebugChoice(o.id);setDebugChecked(false)}} className={debugChoice===o.id?'debug-option selected':'debug-option'}><span className="radio-dot"/><span><b>{o.title}</b><small>{o.desc}</small></span></button>)}<button className="primary-btn" disabled={!debugChoice} onClick={debugSubmit}>Submit fix <Check size={16}/></button>{debugChecked&&<div className={debugChoice==='finally'?'feedback good':'feedback bad'}>{debugChoice==='finally'?'Exactly. Use try/finally. This prevents permit leakage and keeps the concurrency limit reliable.':'That does not guarantee release after an exception. The correct fix is to put the protected operation in try and release() in finally.'}</div>}</div></div><div className="panel interview-box"><span className="section-kicker">INTERVIEW FOLLOW-UP</span><h3>Why is permit leakage dangerous?</h3><p>Repeated failures can permanently reduce available permits. Eventually the semaphore reaches zero and all future threads block, even though the resource is actually free.</p><code>acquire → try {`{ work(); }`} finally {`{ release(); }`}</code></div></section>}

      <footer className="footer"><span>JAVA QUEST · BUILT FOR YOUR 2–3 YOE INTERVIEW PREP</span><span>Source curriculum: Java Full-Stack Interview Answers · Section 02</span></footer>
    </main>
    {toast&&<div className="toast"><CheckCircle2 size={17}/>{toast}</div>}
  </div>;
}

function Stat({icon,label,value,tone}){return <div className="stat-card"><div className={`stat-icon ${tone}`}>{icon}</div><div><span>{label}</span><b>{value}</b></div></div>}
function QuestionCard({q,expanded,onToggle,complete,onComplete}){return <div className="question-card"><button className="question-head" onClick={onToggle}><span className="q-num">Q2.{q.number}</span><b>{q.title}</b>{complete&&<CheckCircle2 className="cleared-icon" size={17}/>}<ChevronDown className={expanded?'rotate':''} size={17}/></button>{expanded&&<div className="question-body"><div className="section-kicker">ANSWER FROM YOUR PDF</div><p>{q.answer}</p>{q.example&&<><div className="section-kicker">EXAMPLE</div><pre>{q.example}</pre></>}<button className="tiny-btn" onClick={onComplete}>{complete?'Already cleared ✓':'Mark as cleared · +20 XP'}</button></div>}</div>}

export default App;
