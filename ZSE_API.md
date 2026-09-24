# ZSE API Reference

Complete API documentation for the Zero Simulation Environment core modules.

## ZSE_EventBus

Central event system for all inter-module communication.

### Methods

#### `subscribe(eventType: ZSE_EventType, listener: ZSE_EventListener): () => void`

Subscribe to an event.

**Parameters:**
- `eventType`: Type of event to listen for
- `listener`: Callback function that receives event payload

**Returns:** Unsubscribe function

**Example:**
```typescript
const unsubscribe = ZSE_EventBus.subscribe("ZSE_OBJECT_INTERACTED", (payload) => {
  console.log("Object interacted:", payload.objectId);
});

// Later, unsubscribe
unsubscribe();
```

#### `emit(eventType: ZSE_EventType, payload?: ZSE_EventPayload): void`

Emit an event to all subscribers.

**Parameters:**
- `eventType`: Type of event to emit
- `payload`: Optional event data

**Example:**
```typescript
ZSE_EventBus.emit("ZSE_OBJECT_INTERACTED", {
  objectId: "power_button",
  timestamp: Date.now(),
});
```

#### `clear(): void`

Clear all listeners (useful for cleanup).

#### `getListenerCount(eventType: ZSE_EventType): number`

Get number of listeners for an event (for debugging).

### Event Types

```typescript
type ZSE_EventType =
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
```

---

## ZSE_TaskEngine

Manages task flow and validation.

### Methods

#### `loadTask(task: ZSE_Task): void`

Load and start a task.

**Parameters:**
- `task`: Task object to load

**Example:**
```typescript
ZSE_TaskEngine.loadTask({
  taskId: "task_01",
  title: "My Task",
  steps: [
    { action: "interact", target: "object_1" },
  ],
});
```

#### `getCurrentTask(): ZSE_Task | null`

Get the currently loaded task.

**Returns:** Current task or null if no task loaded

#### `getCurrentStep(): ZSE_TaskStep | null`

Get the current step in the active task.

**Returns:** Current step or null

#### `getProgress(): { completed: number; total: number; percentage: number }`

Get task progress.

**Returns:** Progress object with completed steps, total steps, and percentage

**Example:**
```typescript
const progress = ZSE_TaskEngine.getProgress();
console.log(`Progress: ${progress.completed}/${progress.total} (${progress.percentage}%)`);
```

#### `resetTask(): void`

Reset the current task.

#### `destroy(): void`

Cleanup and remove event listeners.

### Interfaces

#### `ZSE_Task`

```typescript
interface ZSE_Task {
  taskId: string;
  title: string;
  description?: string;
  steps: ZSE_TaskStep[];
}
```

#### `ZSE_TaskStep`

```typescript
interface ZSE_TaskStep {
  action: "interact" | "observe" | "collect" | "place" | "measure";
  target: string;
  description?: string;
  optional?: boolean;
}
```

---

## ZSE_AtinaBridge

Bridge between simulation and AI backend.

### Methods

#### `initialize(config: { wsEndpoint: string; studentId: string; lessonId: string }): void`

Initialize the bridge with WebSocket endpoint and student metadata.

**Parameters:**
- `wsEndpoint`: WebSocket server URL
- `studentId`: Student identifier
- `lessonId`: Lesson identifier

**Example:**
```typescript
ZSE_AtinaBridge.initialize({
  wsEndpoint: "wss://ai-backend.example.com/socket.io",
  studentId: "student-123",
  lessonId: "lesson-chem-01",
});
```

#### `sendMessage(content: string, type?: string): void`

Send a custom message to the backend.

**Parameters:**
- `content`: Message content
- `type`: Message type (default: "query")

**Example:**
```typescript
ZSE_AtinaBridge.sendMessage("I need help with this step", "request_help");
```

#### `getConnectionStatus(): boolean`

Check if connected to backend.

**Returns:** True if connected, false otherwise

#### `destroy(): void`

Cleanup and disconnect from backend.

### Events Emitted

- `ZSE_AI_MESSAGE`: Received message from AI backend
  - Payload: `{ messageId, content, type, timestamp }`

---

## ZSE_ObjectInteractor

Manages object interactions.

### Methods

#### `registerObject(config: ZSE_InteractiveObjectConfig): void`

Register an interactive object.

**Parameters:**
- `config`: Object configuration

**Example:**
```typescript
ZSE_ObjectInteractor.registerObject({
  id: "power_button",
  name: "Power Button",
  position: [-1.5, 1.2, -0.8],
  interactive: true,
  draggable: false,
});
```

#### `unregisterObject(objectId: string): void`

Unregister an object.

#### `onObjectHover(objectId: string): void`

Handle object hover.

#### `onObjectHoverExit(objectId: string): void`

Handle object hover exit.

#### `onObjectInteract(objectId: string): void`

Handle object interaction (click/tap).

#### `onDragStart(objectId: string): void`

Handle drag start.

#### `onDrag(objectId: string, position: [number, number, number], delta: [number, number, number]): void`

Handle drag movement.

