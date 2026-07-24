"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import {Question, questions} from "./data/questions";

// Normalizes user input and stored answers so formatting differences do not affect comparison.
const clean = (value: string) =>
  value.trim().toLocaleLowerCase().replace(/[\s·.,，。'’\-]/g, "");

// Returns an integer in [0, maxExclusive). Rejection sampling avoids modulo bias.
// crypto.getRandomValues is preferred; Math.random is only a compatibility fallback.
function secureRandomInt(maxExclusive: number) {
  if (typeof crypto === "undefined" || !crypto.getRandomValues) {
    return Math.floor(Math.random() * maxExclusive);
  }

  const values = new Uint32Array(1);
  const limit = 0x100000000 - (0x100000000 % maxExclusive);
  do {
    crypto.getRandomValues(values);
  } while (values[0] >= limit);

  return values[0] % maxExclusive;
}

// Returns a shuffled copy using Fisher-Yates, leaving the original array unchanged.
// <T> makes this generic; avoidFirst optionally prevents a given item from appearing first.
function shuffle<T>(items: T[], avoidFirst?: T) {
  const next = [...items];
  for (let i = next.length - 1; i > 0; i--) {
    const j = secureRandomInt(i + 1);
    [next[i], next[j]] = [next[j], next[i]];
  }

  if (next.length > 1 && avoidFirst !== undefined && next[0] === avoidFirst) {
    const swapIndex = 1 + secureRandomInt(next.length - 1);
    [next[0], next[swapIndex]] = [next[swapIndex], next[0]];
  }

  return next;
}

// The page's React component: owns the game state, event handlers, and rendered UI.
export default function Home() {
  // React state: each setter updates its value and schedules the component to render again.
  const [order, setOrder] = useState<number[]>(() => questions.map((_, i) => i));
  const [position, setPosition] = useState(0);
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState<"idle" | "correct" | "wrong">("idle");
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState(0);
  const [answered, setAnswered] = useState(0);
  // Holds the real <input> DOM element without causing re-renders when it changes.
  const inputRef = useRef<HTMLInputElement>(null);

  // Runs once after the component mounts in the browser: shuffle questions and load saved best streak.
  useEffect(() => {
    setOrder(shuffle(questions.map((_, i) => i)));
    const saved = Number(localStorage.getItem("capital-quiz-best") || 0);
    setBest(saved);
  }, []);

  // Values derived from current state; they do not need their own useState variables.
  const question = questions[order[position] ?? 0];
  const accuracy = useMemo(
    () => (answered ? Math.round((score / answered) * 100) : 0),
    [answered, score],
  );

  // Handles form submission, checks the answer, and updates score/streak/result state.
  function submit(event: FormEvent) {
    event.preventDefault();
    if (!answer.trim() || result !== "idle") return;
    const isCorrect = question.answers.some((item) => clean(item) === clean(answer));
    setAnswered((value) => value + 1);
    if (isCorrect) {
      const nextStreak = streak + 1;
      const nextScore = score + 1;
      setResult("correct");
      setScore(nextScore);
      setStreak(nextStreak);
      if (nextStreak > best) {
        setBest(nextStreak);
        localStorage.setItem("capital-quiz-best", String(nextStreak));
      }
    } else {
      setResult("wrong");
      setStreak(0);
    }
  }

  // Advances within the shuffled order, or starts a newly shuffled round at the end.
  function nextQuestion() {
    const next = position + 1;
    if (next >= order.length) {
      setOrder(shuffle(questions.map((_, i) => i), order[position]));
      setPosition(0);
    } else {
      setPosition(next);
    }
    setAnswer("");
    setResult("idle");
    requestAnimationFrame(() => inputRef.current?.focus());
  }

  // While feedback is visible, listen for Enter globally; the returned function removes the listener.
  useEffect(() => {
    if (result === "idle") return;

    const handleEnter = (event: KeyboardEvent) => {
      if (event.key === "Enter") {
        event.preventDefault();
        nextQuestion();
      }
    };

    window.addEventListener("keydown", handleEnter);
    return () => window.removeEventListener("keydown", handleEnter);
  }, [result, position, order]);

  // Starts a fresh round and clears session statistics, but keeps the saved best streak.
  function resetGame() {
    setOrder(shuffle(questions.map((_, i) => i), order[position]));
    setPosition(0);
    setAnswer("");
    setResult("idle");
    setScore(0);
    setStreak(0);
    setAnswered(0);
    requestAnimationFrame(() => inputRef.current?.focus());
  }

  return (
    <main className="page-shell">
      <div className="map-dots" aria-hidden="true" />
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark">◎</span>
          <span>首都探险家</span>
        </div>
        <button className="reset-button" onClick={resetGame} type="button" aria-label="重新开始游戏">
          ↻ 重新开始
        </button>
      </header>

      <section className="game-layout">
        <aside className="intro-panel">
          <span className="eyebrow">CAPITAL QUEST</span>
          <h1>你对这个世界<br />有多了解？</h1>
          <p>根据国家猜出它的首都。中文、英文及常见译名都可以。</p>
          <div className="stats-grid">
            <div><strong>{score}</strong><span>答对</span></div>
            <div><strong>{accuracy}%</strong><span>正确率</span></div>
            <div><strong>{best}</strong><span>最佳连胜</span></div>
          </div>
          <div className="progress-wrap">
            <div className="progress-copy"><span>本轮进度</span><span>{position + 1} / {order.length}</span></div>
            <div className="progress-track"><span style={{ width: `${((position + 1) / order.length) * 100}%` }} /></div>
          </div>
        </aside>

        <section className={`question-card ${result}`} aria-live="polite">
          <div className="card-number">{String(position + 1).padStart(2, "0")}</div>
          <div className="flag" aria-hidden="true">{question.flag}</div>
          <span className="continent">{question.continent}</span>
          <h2>{question.country}</h2>
          <p className="country-en">{question.countryEn}</p>
          <div className="rule" />
          <p className="prompt">这个国家的首都是？</p>

          {/* Show the answer form before submission; otherwise show feedback and navigation. */}
          {result === "idle" ? (
            <form onSubmit={submit} className="answer-form">
              <label htmlFor="capital-answer" className="sr-only">输入首都名称</label>
              <input
                ref={inputRef}
                id="capital-answer"
                value={answer}
                onChange={(event) => setAnswer(event.target.value)}
                placeholder="输入中文或英文答案"
                autoComplete="off"
                autoFocus
              />
              <button type="submit" disabled={!answer.trim()}>确认答案 <span>↵</span></button>
            </form>
          ) : (
            <div className="result-panel">
              <div className="result-icon">{result === "correct" ? "✓" : "×"}</div>
              <div>
                <strong>{result === "correct" ? "回答正确！" : "差一点！"}</strong>
                <p>正确答案是 <b>{question.capital}</b></p>
              </div>
              <button type="button" onClick={nextQuestion}>下一题 → <span>按 Enter</span></button>
            </div>
          )}

          <div className="streak-line">
            <span>{streak > 0 ? "🔥" : "◇"}</span>
            当前连胜 <b>{streak}</b> 题
          </div>
        </section>
      </section>

      <footer>收录 {questions.length} 个国家 · 不区分大小写 · 支持常见译名</footer>
    </main>
  );
}
