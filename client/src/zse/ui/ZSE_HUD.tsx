import { CheckCircle2, ChevronDown, CircleHelp, MousePointer2, Sparkles, Target, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { ZSE_EventBus } from "../core/ZSE_EventBus";
import { ZSE_TaskEngine } from "../tasks/ZSE_TaskEngine";

interface HUDMessage {
  id: string;
  content: string;
  type: "success" | "error" | "ai";
}

export function ZSE_HUD() {
  const [messages, setMessages] = useState<HUDMessage[]>([]);
  const [progress, setProgress] = useState({ completed: 0, total: 0, percentage: 0 });
  const [currentStep, setCurrentStep] = useState<string>("");
  const [taskTitle, setTaskTitle] = useState<string>("");
  const [taskDescription, setTaskDescription] = useState<string>("");
  const [showHelp, setShowHelp] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState(false);

  const syncTask = () => {
    const task = ZSE_TaskEngine.getCurrentTask();
    const step = ZSE_TaskEngine.getCurrentStep();
    setTaskTitle(task?.title ?? "");
    setTaskDescription(task?.description ?? "");
    setCurrentStep(step?.description ?? step?.target ?? "Simulation complete");
    setProgress(ZSE_TaskEngine.getProgress());
  };

  useEffect(() => {
    syncTask();
    const addMessage = (message: HUDMessage) => {
      setMessages((prev) => [...prev.slice(-2), message]);
      window.setTimeout(() => setMessages((prev) => prev.filter((item) => item.id !== message.id)), 5200);
    };
    const unsubscribers = [
      ZSE_EventBus.subscribe("ZSE_SIMULATION_STARTED", syncTask),
      ZSE_EventBus.subscribe("ZSE_TASK_STEP_COMPLETED", (payload) => {
        addMessage({ id: `step-${Date.now()}`, content: `Nice work — ${payload.step?.description || "step complete"}.`, type: "success" });
        syncTask();
      }),
      ZSE_EventBus.subscribe("ZSE_TASK_COMPLETED", () => {
        addMessage({ id: `task-${Date.now()}`, content: "Module complete. You built a safe, repeatable workflow.", type: "success" });
        syncTask();
      }),
      ZSE_EventBus.subscribe("ZSE_STUDENT_MADE_MISTAKE", () => {
        addMessage({ id: `mistake-${Date.now()}`, content: "That is not the next step. Follow the highlighted instruction to stay on protocol.", type: "error" });
      }),
      ZSE_EventBus.subscribe("ZSE_AI_MESSAGE", (payload) => {
        addMessage({ id: `ai-${Date.now()}`, content: payload.content, type: "ai" });
      }),
    ];
    return () => unsubscribers.forEach((unsubscribe) => unsubscribe());
  }, []);

  const progressLabel = useMemo(() => `${progress.completed} of ${progress.total} checkpoints`, [progress]);

  return (
    <div className="zse-hud" aria-live="polite">
      <div className={`zse-task-card ${mobileExpanded ? "is-expanded" : ""}`}>
        <div className="zse-task-card-header">
          <div className="zse-task-icon"><Target size={16} /></div>
          <div className="min-w-0 flex-1">
            <p className="zse-card-label">CURRENT MODULE</p>
            <h2>{taskTitle || "Loading practice module…"}</h2>
          </div>
          <button className="zse-icon-button mobile-only" onClick={() => setMobileExpanded((expanded) => !expanded)} aria-label="Toggle task details">
            <ChevronDown size={18} className={mobileExpanded ? "rotate-180" : ""} />
          </button>
        </div>
        <div className="zse-task-card-body">
          <p className="zse-task-description">{taskDescription}</p>
          <div className="zse-step-callout">
            <span className="zse-step-number">{Math.min(progress.completed + 1, Math.max(progress.total, 1))}</span>
            <div><p className="zse-card-label">NEXT ACTION</p><p>{currentStep}</p></div>
          </div>
          <div className="zse-progress-row"><span>{progressLabel}</span><span>{Math.round(progress.percentage)}%</span></div>
          <div className="zse-progress-track"><div style={{ width: `${progress.percentage}%` }} /></div>
        </div>
      </div>

      <div className="zse-hud-actions">
        <button className="zse-help-button" onClick={() => setShowHelp((visible) => !visible)}><CircleHelp size={16} /> How to interact</button>
        {showHelp && <div className="zse-help-popover"><strong>Tap an object to interact.</strong><span><MousePointer2 size={14} /> Desktop: drag to look · WASD to move</span><span>Mobile: tap objects directly · pinch to zoom</span></div>}
      </div>

      <div className="zse-toast-stack">
        {messages.map((message) => <div key={message.id} className={`zse-toast zse-toast-${message.type}`}><span className="zse-toast-icon">{message.type === "success" ? <CheckCircle2 size={16} /> : <Sparkles size={16} />}</span><span>{message.content}</span><button onClick={() => setMessages((prev) => prev.filter((item) => item.id !== message.id))} aria-label="Dismiss"><X size={14} /></button></div>)}
      </div>
    </div>
  );
}

