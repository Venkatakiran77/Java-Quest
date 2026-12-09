// Module 1 — Thread lifecycle + start() vs run()
// Everything the UI needs is data here. A new module = a new file shaped like this + a small Lab component.
// Source questions (from questions.json / the PDF): Q2.6, Q2.8, Q2.9, Q2.10, Q2.11.

export const threadLifecycle = {
  id: 'thread-lifecycle',
  number: 1,
  total: 12,
  questionIds: [6, 8, 9, 10, 11],
  xp: { predict: 30, debug: 50, quiz: 20, complete: 100 },
  passMark: 4, // quiz answers needed (out of quiz.length) for module completion

  predictions: {
    lifecycle: {
      tag: 'PREDICT FIRST · LIFECYCLE',
      question: 'Thread-0 is inside synchronized (lock) and calls Thread.sleep(1000). What does getState() show, and what happens to the lock?',
      code: 'synchronized (lock) {\n    Thread.sleep(1000);   // <- state? lock?\n}',
      options: [
        { id: 'a', label: 'WAITING — the lock is released' },
        { id: 'b', label: 'TIMED_WAITING — the lock is still held' },
        { id: 'c', label: 'BLOCKED — the lock is released' },
        { id: 'd', label: 'RUNNABLE — the lock is still held' },
      ],
      answer: 'b',
      explain: 'sleep(ms) is a timed wait, so the state is TIMED_WAITING, and sleep() never releases monitors. Other threads that try to enter synchronized (lock) become BLOCKED. Only wait() releases the lock (PDF Q2.10).',
      verify: 'Verify: press "enter synchronized (free)", then "sleep(1000)" and watch the lock chip.',
    },
    startrun: {
      tag: 'PREDICT FIRST · start() vs run()',
      question: 'main calls t.run() directly (not start()). What does Thread.currentThread().getName() print inside run(), and what is t.getState() afterwards?',
      code: 'Thread t = new Thread(() ->\n    System.out.println(Thread.currentThread().getName()));\nt.run();',
      options: [
        { id: 'a', label: '"Thread-0" and TERMINATED' },
        { id: 'b', label: '"main" and NEW' },
        { id: 'c', label: '"main" and TERMINATED' },
        { id: 'd', label: '"Thread-0" and NEW' },
      ],
      answer: 'b',
      explain: 'run() is an ordinary method call, so it executes on the calling thread (main). The Thread object was never started, so its state is still NEW (PDF Q2.8).',
      verify: 'Verify: pick the t.run() scenario and press Start.',
    },
  },

  debug: {
    kicker: 'REALISTIC BUG · REPORT SERVICE',
    title: 'Why is the "parallel" export still slow?',
    lines: [
      '@Service',
      'class ReportService {',
      '    void generateAll(List<Report> reports) {',
      '        for (Report r : reports) {',
      '            Thread t = new Thread(() -> render(r));',
      '            t.run();   // intended: render in parallel',
      '        }',
      '    }',
      '}',
    ],
    bugLine: 5,
    note: 'Each report takes 2 s. With 10 reports the HTTP request still takes ~20 s and every report prints the request thread name.',
    options: [
      { id: 'start', title: 'Replace t.run() with t.start()', desc: 'start() creates a real thread per report; run() just calls the method on the request thread.' },
      { id: 'sync', title: 'Mark render() as synchronized', desc: 'Protect the method so threads do not collide.' },
      { id: 'prio', title: 'Call t.setPriority(Thread.MAX_PRIORITY)', desc: 'Make the rendering "more important" to the scheduler.' },
    ],
    answer: 'start',
    good: 'Exactly. run() executes sequentially on the calling thread — no new thread exists. start() gives each task its own thread. (In production prefer a bounded ExecutorService instead of raw threads — Module 9.)',
    bad: {
      sync: 'synchronized would make things even more serial. The real problem is that no new threads exist at all.',
      prio: 'Priority is only a scheduler hint for threads that exist. Nothing was started, so there is nothing to prioritise.',
    },
  },

  quiz: [
    { q: 'Which state is a thread in while waiting to enter a synchronized block that another thread holds?', options: ['WAITING', 'BLOCKED', 'TIMED_WAITING', 'RUNNABLE'], answer: 1, why: 'Waiting for a monitor lock is BLOCKED. WAITING/TIMED_WAITING are for wait(), join() and sleep().' },
    { q: 'What happens if you call start() twice on the same Thread object?', options: ['It runs a second time', 'IllegalThreadStateException', 'A second thread is created', 'Nothing happens'], answer: 1, why: 'start() is only legal in state NEW. A thread can never be restarted.' },
    { q: 'Which call releases the monitor lock the thread holds?', options: ['Thread.sleep(500)', 'Object.wait()', 'Thread.yield()', 'otherThread.join()'], answer: 1, why: 'wait() releases the monitor. sleep(), yield() and join() keep any locks you already hold.' },
    { q: 'Thread.sleep(1000) puts the calling thread in which state?', options: ['BLOCKED', 'WAITING', 'TIMED_WAITING', 'TERMINATED'], answer: 2, why: 'A wait with a time limit is TIMED_WAITING. After the time passes the thread returns to RUNNABLE.' },
    { q: 'A service calls task.run() hoping to execute in the background. What really happens?', options: ['A new thread runs it', 'It runs on the calling thread and blocks it', 'It runs in the ForkJoin common pool', 'It throws an exception'], answer: 1, why: 'run() is a normal method call. Only start() creates a thread.' },
  ],

  followUps: {
    6: 'Can the same Runnable instance be passed to two different Threads? What must you watch out for?',
    8: 'What does t.getState() return if you only ever called t.run() on it?',
    9: 'A thread dump shows 200 threads BLOCKED on the same monitor. What does that suggest?',
    10: 'Why must wait() be called inside synchronized? What exception do you get otherwise?',
    11: 'Would you rely on Thread.yield() for correctness? Why not?',
  },

  realWorld: {
    kicker: 'REAL-WORLD CONNECTION',
    title: 'In a Spring Boot API',
    body: 'Take a thread dump (jstack or Actuator) during a slow request. Many BLOCKED threads on one monitor point to lock contention. Idle pool workers appear as WAITING or TIMED_WAITING. Threads stuck in socket I/O often still show RUNNABLE.',
    flow: ['HTTP request thread', '@Async proxy', 'task-1 worker'],
    note: 'Classic trap: calling an @Async method from another method of the same class bypasses the Spring proxy, so it runs on the caller thread. That is the run()-instead-of-start() mistake in disguise.',
  },
};

