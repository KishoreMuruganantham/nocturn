"use client";

import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { StepAskIcon, StepSolveIcon, StepTrackIcon } from "@/components/illustrations";

interface StepData {
  number: number;
  title: string;
  description: string;
  icon: React.FC<React.SVGProps<SVGSVGElement>>;
}

const steps: StepData[] = [
  {
    number: 1,
    title: "Ask Your Question",
    description:
      "Type or paste any homework problem. Nocturn supports math, science, English, and more.",
    icon: StepAskIcon,
  },
  {
    number: 2,
    title: "Get Step-by-Step Help",
    description:
      "AI breaks the problem into clear steps. Ask for hints if you want to try first.",
    icon: StepSolveIcon,
  },
  {
    number: 3,
    title: "Track & Improve",
    description:
      "See your streaks grow, identify weak areas, and watch your understanding deepen over time.",
    icon: StepTrackIcon,
  },
];

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.2 } },
};

const stepVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" as const } },
};

function HowItWorks() {
  return (
    <section
      className="bg-[#0a0a0a] pt-24 pb-16 px-8"
      aria-labelledby="how-it-works-heading"
    >
      <div className="mx-auto max-w-5xl">
        {/* Section label */}
        <p className="text-center text-xs font-bold tracking-widest uppercase text-amber-500 mb-4">
          HOW IT WORKS
        </p>

        <h2
          id="how-it-works-heading"
          className="text-center text-5xl font-bold text-white"
        >
          Three simple <span className="text-amber-500">steps</span>
        </h2>
        <p className="mx-auto mt-6 max-w-lg text-center text-lg text-neutral-400 leading-relaxed">
          From question to understanding in minutes.
        </p>

        <motion.ol
          className="relative mt-20 flex flex-col items-center gap-16 md:flex-row md:items-start md:justify-between md:gap-8"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          aria-label="Steps"
        >
          {steps.map((step, idx) => (
            <motion.li
              key={step.number}
              variants={stepVariants}
              className="relative flex flex-col items-center text-center md:flex-1"
            >
              {/* Connector dashed line between steps on desktop */}
              {idx < steps.length - 1 && (
                <div
                  className={cn(
                    "absolute hidden md:block",
                    "top-12 left-[calc(50%+56px)] w-[calc(100%-112px)]",
                    "border-t-2 border-dashed border-amber-500/30"
                  )}
                  aria-hidden="true"
                />
              )}

              {/* Step number circle */}
              <div className="relative mb-6">
                <div className="w-24 h-24 rounded-full border-2 border-amber-500/40 flex items-center justify-center bg-[#0a0a0a]">
                  <span className="text-3xl font-bold text-amber-500">
                    {step.number}
                  </span>
                </div>
              </div>

              {/* Step illustration */}
              <div className="mb-4">
                <step.icon className="h-20 w-20 text-amber-500" aria-hidden="true" />
              </div>

              <h3 className="mt-4 text-2xl font-bold text-white">
                {step.title}
              </h3>
              <p className="mt-3 max-w-xs text-lg text-neutral-400 leading-relaxed">
                {step.description}
              </p>
            </motion.li>
          ))}
        </motion.ol>
      </div>
    </section>
  );
}

export { HowItWorks };
