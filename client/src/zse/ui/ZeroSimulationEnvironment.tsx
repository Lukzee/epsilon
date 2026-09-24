import { useEffect } from "react";
import { ZSE_IntroLab } from "../scenes/ZSE_IntroLab";
import { ZSE_CentrifugeLab } from "../scenes/ZSE_CentrifugeLab";
import { ZSE_HUD } from "./ZSE_HUD";
import { ZSE_TaskEngine } from "../tasks/ZSE_TaskEngine";
import { ZSE_AtinaBridge } from "../core/ZSE_AtinaBridge";
import { ZSE_EventBus } from "../core/ZSE_EventBus";
import { TASK_INTRO_LAB_STARTUP, TASK_CENTRIFUGE_BALANCE, getTaskById } from "../tasks/taskSchemas";

export interface ZeroSimulationEnvironmentProps {
  scene?: "ZSE_IntroLab" | "ZSE_CentrifugeLab" | string;
  taskId?: string;
  studentId?: string;
  lessonId?: string;
  wsEndpoint?: string;
  onTaskComplete?: (taskId: string) => void;
  onTaskFail?: (taskId: string) => void;
  className?: string;
}

export function ZeroSimulationEnvironment({ scene = "ZSE_IntroLab", taskId, studentId = "student-default", lessonId = "lesson-default", wsEndpoint = "", onTaskComplete, onTaskFail, className = "" }: ZeroSimulationEnvironmentProps) {
  const activeTaskId = taskId ?? (scene === "ZSE_CentrifugeLab" ? TASK_CENTRIFUGE_BALANCE.taskId : TASK_INTRO_LAB_STARTUP.taskId);
  useEffect(() => {
    if (wsEndpoint) ZSE_AtinaBridge.initialize({ wsEndpoint, studentId, lessonId });
    return () => { if (wsEndpoint) ZSE_AtinaBridge.destroy(); };
  }, [wsEndpoint, studentId, lessonId]);
  useEffect(() => {
    ZSE_TaskEngine.loadTask(getTaskById(activeTaskId) ?? TASK_INTRO_LAB_STARTUP);
    return () => ZSE_TaskEngine.resetTask();
  }, [activeTaskId]);
  useEffect(() => {
    const unsubscribers = [
      ZSE_EventBus.subscribe("ZSE_TASK_COMPLETED", (payload) => onTaskComplete?.(payload.taskId)),
      ZSE_EventBus.subscribe("ZSE_STUDENT_MADE_MISTAKE", () => onTaskFail?.(activeTaskId)),
    ];
    return () => unsubscribers.forEach((unsubscribe) => unsubscribe());
  }, [activeTaskId, onTaskComplete, onTaskFail]);
  const renderScene = () => scene === "ZSE_CentrifugeLab"
    ? <ZSE_CentrifugeLab studentId={studentId} lessonId={lessonId} />
    : scene === "ZSE_IntroLab"
      ? <ZSE_IntroLab studentId={studentId} lessonId={lessonId} />
      : <div className="w-full h-full flex items-center justify-center bg-gray-900 text-white"><p>Scene not found</p></div>;
  return <div className={`w-full h-full bg-black overflow-hidden ${className}`}><div className="w-full h-full">{renderScene()}</div><ZSE_HUD /></div>;
}

