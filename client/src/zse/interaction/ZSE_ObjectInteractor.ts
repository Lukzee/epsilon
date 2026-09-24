/**
 * ZSE_ObjectInteractor - Manages object interactions in the simulation
 * 
 * Responsibilities:
 * - Track interactive objects
 * - Handle raycasting for object selection
 * - Emit interaction events
 * - Manage object state (highlighted, selected, etc.)
 */

import { ZSE_EventBus } from "../core/ZSE_EventBus";

export interface ZSE_InteractiveObjectConfig {
  id: string;
  name: string;
  position: [number, number, number];
  interactive: boolean;
  draggable?: boolean;
  description?: string;
}

interface ObjectState {
  isHovered: boolean;
  isSelected: boolean;
  isDragging: boolean;
}

class ZSE_ObjectInteractorClass {
  private objects: Map<string, ZSE_InteractiveObjectConfig> = new Map();
  private objectStates: Map<string, ObjectState> = new Map();
  private selectedObject: string | null = null;
  private hoveredObject: string | null = null;

  /**
   * Register an interactive object
   */
  registerObject(config: ZSE_InteractiveObjectConfig): void {
    this.objects.set(config.id, config);
    this.objectStates.set(config.id, {
      isHovered: false,
      isSelected: false,
      isDragging: false,
    });
  }

  /**
   * Unregister an object
   */
  unregisterObject(objectId: string): void {
    this.objects.delete(objectId);
    this.objectStates.delete(objectId);
  }

  /**
   * Handle object hover
   */
  onObjectHover(objectId: string): void {
    const state = this.objectStates.get(objectId);
    if (!state) return;

    // Clear previous hover
    if (this.hoveredObject && this.hoveredObject !== objectId) {
      const prevState = this.objectStates.get(this.hoveredObject);
      if (prevState) {
        prevState.isHovered = false;
      }
    }

    state.isHovered = true;
    this.hoveredObject = objectId;

    ZSE_EventBus.emit("ZSE_OBJECT_HOVERED", {
      objectId,
      object: this.objects.get(objectId),
    });
  }

  /**
   * Handle object hover exit
   */
  onObjectHoverExit(objectId: string): void {
    const state = this.objectStates.get(objectId);
    if (!state) return;

    state.isHovered = false;
    if (this.hoveredObject === objectId) {
      this.hoveredObject = null;
    }

    ZSE_EventBus.emit("ZSE_OBJECT_HOVER_EXIT", {
      objectId,
    });
  }

  /**
   * Handle object interaction (click/tap)
   */
  onObjectInteract(objectId: string): void {
    const config = this.objects.get(objectId);
    const state = this.objectStates.get(objectId);

    if (!config || !state || !config.interactive) {
      return;
    }

    state.isSelected = true;
    this.selectedObject = objectId;

    ZSE_EventBus.emit("ZSE_OBJECT_INTERACTED", {
      objectId,
      object: config,
      timestamp: Date.now(),
    });
  }

  /**
   * Handle drag start
   */
  onDragStart(objectId: string): void {
    const config = this.objects.get(objectId);
    const state = this.objectStates.get(objectId);

    if (!config || !state || !config.draggable) {
      return;
    }

    state.isDragging = true;

    ZSE_EventBus.emit("ZSE_OBJECT_DRAG_START", {
      objectId,
      object: config,
    });
  }

  /**
   * Handle drag
   */
  onDrag(
    objectId: string,
    position: [number, number, number],
    delta: [number, number, number]
  ): void {
    const state = this.objectStates.get(objectId);
    if (!state || !state.isDragging) {
      return;
    }

    ZSE_EventBus.emit("ZSE_OBJECT_DRAGGING", {
      objectId,
      position,
      delta,
    });
  }

  /**
   * Handle drag end
   */
  onDragEnd(objectId: string, finalPosition: [number, number, number]): void {
    const state = this.objectStates.get(objectId);
    if (!state) {
      return;
    }

    state.isDragging = false;

    ZSE_EventBus.emit("ZSE_OBJECT_DRAG_END", {
      objectId,
      finalPosition,
    });
  }

  /**
   * Get object by ID
   */
  getObject(objectId: string): ZSE_InteractiveObjectConfig | undefined {
    return this.objects.get(objectId);
  }

  /**
   * Get all objects
   */
  getAllObjects(): ZSE_InteractiveObjectConfig[] {
    return Array.from(this.objects.values());
  }

  /**
   * Get object state
   */
  getObjectState(objectId: string): ObjectState | undefined {
    return this.objectStates.get(objectId);
  }

  /**
   * Get currently selected object
   */
  getSelectedObject(): string | null {
    return this.selectedObject;
  }

  /**
   * Get currently hovered object
   */
  getHoveredObject(): string | null {
    return this.hoveredObject;
  }

  /**
   * Clear selection
   */
  clearSelection(): void {
    if (this.selectedObject) {
      const state = this.objectStates.get(this.selectedObject);
      if (state) {
        state.isSelected = false;
      }
    }
    this.selectedObject = null;
  }
}

// Export singleton instance
export const ZSE_ObjectInteractor = new ZSE_ObjectInteractorClass();
