"use client";

import { useState } from "react";
import styles from "@/app/components/CoffeeQuiz.module.css";

interface Question {
  prompt: string;
  options: [string, string];
}

interface QuizState {
  currentQuestion: number;
  answers: string[];
  isLoading: boolean;
  recommendation: string | null;

  error: string | null;
}

const questions: Question[] = [
  {
    prompt: "Do you usually drink your coffee with milk or black?",
    options: ["With Milk", "Black"],
  },
  {
    prompt: "Do you prefer your coffee hot or iced?",
    options: ["Hot", "Iced"],
  },
  {
    prompt:
      "Do you like fruity and bright flavours, or chocolatey and nutty ones?",
    options: ["Fruity & Bright", "Chocolatey & Nutty"],
  },
  {
    prompt: "Do you brew with espresso machines or filter methods?",
    options: ["Espresso Machine", "Filter Methods"],
  },
  {
    prompt:
      "Do you enjoy trying new and surprising flavours, or prefer familiar and comforting ones?",
    options: ["New & Surprising", "Familiar & Comforting"],
  },
  {
    prompt: "Do you grind your own beans or buy pre-ground coffee?",
    options: ["Grind Own Beans", "Pre-ground"],
  },
  {
    prompt:
      "Are you sensitive to acidity in coffee, or do you enjoy bright, tangy notes?",
    options: ["Sensitive to Acidity", "Enjoy Bright Notes"],
  },
  {
    prompt: "How many coffees do you drink per day?",
    options: ["One Coffee a Day", "More than One Coffee a Day"],
  },
  {
    prompt:
      "Do you prefer a smooth and clean mouthfeel, or something heavier and syrupy?",
    options: ["Smooth & Clean", "Heavy & Syrupy"],
  },
];

export default function CoffeeQuiz() {
  const [state, setState] = useState<QuizState>({
    currentQuestion: 0,
    answers: new Array(questions.length).fill(null),
    isLoading: false,
    recommendation: null,

    error: null,
  });

  const handleAnswer = async (answer: string) => {
    const newAnswers = [...state.answers];
    newAnswers[state.currentQuestion] = answer;

    if (state.currentQuestion < questions.length - 1) {
      setState((prev) => ({
        ...prev,
        currentQuestion: prev.currentQuestion + 1,
        answers: newAnswers,
      }));
    } else {
      setState((prev) => ({ ...prev, answers: newAnswers, isLoading: true }));

      try {
        const response = await fetch("/api/coffee-recommendation", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            questions: questions.map((q) => q.prompt),
            answers: newAnswers,
          }),
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Failed to get recommendation");
        }

        setState((prev) => ({
          ...prev,
          isLoading: false,
          recommendation: data.recommendation,
          error: null,
        }));
      } catch (error) {
        console.error("Error getting recommendation:", error);
        setState((prev) => ({
          ...prev,
          isLoading: false,
          error:
            "Sorry, there was an error getting your recommendation. Please try again.",
        }));
      }
    }
  };

  const handleBack = () => {
    if (state.currentQuestion > 0) {
      setState((prev) => ({
        ...prev,
        currentQuestion: prev.currentQuestion - 1,
        error: null,
      }));
    }
  };

  const handleReset = () => {
    setState({
      currentQuestion: 0,
      answers: new Array(questions.length).fill(null),
      isLoading: false,
      recommendation: null,

      error: null,
    });
  };

  const current = questions[state.currentQuestion];
  const sections = state.recommendation
    ?.replace(/\*\*/g, "")
    .split(/^##\s+/m)
    .map((s) => s.trim())
    .filter(Boolean);
  return (
    <section className={styles.quiz} aria-live="polite">
      {sections?.length ? (
        <>
          <small>Your coffee match</small>
          {sections.map((s, i) => {
            const [title, ...lines] = s.split("\n");
            if (!i) return <h1 key={i}>{lines.join(" ").trim() || title}</h1>;
            return (
              <details key={i}>
                <summary>{title}</summary>
                {lines.map(
                  (l, n) =>
                    l.trim() && <p key={n}>{l.replace(/^[-•] /, "")}</p>,
                )}
              </details>
            );
          })}
          <div className={styles.actions}>
            <button
              onClick={() =>
                setState({ ...state, recommendation: null, currentQuestion: 0 })
              }
            >
              Review answers
            </button>
            <button onClick={handleReset}>Start over</button>
          </div>
        </>
      ) : state.isLoading ? (
        <h1 role="status">Finding your match…</h1>
      ) : (
        <>
          <small>Bean finder　 /　 {state.currentQuestion + 1} of 9</small>
          <div className={styles.track}>
            {questions.map((q, i) => (
              <span key={q.prompt} data-active={i <= state.currentQuestion} />
            ))}
          </div>
          <h1>{current.prompt}</h1>
          {current.options.map((o, i) => (
            <button
              type="button"
              className={styles.choice}
              key={i}
              aria-pressed={o === state.answers[state.currentQuestion]}
              onClick={() => handleAnswer(o)}
            >
              <i aria-hidden="true">{i ? "B" : "A"}</i>
              {o}
              <span aria-hidden="true">→</span>
            </button>
          ))}
          {state.error && <p role="alert">{state.error}</p>}
          {state.currentQuestion > 0 && (
            <div className={styles.actions}>
              <button onClick={handleBack}>← Back</button>
              <button onClick={handleReset}>Start over</button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
