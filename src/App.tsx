import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
} from "recharts";
import { ArrowRight, RotateCcw } from "lucide-react";
import { questions, personalities, OptionType } from "./data";

type AppState = "start" | "quiz" | "result";

const renderTextWithNumbers = (text: string) => {
  const regex = /(\d+(?:\.\d+)?\s*万?)/g;
  const parts = text.split(regex);
  return parts.map((part, i) => {
    if (part.match(/^\d+(?:\.\d+)?\s*万?$/)) {
      return (
        <span key={i} className="text-[#5A5A40] font-semibold mx-0.5">
          {part}
        </span>
      );
    }
    return part;
  });
};

export default function App() {
  const [appState, setAppState] = useState<AppState>("start");
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, OptionType>>({});

  const handleStart = () => {
    setAppState("quiz");
    setCurrentQuestionIndex(0);
    setAnswers({});
  };

  const handleAnswer = (optionId: OptionType) => {
    setAnswers((prev) => ({ ...prev, [currentQuestionIndex]: optionId }));

    if (currentQuestionIndex < questions.length - 1) {
      setTimeout(() => {
        setCurrentQuestionIndex((prev) => prev + 1);
      }, 300);
    } else {
      setTimeout(() => {
        setAppState("result");
      }, 300);
    }
  };

  const calculateResult = () => {
    const counts: Record<OptionType, number> = { A: 0, B: 0, C: 0, D: 0 };
    Object.values(answers).forEach((ans) => {
      counts[ans as OptionType]++;
    });

    let maxType: OptionType = "A";
    let maxCount = -1;
    (Object.keys(counts) as OptionType[]).forEach((key) => {
      if (counts[key] > maxCount) {
        maxCount = counts[key];
        maxType = key;
      }
    });

    return { maxType, counts };
  };

  const renderStart = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="flex flex-col items-center justify-center min-h-screen p-6 text-center"
    >
      <div className="max-w-md w-full">
        <div className="mb-12">
          <h1 className="font-serif text-5xl md:text-6xl font-medium tracking-tight mb-6 text-neutral-900">
            金钱人格测试
          </h1>
          <p className="text-neutral-500 text-lg tracking-wide font-light">
            20个问题，测出你潜意识里的财富基因
          </p>
        </div>

        <button
          onClick={handleStart}
          className="group relative inline-flex items-center justify-center px-8 py-4 font-medium text-white bg-[#5A5A40] rounded-full overflow-hidden transition-all hover:bg-[#4a4a34] hover:shadow-lg hover:shadow-[#5A5A40]/20 active:scale-95"
        >
          <span className="mr-2 tracking-widest uppercase text-sm">
            开始测试
          </span>
          <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
        </button>
      </div>
    </motion.div>
  );

  const renderQuiz = () => {
    const question = questions[currentQuestionIndex];
    const progress = (currentQuestionIndex / questions.length) * 100;

    return (
      <motion.div
        key="quiz"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="flex flex-col min-h-screen max-w-2xl mx-auto px-6 py-12 md:py-24"
      >
        {/* Progress Bar */}
        <div className="w-full h-1 bg-neutral-200 rounded-full mb-12 overflow-hidden">
          <motion.div
            className="h-full bg-[#5A5A40]"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>

        <div className="flex-1 flex flex-col justify-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentQuestionIndex}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="mb-4 text-sm font-medium tracking-widest text-neutral-400 uppercase">
                Question {String(currentQuestionIndex + 1).padStart(2, "0")} /{" "}
                {questions.length}
              </div>
              <h2 className="font-serif text-2xl md:text-3xl lg:text-4xl leading-snug mb-10 text-neutral-900">
                {renderTextWithNumbers(question.text)}
              </h2>

              <div className="space-y-4">
                {question.options.map((option, idx) => {
                  const isSelected =
                    answers[currentQuestionIndex] === option.id;
                  return (
                    <button
                      key={option.id}
                      onClick={() => handleAnswer(option.id)}
                      className={`w-full text-left p-6 rounded-2xl border transition-all duration-300 flex items-center group
                        ${
                          isSelected
                            ? "border-[#5A5A40] bg-[#5A5A40]/5 shadow-sm"
                            : "border-neutral-200 hover:border-[#5A5A40]/50 hover:bg-white bg-white/50"
                        }`}
                    >
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center mr-4 text-sm transition-colors
                        ${
                          isSelected
                            ? "bg-[#5A5A40] text-white"
                            : "bg-neutral-100 text-neutral-500 group-hover:bg-neutral-200"
                        }`}
                      >
                        {["A", "B", "C", "D"][idx]}
                      </div>
                      <span
                        className={`text-lg transition-colors ${isSelected ? "text-neutral-900 font-medium" : "text-neutral-600"}`}
                      >
                        {renderTextWithNumbers(option.text)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>
    );
  };

  const renderResult = () => {
    const { maxType, counts } = calculateResult();
    const result = personalities[maxType];

    const chartData = [
      { subject: "稳健守卫", A: counts.A, fullMark: questions.length },
      { subject: "激进冒险", A: counts.B, fullMark: questions.length },
      { subject: "随性享乐", A: counts.C, fullMark: questions.length },
      { subject: "理性战略", A: counts.D, fullMark: questions.length },
    ];

    return (
      <motion.div
        key="result"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="min-h-screen py-12 px-6 md:py-20 flex justify-center"
      >
        <div className="max-w-3xl w-full">
          <div className="text-center mb-12">
            <div className="text-sm font-medium tracking-widest text-neutral-400 uppercase mb-4">
              Your Money Personality
            </div>
            <h1 className="font-serif text-5xl md:text-7xl font-medium text-neutral-900 mb-6">
              {result.name}
            </h1>
            <p className="text-xl text-[#5A5A40] italic font-serif">
              "{result.tagline}"
            </p>
          </div>

          <div className="bg-white rounded-[2rem] p-8 md:p-12 shadow-xl shadow-neutral-200/50 mb-10">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div className="order-2 md:order-1">
                <h3 className="text-sm font-bold tracking-widest text-neutral-400 uppercase mb-4">
                  人格解析
                </h3>
                <p className="text-neutral-600 leading-relaxed text-lg mb-8">
                  {result.description}
                </p>

                <h3 className="text-sm font-bold tracking-widest text-neutral-400 uppercase mb-4">
                  核心特质
                </h3>
                <div className="flex flex-wrap gap-3">
                  {result.traits.map((trait) => (
                    <span
                      key={trait}
                      className="px-4 py-2 rounded-full border border-neutral-200 text-sm text-neutral-600 bg-neutral-50"
                    >
                      {trait}
                    </span>
                  ))}
                </div>
              </div>

              <div className="order-1 md:order-2 h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart
                    cx="50%"
                    cy="50%"
                    outerRadius="70%"
                    data={chartData}
                  >
                    <PolarGrid stroke="#e5e5e5" />
                    <PolarAngleAxis
                      dataKey="subject"
                      tick={{ fill: "#737373", fontSize: 12 }}
                    />
                    <PolarRadiusAxis
                      angle={30}
                      domain={[0, Math.max(...Object.values(counts)) + 2]}
                      tick={false}
                      axisLine={false}
                    />
                    <Radar
                      name="Personality"
                      dataKey="A"
                      stroke="#5A5A40"
                      fill="#5A5A40"
                      fillOpacity={0.2}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="text-center">
            <button
              onClick={handleStart}
              className="inline-flex items-center justify-center px-6 py-3 font-medium text-neutral-600 hover:text-neutral-900 transition-colors"
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              <span className="tracking-widest uppercase text-sm">
                重新测试
              </span>
            </button>
          </div>
        </div>
      </motion.div>
    );
  };

  return (
    <div className="min-h-screen selection:bg-[#5A5A40]/20">
      <AnimatePresence mode="wait">
        {appState === "start" && renderStart()}
        {appState === "quiz" && renderQuiz()}
        {appState === "result" && renderResult()}
      </AnimatePresence>
    </div>
  );
}
