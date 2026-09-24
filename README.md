# Zero Simulation Environment (ZSE) MVP

A web-based immersive 3D simulation engine built with React Three Fiber that provides interactive skill-practice simulations, virtual labs, and AI-guided learning environments. The system is modular, embeddable, and designed to integrate with ComfyLearn's AI tutor platform.

## Architecture Overview

### Core Principles

The ZSE follows a modular, event-driven architecture with the following key principles:

1. **Global Namespace Rule**: All core classes, IDs, and components are prefixed with `ZSE_` to ensure safe embedding inside ComfyLearn without naming conflicts.

2. **Event-Driven Communication**: The `ZSE_EventBus` serves as the central hub for all inter-module communication, enabling loose coupling between systems.

3. **Scene-Based Structure**: Simulations are organized as discrete scenes (e.g., `ZSE_IntroLab`) that can be loaded and unloaded independently.

4. **Embeddable Design**: The system supports both standalone mode (full-page app) and embedded mode (React component within ComfyLearn).

### Core Modules

#### 1. **ZSE_EventBus** (`client/src/zse/core/ZSE_EventBus.ts`)

Central event system for communication between all modules.

**Responsibilities:**
- Subscribe to and emit typed events
- Manage event listeners
- Ensure all events are prefixed with `ZSE_`

**Key Events:**
- `ZSE_OBJECT_INTERACTED` - Student interacted with an object
- `ZSE_TASK_STEP_COMPLETED` - A task step was completed
- `ZSE_TASK_COMPLETED` - Entire task finished
- `ZSE_STUDENT_MADE_MISTAKE` - Student performed wrong action
- `ZSE_AI_MESSAGE` - Message from AI backend
- `ZSE_SCENE_LOADED` - Scene initialization complete

#### 2. **ZSE_TaskEngine** (`client/src/zse/tasks/ZSE_TaskEngine.ts`)

Manages task flow and validation in simulations.

**Responsibilities:**
- Load tasks from JSON schema
- Track current step and progress
- Validate student actions against expected steps
- Emit task progress events

**Usage:**
```typescript
import { ZSE_TaskEngine } from "@/zse/tasks/ZSE_TaskEngine";
import { TASK_INTRO_LAB_STARTUP } from "@/zse/tasks/taskSchemas";

ZSE_TaskEngine.loadTask(TASK_INTRO_LAB_STARTUP);
const progress = ZSE_TaskEngine.getProgress(); // { completed: 0, total: 2, percentage: 0 }
```

#### 3. **ZSE_AtinaBridge** (`client/src/zse/core/ZSE_AtinaBridge.ts`)

Bridge between simulation and AI backend (Atina).

**Responsibilities:**
- Send student actions to backend via WebSocket
- Receive AI guidance messages
- Emit events for AI responses

**Usage:**
```typescript
import { ZSE_AtinaBridge } from "@/zse/core/ZSE_AtinaBridge";

ZSE_AtinaBridge.initialize({
  wsEndpoint: "wss://ai-backend.example.com",
  studentId: "student-123",
  lessonId: "lesson-chem-01",
});
```

#### 4. **ZSE_SceneManager** (`client/src/zse/core/ZSE_SceneManager.ts`)

Manages scene loading and state.

**Responsibilities:**
- Track active scene
- Manage scene lifecycle
- Emit scene events

#### 5. **ZSE_ObjectInteractor** (`client/src/zse/interaction/ZSE_ObjectInteractor.ts`)

Manages object interactions in the simulation.

**Responsibilities:**
- Register/unregister interactive objects
- Handle hover, click, and drag events
- Track object state (hovered, selected, dragging)
- Emit interaction events

### Interaction System

#### **ZSE_InteractiveObject** (`client/src/zse/interaction/ZSE_InteractiveObject.tsx`)

React component for interactive 3D objects.

**Features:**
- Highlight on hover
- Click/tap to interact
- Optional drag support
- Raycasting from camera pointer

**Usage:**
```tsx
<ZSE_InteractiveObject
  id="power_button"
  name="Power Button"
  position={[-1.5, 1.2, -0.8]}
  geometry={<boxGeometry args={[0.2, 0.1, 0.2]} />}
  material={<meshStandardMaterial color="#ff0000" />}
  draggable={false}
  onInteract={(objectId) => console.log("Interacted:", objectId)}
/>
```

