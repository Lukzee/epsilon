# ZSE Quick Start Guide

Get up and running with the Zero Simulation Environment in minutes.

## Installation

The project is already set up with all dependencies installed. To start development:

```bash
cd /home/ubuntu/zse
pnpm dev
```

The development server will start at `http://localhost:3000/`

## Running the MVP

The MVP is already configured and running. You should see:

1. **3D Lab Environment** - A virtual lab with walls, floor, and a table
2. **Interactive Objects** - Five objects you can interact with:
   - Power Button (red)
   - Main Console (black with blue glow)
   - Microscope (gray)
   - Beaker (blue, draggable)
   - Test Tube Rack (brown)
3. **Task System** - "Turn On the Lab System" task with 2 steps
4. **HUD** - Task instructions, progress tracking, and feedback messages

## Controls

- **WASD** - Move around the lab
- **Mouse** - Look around (click to enable pointer lock)
- **Click Objects** - Interact with interactive objects
- **Space** - Jump

## Trying the Task

1. Start the app - you'll see the task "Turn On the Lab System"
2. The HUD shows: "Current Step: Click the power button to activate the system"
3. Click the red power button on the table
4. The HUD updates to the next step: "Interact with the main console to initialize"
5. Click the black console
6. Success! Task completed with a green success message

## Project Structure

```
client/src/zse/
├── core/              # Core modules (EventBus, AtinaBridge, etc.)
├── interaction/       # Object interactions and student controller
├── tasks/             # Task definitions and engine
├── scenes/            # 3D scenes (ZSE_IntroLab)
└── ui/                # UI components (HUD, main environment)
```

## Common Tasks

### Add a New Interactive Object

Edit `client/src/zse/scenes/ZSE_IntroLab.tsx`:

```tsx
<ZSE_InteractiveObject
  id="new_object"
  name="New Object"
  position={[0, 1.2, 0]}
  geometry={<boxGeometry args={[0.3, 0.3, 0.3]} />}
  material={<meshStandardMaterial color="#ff0000" />}
/>
```

### Add a New Task

Edit `client/src/zse/tasks/taskSchemas.ts`:

```typescript
export const TASK_NEW: ZSE_Task = {
  taskId: "new_task",
  title: "New Task",
  steps: [
    { action: "interact", target: "new_object", description: "Click the new object" },
  ],
};

export const ALL_TASKS = {
  ...existing_tasks,
  [TASK_NEW.taskId]: TASK_NEW,
};
```

Then load it in your component:

```typescript
ZSE_TaskEngine.loadTask(TASK_NEW);
```

### Connect to AI Backend

In `client/src/pages/Home.tsx`:

```tsx
<ZeroSimulationEnvironment
  scene="ZSE_IntroLab"
  studentId="student-001"
  lessonId="lesson-intro-01"
  wsEndpoint="wss://your-backend.com/socket.io"
/>
```

### Listen to Events

```typescript
import { ZSE_EventBus } from "@/zse/core/ZSE_EventBus";

// Listen for object interactions
const unsubscribe = ZSE_EventBus.subscribe("ZSE_OBJECT_INTERACTED", (payload) => {
  console.log("Object clicked:", payload.objectId);
});

// Clean up when done
unsubscribe();
```

## Debugging

### Check if objects are registered

```typescript
import { ZSE_ObjectInteractor } from "@/zse/interaction/ZSE_ObjectInteractor";

const allObjects = ZSE_ObjectInteractor.getAllObjects();
console.log("Registered objects:", allObjects);
```

### Check task progress

```typescript
import { ZSE_TaskEngine } from "@/zse/tasks/ZSE_TaskEngine";

const progress = ZSE_TaskEngine.getProgress();
console.log("Task progress:", progress);
```

### Check event listeners

```typescript
import { ZSE_EventBus } from "@/zse/core/ZSE_EventBus";

const count = ZSE_EventBus.getListenerCount("ZSE_OBJECT_INTERACTED");
console.log("Listeners for ZSE_OBJECT_INTERACTED:", count);
```

## Performance Tips

1. **Limit Physics Bodies** - Only add Rapier colliders to essential objects
2. **Use Simpler Geometries** - Avoid high-poly models
3. **Optimize Shadows** - Reduce shadow map resolution if needed
4. **Lazy Load Scenes** - Unload scenes when not in use

## Troubleshooting

### Objects not appearing
- Check the position is within scene bounds
- Verify geometry and material are defined
- Check browser console for Three.js errors

### Interactions not working
- Ensure object ID matches task target
- Check EventBus has subscribers
- Verify object is registered with ZSE_ObjectInteractor

### Performance issues
- Profile with Chrome DevTools (Performance tab)
- Reduce number of physics bodies
- Lower shadow map resolution
- Use simpler geometries

## Next Steps

1. **Read the full documentation**: See `ZSE_README.md`
2. **Check the API reference**: See `ZSE_API.md`
3. **Explore the code**: Start with `client/src/zse/ui/ZeroSimulationEnvironment.tsx`
4. **Add more tasks**: Create custom tasks in `taskSchemas.ts`
5. **Create new scenes**: Add scenes in `client/src/zse/scenes/`
6. **Integrate with backend**: Connect to your AI backend via WebSocket

## Support

For questions or issues:

1. Check the console for error messages
2. Review the API documentation in `ZSE_API.md`
3. Look at existing implementations for examples
4. Check the TypeScript types for available options

Happy building! 🚀
