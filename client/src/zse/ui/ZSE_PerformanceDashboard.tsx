import { ArrowRight, Award, BarChart3, CheckCircle2, Clock3, RotateCcw, Target, TriangleAlert } from "lucide-react";

interface ZSE_PerformanceDashboardProps {
  scenarioTitle: string;
  completed: boolean;
  mistakes: number;
  elapsedSeconds: number;
  onRetry: () => void;
  onChooseAnother: () => void;
}

export function ZSE_PerformanceDashboard({ scenarioTitle, completed, mistakes, elapsedSeconds, onRetry, onChooseAnother }: ZSE_PerformanceDashboardProps) {
  const accuracy = Math.max(0, Math.round(((4 - mistakes) / 4) * 100));
  const minutes = Math.floor(elapsedSeconds / 60);
  const seconds = elapsedSeconds % 60;
  const timeLabel = `${minutes}:${seconds.toString().padStart(2, "0")}`;
  const level = accuracy >= 90 ? "Confident operator" : accuracy >= 70 ? "Developing consistency" : "Keep practising";
  return <section className="zse-dashboard" aria-label="Learner performance summary">
    <div className="zse-dashboard-hero"><div><p className="zse-kicker"><Award size={14} /> SIMULATION REVIEW</p><h1>{completed ? "Protocol complete." : "Practice session paused."}</h1><p>{scenarioTitle} · Your performance snapshot is ready for the next coaching conversation.</p></div><div className="zse-score-ring"><strong>{accuracy}%</strong><span>accuracy</span></div></div>
    <div className="zse-metric-grid"><div className="zse-metric"><CheckCircle2 size={17} /><span>Completion</span><strong>{completed ? "100%" : "In progress"}</strong></div><div className="zse-metric"><Target size={17} /><span>Protocol accuracy</span><strong>{accuracy}%</strong></div><div className="zse-metric"><TriangleAlert size={17} /><span>Correction moments</span><strong>{mistakes}</strong></div><div className="zse-metric"><Clock3 size={17} /><span>Time on task</span><strong>{timeLabel}</strong></div></div>
    <div className="zse-insight"><div className="zse-insight-icon"><BarChart3 size={18} /></div><div><p className="zse-card-label">ATINA LEARNING INSIGHT</p><h3>{level}</h3><p>{completed ? "You followed the sequence and completed the practical check. Repeat once more to build speed while keeping the same safety decisions." : "Resume the simulation to finish the practical check. Every correction is a useful coaching signal."}</p></div></div>
    <div className="zse-dashboard-actions"><button className="zse-primary-button" onClick={onRetry}><RotateCcw size={16} /> Practise again</button><button className="zse-secondary-button" onClick={onChooseAnother}>Choose another scenario <ArrowRight size={15} /></button></div>
  </section>;
}

