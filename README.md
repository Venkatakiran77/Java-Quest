# Java Quest — The Concurrency Lab

A React + Vite interactive study playground based on Section 2, **Multithreading, Concurrency & JMM**, of `Java_FullStack_Interview_Answers.pdf` (57 questions).

## What works in this MVP
- Animated Semaphore parking-lot simulator with permits, active/waiting/completed threads.
- Start / pause / reset, add / remove waiting threads, change permit capacity, click threads to inspect them.
- Telugu-English explanations for the selected thread state.
- Java code mapping and Spring Boot / HikariCP real-world note.
- Boss challenge (predict concurrency before running) and bug-hunter exercise (permit leak / finally).
- Quest Map containing all 57 Q2 questions, their PDF answers and examples, searchable and grouped into seven learning zones.
- XP and completion progress.

## Module 1 — Thread Lifecycle + start() vs run() (new)
Open **Thread Lifecycle** in the sidebar. Covers PDF Q2.6, Q2.8, Q2.9, Q2.10, Q2.11.
- Lifecycle lab: clickable SVG state diagram (NEW, RUNNABLE, BLOCKED, WAITING, TIMED_WAITING, TERMINATED), event buttons, guided auto-run, lock chip, event log.
- start() vs run() lab: main / Thread-0 timeline with three scenarios (`t.run()`, `t.start()`, `start()` twice) and a console.
- Prediction challenge first (unlocks the controls), code walkthrough, debugging challenge, 5 PDF interview questions with labelled extra follow-ups, 5-question quiz, +XP, and completion marks Q2.6/8/9/10/11 cleared in the Quest Map.
- Reuse for later modules: add `src/modules/<name>.js` (config) and a small Lab component; the panels in `src/components/ModulePanels.jsx` take that config unchanged.

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. To make a production build:

```bash
npm run build
npm run preview
```

## Scope and next modules
This first build completes the Semaphore experience (PDF Q2.20–Q2.21) and loads all 57 questions into the quest map. The next simulation modules to add are thread lifecycle, wait/sleep/join, synchronized/race conditions, producer-consumer, ConcurrentHashMap, queue comparison, ReentrantLock, thread pools/CompletableFuture and JMM happens-before.

## Source fidelity
Question titles, answers and examples in the Quest Map are extracted from Section 2 of the supplied PDF. The Telugu-English narration and interactive simulation are added learning aids, not quoted PDF text.