/* ---------------- State explanations (Telugu script + English technical terms) ---------------- */
export const STATES = {
  NEW: { sub: 'not started', icon: '🥚', java: 'new Thread(task)', en: 'Thread object created, start() not called yet. No OS thread exists.', te: 'Thread object తయారైంది (new Thread(task)), కానీ ఇంకా start() call చేయలేదు. ఈ దశలో నిజమైన OS thread ఇంకా పుట్టలేదు — కేవలం Java object మాత్రమే ఉంది.' },
  RUNNABLE: { sub: 'ready or running', icon: '🏃', java: 'ready or running', en: 'Ready to run or running on a CPU. The scheduler decides when it gets CPU time.', te: 'start() తర్వాత thread పని చేయడానికి సిద్ధంగా ఉంది లేదా CPU మీద run అవుతోంది. JVM లో "ready" మరియు "running" రెండూ RUNNABLE లోనే వస్తాయి. ఏ thread కి ఎప్పుడు CPU ఇవ్వాలో scheduler నిర్ణయిస్తుంది.' },
  BLOCKED: { sub: 'lock is busy', icon: '⛔', java: 'synchronized (lock) — lock busy', en: 'Waiting to enter a synchronized block because another thread owns the monitor.', te: 'ఈ thread synchronized block లోకి enter అవ్వాలనుకుంటోంది, కానీ ఆ monitor lock ఇంకో thread దగ్గర ఉంది. Lock free అయ్యే వరకు thread BLOCKED లో ఆగిపోతుంది.' },
  WAITING: { sub: 'wait() / join()', icon: '⏳', java: 'wait() / join()', en: 'Waiting indefinitely (no timeout) for notify() or for another thread to finish.', te: 'Thread అనిర్దిష్ట సమయం వరకు (timeout లేకుండా) వేచి ఉంది. wait() లేదా join() call చేసినప్పుడు ఇలా అవుతుంది. ఇంకో thread notify() చేయాలి, లేదా join చేస్తున్న thread పూర్తవ్వాలి. wait() అయితే lock release అవుతుంది.' },
  TIMED_WAITING: { sub: 'sleep(ms) / wait(ms)', icon: '⏱️', java: 'sleep(ms) / wait(ms) / join(ms)', en: 'Waiting for a limited time. Returns to RUNNABLE when the time is up. sleep() keeps its locks.', te: 'Thread నిర్దిష్ట సమయం వరకు మాత్రమే వేచి ఉంది — Thread.sleep(1000), wait(timeout), join(timeout). సమయం ముగిసాక మళ్లీ RUNNABLE అవుతుంది. గుర్తుంచుకోండి: sleep() సమయంలో locks release అవ్వవు.' },
  TERMINATED: { sub: 'run() returned', icon: '🏁', java: 'run() returned', en: 'run() finished (or threw). The thread can never be started again.', te: 'run() method పూర్తయింది (లేదా uncaught exception వచ్చింది). ఈ thread ని మళ్లీ start() చేయలేరు — చేస్తే IllegalThreadStateException వస్తుంది.' },
};

