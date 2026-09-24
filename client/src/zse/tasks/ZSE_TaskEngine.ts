/**
 * ZSE_TaskEngine - Manages task flow and validation in simulations
 * 
 * Responsibilities:
 * - Load tasks from JSON
 * - Track current step
 * - Listen for object interaction events
 * - Validate correct actions
 * - Emit progress events
 */

import { ZSE_EventBus, ZSE_EventPayload } from "../core/ZSE_EventBus";

export interface ZSE_TaskStep {
  action: "interact" | "observe" | "collect" | "place" | "measure";
  target: string;
  description?: string;
  optional?: boolean;
}

export interface ZSE_Task {
  taskId: string;
  title: string;
  description?: string;
  steps: ZSE_TaskStep[];
}

interface TaskState {
  currentTask: ZSE_Task | null;
  currentStepIndex: number;
  completedSteps: Set<number>;
  isTaskActive: boolean;
}

class ZSE_TaskEngineClass {
  private state: TaskState = {
    currentTask: null,
    currentStepIndex: 0,
    completedSteps: new Set(),
    isTaskActive: false,
  };

  private unsubscribers: (() => void)[] = [];

  constructor() {
    this.setupEventListeners();
  }

  /**
   * Setup listeners for interaction events
   */
  private setupEventListeners(): void {
    const unsubscribe = ZSE_EventBus.subscribe(
      "ZSE_OBJECT_INTERACTED",
      (payload: ZSE_EventPayload) => {
        this.validateStep(payload.objectId);
      }
    );
    this.unsubscribers.push(unsubscribe);
  }

  /**
   * Load and start a task
   */
  loadTask(task: ZSE_Task): void {
    this.state.currentTask = task;
    this.state.currentStepIndex = 0;
    this.state.completedSteps.clear();
    this.state.isTaskActive = true;

    ZSE_EventBus.emit("ZSE_SIMULATION_STARTED", {
      taskId: task.taskId,
      title: task.title,
    });
  }

  /**
   * Validate if an object interaction matches the current step
   */
  private validateStep(objectId: string): void {
    if (!this.state.currentTask || !this.state.isTaskActive) {
      return;
    }

    const currentStep = this.state.currentTask.steps[this.state.currentStepIndex];
    if (!currentStep) {
      return;
    }

    if (currentStep.target === objectId) {
      // Correct action
      this.completeStep();
    } else {
      // Wrong action
      ZSE_EventBus.emit("ZSE_STUDENT_MADE_MISTAKE", {
        expectedTarget: currentStep.target,
        actualTarget: objectId,
        stepIndex: this.state.currentStepIndex,
      });
    }
  }

  /**
   * Mark current step as completed and move to next
   */
  private completeStep(): void {
    if (!this.state.currentTask) return;

    this.state.completedSteps.add(this.state.currentStepIndex);

    ZSE_EventBus.emit("ZSE_TASK_STEP_COMPLETED", {
      taskId: this.state.currentTask.taskId,
      stepIndex: this.state.currentStepIndex,
      step: this.state.currentTask.steps[this.state.currentStepIndex],
    });

    // Move to next step
    this.state.currentStepIndex++;

    // Check if task is complete
    if (this.state.currentStepIndex >= this.state.currentTask.steps.length) {
      this.completeTask();
    }
  }

  /**
   * Mark task as completed
   */
  private completeTask(): void {
    if (!this.state.currentTask) return;

    this.state.isTaskActive = false;

    ZSE_EventBus.emit("ZSE_TASK_COMPLETED", {
      taskId: this.state.currentTask.taskId,
      title: this.state.currentTask.title,
      completedSteps: this.state.completedSteps.size,
      totalSteps: this.state.currentTask.steps.length,
    });
  }

  /**
   * Get current task
   */
  getCurrentTask(): ZSE_Task | null {
    return this.state.currentTask;
  }

  /**
   * Get current step
   */
  getCurrentStep(): ZSE_TaskStep | null {
    if (!this.state.currentTask) return null;
    return this.state.currentTask.steps[this.state.currentStepIndex] || null;
  }

  /**
   * Get progress
   */
  getProgress(): {
    completed: number;
    total: number;
    percentage: number;
  } {
    if (!this.state.currentTask) {
      return { completed: 0, total: 0, percentage: 0 };
    }
    const completed = this.state.completedSteps.size;
    const total = this.state.currentTask.steps.length;
    return {
      completed,
      total,
      percentage: total > 0 ? (completed / total) * 100 : 0,
    };
  }

  /**
   * Reset task
   */
  resetTask(): void {
    this.state.currentTask = null;
    this.state.currentStepIndex = 0;
    this.state.completedSteps.clear();
    this.state.isTaskActive = false;
  }

  /**
   * Cleanup
   */
  destroy(): void {
    this.unsubscribers.forEach((unsub) => unsub());
    this.unsubscribers = [];
  }
}

// Export singleton instance
export const ZSE_TaskEngine = new ZSE_TaskEngineClass();