#### **ZSE_StudentController** (`client/src/zse/interaction/ZSE_StudentController.tsx`)

Manages student movement and camera controls.

**Features:**
- WASD movement
- Mouse look controls (pointer lock)
- Collision detection with environment
- Jump support (spacebar)

### Scenes

#### **ZSE_IntroLab** (`client/src/zse/scenes/ZSE_IntroLab.tsx`)

The MVP simulation scene featuring a virtual lab environment.

**Features:**
- 3D lab room with walls, floor, and table
- Five interactive objects:
  - Power Button (red, interactive)
  - Main Console (black with blue glow, interactive)
  - Microscope (gray, interactive)
  - Beaker (blue, draggable)
  - Test Tube Rack (brown, interactive)
- Physics-based collision detection
- Realistic lighting and shadows
- Student controller for navigation

### UI Layer

#### **ZSE_HUD** (`client/src/zse/ui/ZSE_HUD.tsx`)

Heads-Up Display for task instructions and feedback.

**Features:**
- Task instructions panel (top-left)
- Progress indicator with percentage
- Feedback messages (center-bottom)
- Help text (bottom-right)
- Auto-dismissing notifications
- Color-coded message types (success, error, AI guidance)

#### **ZeroSimulationEnvironment** (`client/src/zse/ui/ZeroSimulationEnvironment.tsx`)

Main component for ZSE supporting both standalone and embedded modes.

**Props:**
```typescript
interface ZeroSimulationEnvironmentProps {
  scene?: "ZSE_IntroLab" | string;           // Scene to load
  studentId?: string;                        // Student identifier
  lessonId?: string;                         // Lesson identifier
  wsEndpoint?: string;                       // WebSocket endpoint for AI backend
  onTaskComplete?: (taskId: string) => void; // Callback on task completion
  onTaskFail?: (taskId: string) => void;     // Callback on task failure
  className?: string;                        // CSS class for styling
}
```

## Task System

### Task Schema

Tasks are defined as JSON objects with steps that guide students through simulations.

**Example Task:**
```typescript
const TASK_INTRO_LAB_STARTUP: ZSE_Task = {
  taskId: "intro_task_01",
  title: "Turn On the Lab System",
  description: "Learn how to power up the lab equipment",
  steps: [
    {
      action: "interact",
      target: "power_button",
      description: "Click the power button to activate the system",
    },
    {
      action: "interact",
      target: "main_console",
      description: "Interact with the main console to initialize",
    },
  ],
};
```

**Task Steps:**
- `action`: Type of action (interact, observe, collect, place, measure)
- `target`: ID of the target object
- `description`: User-friendly description of the step
- `optional`: Whether the step is optional

### Available Tasks

Located in `client/src/zse/tasks/taskSchemas.ts`:

1. **TASK_INTRO_LAB_STARTUP** - Turn on the lab system (2 steps)
2. **TASK_EXAMINE_EQUIPMENT** - Examine lab equipment (3 steps)

## Usage

### Standalone Mode

```tsx
import { ZeroSimulationEnvironment } from "@/zse/ui/ZeroSimulationEnvironment";

export default function Home() {
  return (
    <div className="w-screen h-screen">
      <ZeroSimulationEnvironment
        scene="ZSE_IntroLab"
        studentId="student-001"
        lessonId="lesson-intro-01"
      />
    </div>
  );
}
```

### Embedded Mode (in ComfyLearn)

```tsx
import { ZeroSimulationEnvironment } from "zse";

export function LessonComponent() {
  return (
    <ZeroSimulationEnvironment
      scene="ZSE_IntroLab"
      studentId={currentStudent.id}
      lessonId={currentLesson.id}
      wsEndpoint="wss://atina-backend.comfylearn.com"
      onTaskComplete={(taskId) => {
        console.log("Task completed:", taskId);
        // Update lesson progress
      }}
    />
  );
}
```

## File Structure