export const ENTITIES = {
  main: { icon: '🧵', name: 'main thread', java: 'public static void main(...)', en: 'The first thread the JVM starts. A direct t.run() executes on this thread, like any method call.', te: 'ఇది JVM మొదలైనప్పుడు ఉండే మొదటి thread, main() ని అదే నడుపుతుంది. t.run() అని నేరుగా call చేస్తే run() కూడా ఇదే main thread లో, ఒక సాధారణ method లాగా execute అవుతుంది — కొత్త thread ఏదీ రాదు.' },
  worker: { icon: '🧶', name: 'Thread-0', java: 't.start()', en: 'Created by start(): its own call stack, and run() executes inside it. main does not wait.', te: 't.start() call చేస్తే JVM కొత్త call stack తో కొత్త thread (Thread-0) create చేస్తుంది, run() దాని లోపల execute అవుతుంది. అందుకే Thread.currentThread().getName() "Thread-0" అని print చేస్తుంది. main thread ఆగదు — వెంటనే ముందుకు వెళ్తుంది.' },
  scheduler: { icon: '🎛️', name: 'OS / JVM scheduler', java: '(not in your code)', en: 'Decides which RUNNABLE thread gets CPU time. After start(), the print order of main and Thread-0 is not guaranteed.', te: 'ఏ thread కి ఎప్పుడు CPU time ఇవ్వాలో scheduler నిర్ణయిస్తుంది. start() తర్వాత main మరియు Thread-0 లో ఏది ముందు print చేస్తుందో guarantee లేదు — అందుకే output order మారవచ్చు.' },
  tobj: { icon: '📦', name: 'Thread object t', java: 'Thread t = new Thread(task)', en: 'Just a Java object. Its state stays NEW until start() is called; calling run() directly does not change it.', te: 't అనేది కేవలం ఒక Java object. new Thread(task) చేసినప్పుడు state NEW. t.run() నేరుగా పిలిస్తే ఈ state మారదు — ఎందుకంటే thread ఎప్పుడూ start అవ్వలేదు.' },
};