#### `onDragEnd(objectId: string, finalPosition: [number, number, number]): void`

Handle drag end.

#### `getObject(objectId: string): ZSE_InteractiveObjectConfig | undefined`

Get object configuration.

#### `getAllObjects(): ZSE_InteractiveObjectConfig[]`

Get all registered objects.

#### `getObjectState(objectId: string): ObjectState | undefined`

Get object state (hovered, selected, dragging).

#### `getSelectedObject(): string | null`

Get currently selected object ID.

#### `getHoveredObject(): string | null`

Get currently hovered object ID.

#### `clearSelection(): void`

Clear current selection.

### Interfaces

#### `ZSE_InteractiveObjectConfig`

```typescript
interface ZSE_InteractiveObjectConfig {
  id: string;
  name: string;
  position: [number, number, number];
  interactive: boolean;
  draggable?: boolean;
  description?: string;
}
```

---

## ZSE_SceneManager

Manages scene loading and state.

### Methods

#### `loadScene(config: { name: string; studentId: string; lessonId: string }): void`

Load a scene.

**Parameters:**
- `config`: Scene configuration

**Example:**
```typescript
ZSE_SceneManager.loadScene({
  name: "ZSE_IntroLab",
  studentId: "student-001",
  lessonId: "lesson-intro-01",
});
```

#### `getActiveScene(): string | null`

Get active scene name.

#### `getSceneConfig(): SceneConfig | null`

Get scene configuration.

#### `unloadScene(): void`

Unload current scene.

---

## React Components

### ZSE_InteractiveObject

Interactive 3D object component.

**Props:**
```typescript
interface ZSE_InteractiveObjectProps {
  id: string;
  name: string;
  position: [number, number, number];
  geometry: React.ReactNode;
  material: React.ReactNode;
  draggable?: boolean;
  onInteract?: (objectId: string) => void;
  onHover?: (objectId: string) => void;
  onHoverExit?: (objectId: string) => void;
  children?: React.ReactNode;
}
```

**Example:**
```tsx
<ZSE_InteractiveObject
  id="microscope"
  name="Microscope"
  position={[1.5, 1.2, -0.8]}
  geometry={<boxGeometry args={[0.3, 0.5, 0.3]} />}
  material={<meshStandardMaterial color="#666666" />}
  onInteract={(id) => console.log("Clicked:", id)}
/>
```

### ZSE_StudentController

Student movement and camera control component.

**Props:**
```typescript
interface ZSE_StudentControllerProps {
  position?: [number, number, number];
  speed?: number;
  mouseSensitivity?: number;
  children?: React.ReactNode;
}
```

**Example:**
```tsx
<ZSE_StudentController
  position={[0, 1.6, 5]}
  speed={0.15}
  mouseSensitivity={0.003}
/>
```

### ZSE_HUD

Heads-up display component.

**Props:** None (uses EventBus for data)

**Example:**
```tsx
<ZSE_HUD />
```

### ZeroSimulationEnvironment

Main simulation environment component.

**Props:**
```typescript
interface ZeroSimulationEnvironmentProps {
  scene?: "ZSE_IntroLab" | string;
  studentId?: string;
  lessonId?: string;
  wsEndpoint?: string;
  onTaskComplete?: (taskId: string) => void;
  onTaskFail?: (taskId: string) => void;
  className?: string;
}
```

**Example:**
```tsx
<ZeroSimulationEnvironment
  scene="ZSE_IntroLab"
  studentId="student-001"
  lessonId="lesson-intro-01"
  wsEndpoint="wss://backend.example.com"
  onTaskComplete={(taskId) => console.log("Task done:", taskId)}
/>
```

---

## Event Payloads

### ZSE_OBJECT_INTERACTED

```typescript
{
  objectId: string;
  object: ZSE_InteractiveObjectConfig;
  timestamp: number;
}
```

### ZSE_TASK_STEP_COMPLETED

```typescript
{
  taskId: string;
  stepIndex: number;
  step: ZSE_TaskStep;
}
```

### ZSE_TASK_COMPLETED

```typescript
{
  taskId: string;
  title: string;
  completedSteps: number;
  totalSteps: number;
}
```

### ZSE_STUDENT_MADE_MISTAKE

```typescript
{
  expectedTarget: string;
  actualTarget: string;
  stepIndex: number;
}
```

### ZSE_AI_MESSAGE

```typescript
{
  messageId: string;
  content: string;
  type: "guidance" | "feedback" | "encouragement" | "correction";
  timestamp: number;
}
```

### ZSE_STUDENT_MOVED

```typescript
{
  position: [number, number, number];
  direction: [number, number, number];
  timestamp: number;
}
```

---

## Best Practices

1. **Always unsubscribe from events** when components unmount to prevent memory leaks
2. **Use the EventBus** for all inter-module communication instead of direct imports
3. **Follow the ZSE_ naming convention** for all new modules and components
4. **Cleanup resources** in useEffect return functions
5. **Type all event payloads** for better IDE support and error catching
6. **Test with both standalone and embedded modes** to ensure compatibility
