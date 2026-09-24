/**
 * ZSE_EventBus - Central event system for the Zero Simulation Environment
 * 
 * Manages communication between:
 * - Interaction system
 * - Task engine
 * - Atina bridge
 * - UI layer
 * 
 * All events are prefixed with ZSE_ to avoid naming conflicts
 */

export type ZSE_EventType =
  | "ZSE_OBJECT_INTERACTED"
  | "ZSE_OBJECT_HOVERED"
  | "ZSE_OBJECT_HOVER_EXIT"
  | "ZSE_OBJECT_DRAG_START"
  | "ZSE_OBJECT_DRAGGING"
  | "ZSE_OBJECT_DRAG_END"
  | "ZSE_TASK_STEP_COMPLETED"
  | "ZSE_TASK_COMPLETED"
  | "ZSE_TASK_FAILED"
  | "ZSE_STUDENT_MOVED"
  | "ZSE_STUDENT_MADE_MISTAKE"
  | "ZSE_AI_MESSAGE"
  | "ZSE_SCENE_LOADED"
  | "ZSE_SIMULATION_STARTED"
  | "ZSE_SIMULATION_PAUSED"
  | "ZSE_SIMULATION_RESUMED";

export interface ZSE_EventPayload {
  [key: string]: any;
}

export interface ZSE_EventListener {
  (payload: ZSE_EventPayload): void;
}

class ZSE_EventBusClass {
  private listeners: Map<ZSE_EventType, Set<ZSE_EventListener>> = new Map();

  /**
   * Subscribe to an event
   */
  subscribe(eventType: ZSE_EventType, listener: ZSE_EventListener): () => void {
    if (!this.listeners.has(eventType)) {
      this.listeners.set(eventType, new Set());
    }
    this.listeners.get(eventType)!.add(listener);

    // Return unsubscribe function
    return () => {
      this.listeners.get(eventType)?.delete(listener);
    };
  }

  /**
   * Emit an event to all subscribers
   */
  emit(eventType: ZSE_EventType, payload: ZSE_EventPayload = {}): void {
    const listeners = this.listeners.get(eventType);
    if (listeners) {
      listeners.forEach((listener) => {
        try {
          listener(payload);
        } catch (error) {
          console.error(`Error in ZSE_EventBus listener for ${eventType}:`, error);
        }
      });
    }
  }

  /**
   * Clear all listeners (useful for cleanup)
   */
  clear(): void {
    this.listeners.clear();
  }

  /**
   * Get number of listeners for an event (for debugging)
   */
  getListenerCount(eventType: ZSE_EventType): number {
    return this.listeners.get(eventType)?.size ?? 0;
  }
}

// Export singleton instance
export const ZSE_EventBus = new ZSE_EventBusClass();