export const CONCEPTS = {
  lifecycle: { icon: '🔄', title: 'Thread = a worker with a life story', te: 'ఒక Thread కి ఒక జీవిత చక్రం ఉంటుంది: పుట్టడం (NEW) → పని చేయడం (RUNNABLE) → ఆగి వేచి ఉండడం (BLOCKED / WAITING / TIMED_WAITING) → ముగియడం (TERMINATED). Thread dump లో ఈ states చూసి సమస్య ఎక్కడ ఉందో తెలుసుకోవచ్చు.', rows: [['getState()', 'Read the current state'], ['start()', 'Only legal in NEW']] },
  startrun: { icon: '🚀', title: 'start() = new worker, run() = just a call', te: 'start() అంటే కొత్త worker ని పిలవడం — అతనికి సొంత call stack ఉంటుంది. run() అంటే మీరే ఆ పని చేయడం — అదే thread లో, normal method call లా. Parallel గా run అవ్వాలంటే start() వాడాలి.', rows: [['start()', 'New thread, returns at once'], ['run()', 'Same thread, plain call']] },
};

/* ---------------- Lifecycle lab: transitions ---------------- */
export const initialThread = { name: 'NEW', holdsLock: false, waitKind: null };

export const DIAGRAM = {
  w: 150, h: 48,
  nodes: {
    NEW: { x: 90, y: 115 }, RUNNABLE: { x: 340, y: 115 }, TERMINATED: { x: 340, y: 265 },
    BLOCKED: { x: 690, y: 40 }, WAITING: { x: 690, y: 115 }, TIMED_WAITING: { x: 690, y: 190 },
  },
  edges: [
    { a: 'NEW', b: 'RUNNABLE', label: 'start()', d: 'M165 115 L265 115', lx: 215, ly: 104, dir: 'one' },
    { a: 'RUNNABLE', b: 'TERMINATED', label: 'run() returns', d: 'M340 139 L340 241', lx: 350, ly: 195, dir: 'one', anchor: 'start' },
    { a: 'RUNNABLE', b: 'BLOCKED', label: 'synchronized ⇄ lock free', d: 'M415 100 L615 45', lx: 505, ly: 56, dir: 'both' },
    { a: 'RUNNABLE', b: 'WAITING', label: 'wait()/join() ⇄ notify()', d: 'M415 115 L615 115', lx: 515, ly: 105, dir: 'both' },
    { a: 'RUNNABLE', b: 'TIMED_WAITING', label: 'sleep(ms) ⇄ timeout', d: 'M415 130 L615 185', lx: 505, ly: 178, dir: 'both' },
  ],
};

export const EVENT_BUTTONS = [
  { id: 'start', label: 'start()', hint: 'NEW → RUNNABLE' },
  { id: 'sleep', label: 'Thread.sleep(1000)', hint: '→ TIMED_WAITING' },
  { id: 'timeout', label: 'time elapsed', hint: '→ RUNNABLE' },
  { id: 'acquire', label: 'enter synchronized (free)', hint: 'holds lock, keeps running' },
  { id: 'syncBusy', label: 'enter synchronized (busy)', hint: '→ BLOCKED' },
  { id: 'lockFree', label: 'owner releases lock', hint: '→ RUNNABLE' },
  { id: 'wait', label: 'lock.wait()', hint: '→ WAITING, releases lock' },
  { id: 'join', label: 'helper.join()', hint: '→ WAITING' },
  { id: 'wake', label: 'notify() / join ends', hint: '→ RUNNABLE' },
  { id: 'finish', label: 'run() returns', hint: '→ TERMINATED' },
  { id: 'startAgain', label: 'start() again', hint: 'throws exception', danger: true },
];

export function canFire(t, id) {
  switch (id) {
    case 'start': return t.name === 'NEW';
    case 'startAgain': return t.name !== 'NEW';
    case 'sleep': case 'join': case 'finish': case 'wait': return t.name === 'RUNNABLE';
    case 'timeout': return t.name === 'TIMED_WAITING';
    case 'acquire': case 'syncBusy': return t.name === 'RUNNABLE' && !t.holdsLock;
    case 'lockFree': return t.name === 'BLOCKED';
    case 'wake': return t.name === 'WAITING';
    default: return false;
  }
}

