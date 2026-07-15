"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";

type Question = {
  country: string;
  countryEn: string;
  continent: string;
  flag: string;
  capital: string;
  answers: string[];
};

const questions: Question[] = [
  { country: "加拿大", countryEn: "Canada", continent: "北美洲", flag: "🇨🇦", capital: "渥太华 · Ottawa", answers: ["渥太华", "ottawa"] },
  { country: "澳大利亚", countryEn: "Australia", continent: "大洋洲", flag: "🇦🇺", capital: "堪培拉 · Canberra", answers: ["堪培拉", "canberra"] },
  { country: "巴西", countryEn: "Brazil", continent: "南美洲", flag: "🇧🇷", capital: "巴西利亚 · Brasília", answers: ["巴西利亚", "巴西里亚", "brasilia", "brasília"] },
  { country: "日本", countryEn: "Japan", continent: "亚洲", flag: "🇯🇵", capital: "东京 · Tokyo", answers: ["东京", "東京", "tokyo"] },
  { country: "埃及", countryEn: "Egypt", continent: "非洲", flag: "🇪🇬", capital: "开罗 · Cairo", answers: ["开罗", "開羅", "cairo"] },
  { country: "土耳其", countryEn: "Türkiye", continent: "亚洲 / 欧洲", flag: "🇹🇷", capital: "安卡拉 · Ankara", answers: ["安卡拉", "ankara"] },
  { country: "瑞士", countryEn: "Switzerland", continent: "欧洲", flag: "🇨🇭", capital: "伯尔尼 · Bern", answers: ["伯尔尼", "伯爾尼", "bern", "berne"] },
  { country: "新西兰", countryEn: "New Zealand", continent: "大洋洲", flag: "🇳🇿", capital: "惠灵顿 · Wellington", answers: ["惠灵顿", "惠靈頓", "wellington"] },
  { country: "南非", countryEn: "South Africa", continent: "非洲", flag: "🇿🇦", capital: "比勒陀利亚 · Pretoria / 开普敦 · Cape Town / 布隆方丹 · Bloemfontein", answers: ["比勒陀利亚", "比勒陀利亞", "pretoria", "开普敦", "開普敦", "capetown", "cape town", "布隆方丹", "布隆芳登", "bloemfontein"] },
  { country: "阿根廷", countryEn: "Argentina", continent: "南美洲", flag: "🇦🇷", capital: "布宜诺斯艾利斯 · Buenos Aires", answers: ["布宜诺斯艾利斯", "布宜諾斯艾利斯", "buenosaires", "buenos aires"] },
  { country: "印度", countryEn: "India", continent: "亚洲", flag: "🇮🇳", capital: "新德里 · New Delhi", answers: ["新德里", "newdelhi", "new delhi"] },
  { country: "挪威", countryEn: "Norway", continent: "欧洲", flag: "🇳🇴", capital: "奥斯陆 · Oslo", answers: ["奥斯陆", "奧斯陸", "oslo"] },
  { country: "肯尼亚", countryEn: "Kenya", continent: "非洲", flag: "🇰🇪", capital: "内罗毕 · Nairobi", answers: ["内罗毕", "內羅畢", "nairobi"] },
  { country: "韩国", countryEn: "South Korea", continent: "亚洲", flag: "🇰🇷", capital: "首尔 · Seoul", answers: ["首尔", "首爾", "汉城", "漢城", "seoul"] },
  { country: "墨西哥", countryEn: "Mexico", continent: "北美洲", flag: "🇲🇽", capital: "墨西哥城 · Mexico City", answers: ["墨西哥城", "mexicocity", "mexico city"] },
  { country: "葡萄牙", countryEn: "Portugal", continent: "欧洲", flag: "🇵🇹", capital: "里斯本 · Lisbon", answers: ["里斯本", "lisbon", "lisboa"] },
  { country: "泰国", countryEn: "Thailand", continent: "亚洲", flag: "🇹🇭", capital: "曼谷 · Bangkok", answers: ["曼谷", "bangkok"] },
  { country: "摩洛哥", countryEn: "Morocco", continent: "非洲", flag: "🇲🇦", capital: "拉巴特 · Rabat", answers: ["拉巴特", "rabat"] },
  { country: "芬兰", countryEn: "Finland", continent: "欧洲", flag: "🇫🇮", capital: "赫尔辛基 · Helsinki", answers: ["赫尔辛基", "赫爾辛基", "helsinki"] },
  { country: "秘鲁", countryEn: "Peru", continent: "南美洲", flag: "🇵🇪", capital: "利马 · Lima", answers: ["利马", "利馬", "lima"] },
  { country: "奥地利", countryEn: "Austria", continent: "欧洲", flag: "🇦🇹", capital: "维也纳 · Vienna", answers: ["维也纳", "維也納", "vienna", "wien"] },
  { country: "越南", countryEn: "Vietnam", continent: "亚洲", flag: "🇻🇳", capital: "河内 · Hanoi", answers: ["河内", "河內", "hanoi"] },
  { country: "尼日利亚", countryEn: "Nigeria", continent: "非洲", flag: "🇳🇬", capital: "阿布贾 · Abuja", answers: ["阿布贾", "阿布賈", "abuja"] },
  { country: "冰岛", countryEn: "Iceland", continent: "欧洲", flag: "🇮🇸", capital: "雷克雅未克 · Reykjavík", answers: ["雷克雅未克", "reykjavik", "reykjavík"] },
];

const clean = (value: string) =>
  value.trim().toLocaleLowerCase().replace(/[\s·.,，。'’\-]/g, "");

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

export default function Home() {
  const [order, setOrder] = useState<number[]>(() => questions.map((_, i) => i));
  const [position, setPosition] = useState(0);
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState<"idle" | "correct" | "wrong">("idle");
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState(0);
  const [answered, setAnswered] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setOrder(shuffle(questions.map((_, i) => i)));
    const saved = Number(localStorage.getItem("capital-quiz-best") || 0);
    setBest(saved);
  }, []);

  const question = questions[order[position] ?? 0];
  const accuracy = useMemo(
    () => (answered ? Math.round((score / answered) * 100) : 0),
    [answered, score],
  );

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
