import { ArrowRight, Activity, BadgeCheck, FlaskConical, Gauge, Play, ShieldCheck, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { ZeroSimulationEnvironment } from "@/zse/ui/ZeroSimulationEnvironment";
import { ZSE_PerformanceDashboard } from "@/zse/ui/ZSE_PerformanceDashboard";

type ZSE_Mode = "landing" | "simulation" | "dashboard";
type ZSE_Scenario = "specimen" | "centrifuge";

const LOGO = "/zero-1.png";
const scenarios = {
  specimen: { scene: "ZSE_IntroLab", taskId: "clinical_lab_specimen_01", title: "Prepare a patient specimen", eyebrow: "Module 01 · Pre-analytical workflow", description: "Power the analyzer, run a readiness check, and stage a sample using safe laboratory habits." },
  centrifuge: { scene: "ZSE_CentrifugeLab", taskId: "clinical_lab_centrifuge_02", title: "Balance the centrifuge", eyebrow: "Module 02 · Equipment safety", description: "Place a matched pair, secure the lid, and start the spin without creating an unsafe imbalance." },
} as const;

export default function Home() {
  const [mode, setMode] = useState<ZSE_Mode>("landing");
  const [scenario, setScenario] = useState<ZSE_Scenario>("specimen");
  const [mistakes, setMistakes] = useState(0);
  const [startedAt, setStartedAt] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [completed, setCompleted] = useState(false);
  const current = scenarios[scenario];
  useEffect(() => { if (mode !== "simulation" || !startedAt) return; const id = window.setInterval(() => setElapsedSeconds(Math.floor((Date.now() - startedAt) / 1000)), 1000); return () => window.clearInterval(id); }, [mode, startedAt]);
  const startScenario = (nextScenario: ZSE_Scenario = scenario) => { setScenario(nextScenario); setMistakes(0); setCompleted(false); setElapsedSeconds(0); setStartedAt(Date.now()); setMode("simulation"); };
  const finishScenario = () => { setElapsedSeconds(Math.floor((Date.now() - startedAt) / 1000)); setCompleted(true); setMode("dashboard"); };

  return <main className="zse-app-shell min-h-screen bg-[#071218] text-white">
    <header className="zse-topbar"><div className="zse-brand-lockup"><img src={LOGO} alt="Zero logo" className="zse-logo" /><div><p className="zse-eyebrow">COMFYLEARN / ZSE</p><p className="zse-brand-name">Zero Simulation Environment</p></div></div><div className="zse-topbar-meta"><span className="zse-live-dot" /><span>{mode === "landing" ? "Practice, safely" : mode === "simulation" ? "Live practice lab" : "Session review"}</span><span className="zse-topbar-divider" /><span className="hidden sm:inline">Clinical laboratory technician pathway</span></div></header>
    {mode === "landing" && <section className="zse-landing"><div className="zse-landing-copy"><p className="zse-kicker"><Sparkles size={14} /> A NEW WAY TO LEARN BY DOING</p><h1>Build real-world confidence in a <em>zero-risk</em> environment.</h1><p className="zse-landing-lede">Zero turns complex workplace procedures into guided, repeatable 3D practice. Learners can make decisions, learn from correction, and arrive prepared.</p><div className="zse-landing-actions"><button className="zse-primary-button zse-large-button" onClick={() => startScenario("specimen")}><Play size={17} fill="currentColor" /> Enter the lab</button><button className="zse-text-button" onClick={() => document.getElementById("zse-scenarios")?.scrollIntoView({ behavior: "smooth" })}>Explore scenarios <ArrowRight size={15} /></button></div><div className="zse-landing-proof"><span><BadgeCheck size={16} /> Guided by protocol</span><span><ShieldCheck size={16} /> No patient data</span><span><Gauge size={16} /> Progress tracked</span></div></div><div className="zse-landing-visual" aria-label="Abstract 3D simulation preview"><div className="zse-orbit zse-orbit-one" /><div className="zse-orbit zse-orbit-two" /><div className="zse-hero-beaker"><div className="zse-beaker-liquid" /><div className="zse-beaker-mark mark-one" /><div className="zse-beaker-mark mark-two" /></div><div className="zse-floating-card card-top"><span className="zse-status-dot" /> READY TO PRACTISE<strong>Clinical lab skills</strong></div><div className="zse-floating-card card-bottom"><Activity size={15} /><span>AI coaching layer</span><strong>Feedback in the moment</strong></div></div><div id="zse-scenarios" className="zse-scenario-section"><div><p className="zse-kicker">CHOOSE YOUR FIRST PRACTICE</p><h2>Short modules. Transferable habits.</h2></div><div className="zse-scenario-grid">{(Object.keys(scenarios) as ZSE_Scenario[]).map((key) => { const item = scenarios[key]; const active = scenario === key; return <button className={`zse-scenario-card ${active ? "is-active" : ""}`} key={key} onClick={() => { setScenario(key); startScenario(key); }}><span className="zse-scenario-number">0{key === "specimen" ? 1 : 2}</span><div><p className="zse-card-label">{item.eyebrow}</p><h3>{item.title}</h3><p>{item.description}</p></div><ArrowRight size={17} /></button>; })}</div></div></section>}
    {mode === "simulation" && <><section className="zse-product-strip"><div><p className="zse-kicker"><FlaskConical size={14} /> {current.eyebrow}</p><h1>{current.title}</h1><p className="zse-product-copy">{current.description}</p></div><div className="zse-proof-pills"><span><Activity size={14} /> Hands-on</span><span><ShieldCheck size={14} /> Safety-first</span><span>AI coached</span></div></section><section className="zse-simulation-frame"><ZeroSimulationEnvironment scene={current.scene} taskId={current.taskId} studentId="demo-student" lessonId={current.taskId} wsEndpoint="" onTaskComplete={finishScenario} onTaskFail={() => setMistakes((count) => count + 1)} /></section><footer className="zse-footer-note"><span>Demo environment · no patient data · progress resets on refresh</span><button className="zse-text-button" onClick={() => setMode("landing")}>Exit to scenarios</button></footer></>}
    {mode === "dashboard" && <ZSE_PerformanceDashboard scenarioTitle={current.title} completed={completed} mistakes={mistakes} elapsedSeconds={elapsedSeconds} onRetry={() => startScenario(scenario)} onChooseAnother={() => setMode("landing")} />}
  </main>;
}