// Returns { next, text, key } on success or { error, key } for a teaching error.
export function applyEvent(t, id) {
  switch (id) {
    case 'start': return { key: 'start', next: { ...t, name: 'RUNNABLE' }, text: 'worker.start() → the JVM creates the thread and schedules it: NEW → RUNNABLE.' };
    case 'startAgain': return { key: 'startAgain', error: `IllegalThreadStateException — start() is only legal in NEW (state is ${t.name}). A thread can never be restarted.` };
    case 'sleep': return { key: 'sleep', next: { ...t, name: 'TIMED_WAITING', waitKind: 'sleep' }, text: `Thread.sleep(1000) → TIMED_WAITING. ${t.holdsLock ? 'The monitor is STILL held — sleep() never releases locks.' : 'No lock is held.'}` };
    case 'timeout': return { key: 'timeout', next: { ...t, name: 'RUNNABLE', waitKind: null }, text: 'Sleep time elapsed → back to RUNNABLE (waiting for CPU).' };
    case 'acquire': return { key: 'acquire', next: { ...t, holdsLock: true }, text: 'synchronized (lock): monitor was free, so the thread enters and keeps running (RUNNABLE).' };
    case 'syncBusy': return { key: 'syncBusy', next: { ...t, name: 'BLOCKED' }, text: 'synchronized (lock): another thread owns the monitor → BLOCKED until it is released.' };
    case 'lockFree': return { key: 'lockFree', next: { ...t, name: 'RUNNABLE', holdsLock: true }, text: 'The other thread released the monitor; worker acquires it → RUNNABLE.' };
    case 'wait':
      if (!t.holdsLock) return { key: 'wait', error: 'IllegalMonitorStateException — wait() must be called while holding the monitor (inside synchronized).' };
      return { key: 'wait', next: { ...t, name: 'WAITING', holdsLock: false, waitKind: 'wait' }, text: 'lock.wait() → WAITING, and the monitor is RELEASED so others can enter.' };
    case 'join': return { key: 'join', next: { ...t, name: 'WAITING', waitKind: 'join' }, text: `helper.join() → WAITING until helper terminates. ${t.holdsLock ? 'Locks already held are NOT released.' : ''}` };
    case 'wake':
      return t.waitKind === 'join'
        ? { key: 'joinEnd', next: { ...t, name: 'RUNNABLE', waitKind: null }, text: 'helper finished → join() returns → RUNNABLE.' }
        : { key: 'notify', next: { ...t, name: 'RUNNABLE', holdsLock: true, waitKind: null }, text: 'notify() received and monitor re-acquired → RUNNABLE. (Briefly BLOCKED if the notifier still held the monitor.)' };
    case 'finish': return { key: 'finish', next: { ...t, name: 'TERMINATED', holdsLock: false }, text: 'run() returned → TERMINATED. This thread can never be started again.' };
    default: return { key: id, error: 'Unknown event' };
  }
}

// Guided "auto-play" path: one decision per state, remembering what was already shown.
export function nextGuided(t, used) {
  switch (t.name) {
    case 'NEW': return 'start';
    case 'TIMED_WAITING': return 'timeout';
    case 'BLOCKED': return 'lockFree';
    case 'WAITING': return 'wake';
    case 'RUNNABLE':
      if (!used.has('sleep')) return 'sleep';
      if (!t.holdsLock && !used.has('syncBusy')) return 'syncBusy';
      if (t.holdsLock && !used.has('wait')) return 'wait';
      return 'finish';
    default: return null;
  }
}

