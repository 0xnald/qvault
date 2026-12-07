"use client";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
const stages = [
  {
    title: "Traditional wallet",
    note: "A conventional wallet signs transactions and pays network gas. Its key remains useful, but it is not the proposed vault withdrawal key.",
    code: "ECDSA / WALLET",
  },
  {
    title: "Quantum key-recovery threat",
    note: "A sufficiently capable future quantum computer may threaten the elliptic-curve signatures used by many wallets. This is a threat model, not a live attack.",
    code: "THREAT / CONCEPTUAL",
  },
  {
    title: "Post-quantum authorization",
    note: "A separate ML-DSA-65 key signs the precise withdrawal message. The intended policy binds the action, recipient, asset, amount and replay controls.",
    code: "ML-DSA-65 / SECOND KEY",
  },
  {
    title: "Protected vault",
    note: "An independently reviewed onchain verifier would check the second signature before execution. Public custody is waitlisted while that gate remains unfinished.",
    code: "VAULT / FUTURE POLICY",
  },
];
export function AuthorizationStory() {
  const [selected, setSelected] = useState(0);
  const reduced = useReducedMotion();
  return (
    <div className="story-layout">
      <div
        className="story-rail"
        role="tablist"
        aria-label="Authorization pathway"
      >
        {stages.map((stage, i) => (
          <button
            key={stage.title}
            role="tab"
            aria-selected={i === selected}
            aria-controls="story-detail"
            className={selected === i ? "active" : ""}
            onClick={() => setSelected(i)}
          >
            <span className="mono">0{i + 1}</span>
            <strong>{stage.title}</strong>
            <ArrowRight size={17} />
          </button>
        ))}
      </div>
      <motion.div
        key={selected}
        className="story-display"
        id="story-detail"
        role="tabpanel"
        initial={{ y: reduced ? 0 : 8 }}
        animate={{ y: 0 }}
        transition={{ duration: reduced ? 0 : 0.25 }}
      >
        <div className="story-diagram">
          <span className="story-orbit orbit-one" />
          <span className="story-orbit orbit-two" />
          <span className="story-core">{["W", "?", "K", "V"][selected]}</span>
          <span className="story-diagram-label mono">
            {stages[selected].code}
          </span>
        </div>
        <span className="eyebrow">
          0{selected + 1} / 04 — AUTHORIZATION PATH
        </span>
        <h3>{stages[selected].title}</h3>
        <p>{stages[selected].note}</p>
      </motion.div>
    </div>
  );
}
