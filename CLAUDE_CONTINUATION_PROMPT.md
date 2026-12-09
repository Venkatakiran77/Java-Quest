# Claude continuation prompt — save credits

I uploaded the existing `JavaQuestConcurrencyLab` project and my `Java_FullStack_Interview_Answers.pdf`.

You are extending an existing React + Vite app. **Do not rebuild it from scratch, redesign the working Semaphore lab, or regenerate files that do not need changes.** First inspect `README.md`, `src/App.jsx`, `src/styles.css`, and `src/data/questions.json`.

## Source of truth
Use Section 2, **Multithreading, Concurrency & JMM**, from my PDF. It contains Q2.1–Q2.57. The JSON file already contains all 57 source-derived question titles, answers and examples. Preserve their numbering and meaning. Do not silently replace PDF answers with unrelated material. You may add clearly labelled learning explanations and examples.

## Goal
Turn the current Semaphore MVP into a complete Java Quest learning game for all 57 questions, while keeping Claude usage low.

## Credit-saving rules
1. Reuse the current layout, components, styles, question JSON and XP/progress state.
2. Do not rewrite the entire app. Make small, targeted edits.
3. Build a reusable simulation component/configuration pattern so later concepts need mostly data/config, not new UI from scratch.
4. Implement only the next requested module in each session. Do not attempt all remaining simulations in one huge response.
5. Avoid lengthy explanations in chat. Make the code changes and give a short file/change summary.
6. Do not add libraries unless essential. Prefer existing React/CSS/JavaScript and lucide-react.
7. Preserve mobile responsiveness and accessibility labels.

## Learning experience required for every concept
- Visual animation showing what happens.
- Start, pause, reset and relevant controls.
- Clickable thread/resource with a Telugu-English explanation (Telugu script plus English technical terms).
- Matching Java code and a line-by-line explanation.
- A prediction challenge before running.
- A debugging challenge with one realistic bug.
- Five interview questions (use PDF questions first; clearly label any additional practice questions).
- A short quiz and XP reward.
- A real Java/Spring Boot use case when relevant.

## Module roadmap
Implement in this order:
1. Thread lifecycle + `start()` vs `run()`
2. `wait()` vs `sleep()` vs `join()` and `yield()`
3. `synchronized`, race conditions, visibility and atomicity
4. Producer–Consumer + `BlockingQueue`
5. `ConcurrentHashMap` vs `HashMap` vs `synchronizedMap`
6. `ConcurrentLinkedQueue` vs `LinkedBlockingQueue`
7. `Semaphore` advanced scenarios (zero permits, DB/API limits, timeout, permit leak)
8. `ReentrantLock`, `tryLock`, fairness, `ReadWriteLock`
9. ExecutorService, ThreadPoolExecutor, CompletableFuture and starvation
10. Java Memory Model: visibility, reordering, happens-before, safe publication, volatile
11. ThreadLocal, context propagation and memory leaks
12. Deadlocks, nested locks and distributed/database concurrency

## Current task
Start by adding **Module 1: Thread lifecycle + `start()` vs `run()`** as a new simulation that fits the existing app. Do not remove or break the Semaphore Lab. Reuse the question bank and progress model. After implementing, run `npm run build` and fix build errors. If dependencies are unavailable, report that honestly and still provide the exact changed files.