export function lockInfo(t) {
  if (t.holdsLock) return { cls: 'mine', text: t.name === 'TIMED_WAITING' ? 'held by Worker-0 (sleep does NOT release it)' : 'held by Worker-0' };
  if (t.name === 'BLOCKED') return { cls: 'other', text: 'held by Thread-1 (another thread)' };
  return { cls: 'free', text: 'free' };
}

/* ---------------- Lifecycle lab: code ---------------- */
export const LIFECYCLE_CODE = [
  { code: 'Runnable task = () -> {', en: 'Defines the work. Nothing runs yet.', te: 'ఇది thread చేయాల్సిన పని మాత్రమే — ఇంకా execute అవ్వదు.' },
  { code: '    try {', en: 'sleep/wait/join can throw InterruptedException.' },
  { code: '        Thread.sleep(1000);', on: ['sleep', 'timeout'], en: 'Pauses ~1 s → TIMED_WAITING. Held locks are kept. After the time it is RUNNABLE again.', te: 'sleep లో thread TIMED_WAITING; locks release అవ్వవు.' },
  { code: '        helper.join();', on: ['join', 'joinEnd'], en: 'Waits for helper to finish → WAITING (no timeout). Back to RUNNABLE when helper terminates.', te: 'helper పూర్తయ్యే వరకు WAITING.' },
  { code: '        synchronized (lock) {', on: ['acquire', 'syncBusy', 'lockFree'], en: 'Needs the monitor of lock. If another thread owns it → BLOCKED until released.', te: 'Lock వేరే thread దగ్గర ఉంటే BLOCKED.' },
  { code: '            lock.wait();', on: ['wait', 'notify'], en: 'Releases the monitor and waits for notify() → WAITING. After notify it must re-acquire the monitor.', te: 'wait() lock ని release చేస్తుంది; notify() కోసం WAITING.' },
  { code: '        }', en: 'Leaving the block releases the monitor.' },
  { code: '    } catch (InterruptedException e) {', en: 'Reached if another thread interrupts a waiting thread.' },
  { code: '        Thread.currentThread().interrupt();', en: 'Restore the interrupt flag instead of swallowing it.' },
  { code: '    }', en: '' },
  { code: '};', on: ['finish'], en: 'When run() returns (or throws) the thread becomes TERMINATED.', te: 'run() ముగిస్తే TERMINATED.' },
  { code: '', en: '' },
  { code: 'Thread worker = new Thread(task, "Worker-0");', on: ['init'], en: 'Creates only the Thread object. State: NEW. No OS thread yet.', te: 'ఇక్కడ object మాత్రమే — state NEW.' },
  { code: 'System.out.println(worker.getState()); // NEW', on: ['init'], en: 'getState() lets you observe the lifecycle (useful in logs and tests).' },
  { code: 'worker.start();', on: ['start', 'startAgain'], en: 'JVM creates a real thread → RUNNABLE. A second start() throws IllegalThreadStateException.', te: 'start() తో కొత్త thread పుడుతుంది; రెండోసారి start() చేస్తే exception.' },
];