```
client/src/zse/
├── core/
│   ├── ZSE_EventBus.ts           # Central event system
│   ├── ZSE_AtinaBridge.ts        # AI backend integration
│   └── ZSE_SceneManager.ts       # Scene management
├── interaction/
│   ├── ZSE_ObjectInteractor.ts   # Object interaction logic
│   ├── ZSE_InteractiveObject.tsx # Interactive object component
│   └── ZSE_StudentController.tsx # Student movement/camera
├── tasks/
│   ├── ZSE_TaskEngine.ts         # Task flow management
│   └── taskSchemas.ts            # Task definitions
├── scenes/
│   └── ZSE_IntroLab.tsx          # MVP lab scene
└── ui/
    ├── ZSE_HUD.tsx               # Heads-up display
    └── ZeroSimulationEnvironment.tsx # Main component
```

## Tech Stack

- **Frontend**: React 19
- **3D Engine**: React Three Fiber + Three.js
- **Physics**: @react-three/rapier
- **3D Helpers**: @react-three/drei
- **State Management**: Zustand
- **State Machines**: XState
- **Real-time Communication**: Socket.IO
- **Styling**: Tailwind CSS

## Controls

- **WASD**: Move forward/backward/left/right
- **Mouse**: Look around (click to enable pointer lock)
- **Space**: Jump
- **Click**: Interact with objects

## Development Workflow

### Adding a New Task

1. Define task in `client/src/zse/tasks/taskSchemas.ts`:
```typescript
export const TASK_NEW_EXPERIMENT: ZSE_Task = {
  taskId: "new_task_01",
  title: "New Experiment",
  steps: [
    { action: "interact", target: "object_id", description: "Do something" },
  ],
};
```

2. Add to `ALL_TASKS` export
3. Load in component: `ZSE_TaskEngine.loadTask(TASK_NEW_EXPERIMENT)`

### Adding a New Interactive Object

1. Create object in scene:
```tsx
<ZSE_InteractiveObject
  id="new_object"
  name="New Object"
  position={[0, 1, 0]}
  geometry={<boxGeometry args={[0.5, 0.5, 0.5]} />}
  material={<meshStandardMaterial color="#ff0000" />}
/>
```

2. Register in `taskSchemas.ts` as a task target

### Adding a New Scene

1. Create scene component in `client/src/zse/scenes/`:
```tsx
export function ZSE_NewScene({ studentId, lessonId }: Props) {
  useEffect(() => {
    ZSE_SceneManager.loadScene({
      name: "ZSE_NewScene",
      studentId,
      lessonId,
    });
  }, [studentId, lessonId]);

  return <Canvas>{/* Scene content */}</Canvas>;
}
```

2. Update `ZeroSimulationEnvironment` to load new scene

## API Integration

### Connecting to Atina Backend

```typescript
// In your component
useEffect(() => {
  ZSE_AtinaBridge.initialize({
    wsEndpoint: "wss://your-backend.com/socket.io",
    studentId: "student-123",
    lessonId: "lesson-456",
  });

  // Listen for AI messages
  const unsubscribe = ZSE_EventBus.subscribe("ZSE_AI_MESSAGE", (payload) => {
    console.log("AI says:", payload.content);
  });

  return () => {
    unsubscribe();
    ZSE_AtinaBridge.destroy();
  };
}, []);
```

## Performance Considerations

1. **Physics**: Rapier physics is computationally intensive; limit colliders to essential objects
2. **Rendering**: Use LOD (Level of Detail) for complex models
3. **Memory**: Unload scenes when not in use
4. **Network**: WebSocket connections should be closed when component unmounts

## Future Enhancements

1. **Advanced Physics**: Implement more complex physics interactions
2. **Multiplayer**: Add support for collaborative simulations
3. **Analytics**: Track student interactions and learning progress
4. **Customization**: Allow educators to create custom scenes and tasks
5. **VR Support**: Add WebXR support for VR headsets
6. **Mobile**: Optimize for mobile devices with touch controls

## Troubleshooting

### Objects not appearing
- Check object position is within scene bounds
- Verify geometry and material are properly defined
- Check console for Three.js errors

### Interactions not working
- Ensure object is registered with `ZSE_ObjectInteractor`
- Verify task target matches object ID
- Check EventBus listeners are properly subscribed

### Performance issues
- Reduce number of physics bodies
- Lower shadow map resolution
- Use simpler geometries
- Profile with Chrome DevTools

## Contributing

When adding new features:

1. Follow the `ZSE_` naming convention for all core systems
2. Use the EventBus for inter-module communication
3. Keep components modular and reusable
4. Add TypeScript types for all interfaces
5. Document new modules with JSDoc comments
6. Test with both standalone and embedded modes

## License

MIT