/* ---------------- start() vs run() scenarios ---------------- */
// step = { line, text, te, main?: {label, kind}, worker?: {label, kind}, out?: [{t, lane}], tState }
export const SCENARIOS = {
  run: {
    label: 't.run()',
    ghost: 'start() was never called, so Thread-0 never exists',
    code: [
      'Runnable task = () ->',
      '    System.out.println(Thread.currentThread().getName());',
      'Thread t = new Thread(task);',
      't.run();   // ordinary method call',
    ],
    steps: [
      { line: 2, tState: 'NEW', main: { label: 'new Thread(task)', kind: 'call' }, text: 'main creates a Thread object. State: NEW.', te: 'main thread ఒక Thread object తయారు చేసింది — state NEW.' },
      { line: 3, tState: 'NEW', main: { label: 't.run()', kind: 'call' }, text: 'main calls run() like any normal method. The JVM does NOT create a thread.', te: 'run() ని main thread నేరుగా పిలిచింది — కొత్త thread రాలేదు.' },
      { line: 1, tState: 'NEW', main: { label: 'println → "main"', kind: 'work' }, out: [{ t: 'main', lane: 'main' }], text: 'The task body runs on main\'s own call stack, so getName() is "main".', te: 'Task main thread stack లోనే run అయింది, అందుకే పేరు "main".' },
      { line: 3, tState: 'NEW', main: { label: 'run() returns', kind: 'end' }, text: 'Back in main. t is still NEW — it was never started. Nothing ran in parallel.', te: 'Parallel గా ఏదీ run అవ్వలేదు. t ఇంకా NEW లోనే ఉంది.' },
    ],
  },
  start: {
    label: 't.start()',
    code: [
      'Runnable task = () ->',
      '    System.out.println(Thread.currentThread().getName());',
      'Thread t = new Thread(task);',
      't.start();   // JVM creates Thread-0',
      'System.out.println("main continues");',
    ],
    steps: [
      { line: 2, tState: 'NEW', main: { label: 'new Thread(task)', kind: 'call' }, text: 'main creates a Thread object. State: NEW.', te: 'ముందు Thread object — state NEW.' },
      { line: 3, tState: 'RUNNABLE', main: { label: 't.start()', kind: 'call' }, worker: { label: 'thread created', kind: 'spawn' }, text: 'start() asks the JVM for a NEW thread with its own call stack, then returns immediately.', te: 'start() కొత్త thread ని create చేసి వెంటనే return అవుతుంది — main ఆగదు.' },
      { line: 4, tState: 'RUNNABLE', main: { label: 'println("main continues")', kind: 'work' }, worker: { label: 'run() → println', kind: 'work' }, out: [{ t: 'main continues', lane: 'main' }, { t: 'Thread-0', lane: 'worker' }], text: 'Both threads now run concurrently. Their print order is decided by the scheduler, not by your code.', te: 'ఇప్పుడు రెండు threads concurrent గా run అవుతున్నాయి. Output order scheduler ఇష్టం.' },
      { line: 1, tState: 'TERMINATED', worker: { label: 'run() ends', kind: 'end' }, text: 'Thread-0 finished: TERMINATED. getName() inside run() was "Thread-0", proving a different thread ran it.', te: 'Thread-0 పని పూర్తయింది — TERMINATED.' },
    ],
  },
  twice: {
    label: 'start() twice',
    code: [
      'Runnable task = () ->',
      '    System.out.println(Thread.currentThread().getName());',
      'Thread t = new Thread(task);',
      't.start();   // OK: NEW → RUNNABLE',
      't.start();   // IllegalThreadStateException',
    ],
    steps: [
      { line: 2, tState: 'NEW', main: { label: 'new Thread(task)', kind: 'call' }, text: 'main creates the Thread object. State: NEW.', te: 'Thread object తయారైంది — NEW.' },
      { line: 3, tState: 'RUNNABLE', main: { label: 't.start()', kind: 'call' }, worker: { label: 'thread created', kind: 'spawn' }, text: 'First start() is legal: NEW → RUNNABLE and Thread-0 begins.', te: 'మొదటి start() సరైనదే.' },
      { line: 1, tState: 'TERMINATED', worker: { label: 'run() → println', kind: 'work' }, out: [{ t: 'Thread-0', lane: 'worker' }], text: 'Thread-0 prints its name and finishes → TERMINATED.', te: 'Thread-0 పని చేసి TERMINATED అయింది.' },
      { line: 4, tState: 'TERMINATED', main: { label: 't.start() again', kind: 'error' }, out: [{ t: 'Exception in thread "main" java.lang.IllegalThreadStateException', lane: 'err' }], text: 'The state is no longer NEW, so start() refuses — even if the thread already finished. A Thread object cannot be reused.', te: 'State NEW కాదు కాబట్టి start() exception ఇస్తుంది. Thread ని మళ్లీ వాడలేరు.' },
    ],
  },
};
