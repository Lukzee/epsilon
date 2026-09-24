import { ZSE_Task } from "./ZSE_TaskEngine";

export const TASK_INTRO_LAB_STARTUP: ZSE_Task = {
  taskId: "clinical_lab_specimen_01", title: "Prepare a patient specimen", description: "Power the analyzer and stage the sample using the standard pre-analytical workflow.",
  steps: [
    { action: "interact", target: "power_button", description: "Power on the chemistry analyzer" },
    { action: "interact", target: "main_console", description: "Run the analyzer readiness check" },
    { action: "interact", target: "sample_rack", description: "Select the labeled specimen rack" },
    { action: "interact", target: "pipette", description: "Pick up the calibrated pipette" },
  ],
};

export const TASK_CENTRIFUGE_BALANCE: ZSE_Task = {
  taskId: "clinical_lab_centrifuge_02", title: "Balance the centrifuge", description: "Place a matched pair, secure the lid, and start the spin without creating an unsafe imbalance.",
  steps: [
    { action: "interact", target: "tube_a", description: "Place the red specimen tube in the rotor" },
    { action: "interact", target: "tube_b", description: "Place the matched blue counterbalance tube opposite it" },
    { action: "interact", target: "centrifuge_lid", description: "Close and secure the centrifuge lid" },
    { action: "interact", target: "start_button", description: "Start the balanced spin" },
  ],
};

export const TASK_EXAMINE_EQUIPMENT: ZSE_Task = {
  taskId: "clinical_lab_equipment_03", title: "Identify essential equipment", description: "Explore the tools used to prepare and process a specimen safely.",
  steps: [
    { action: "interact", target: "centrifuge", description: "Inspect the centrifuge lid and safety lock" },
    { action: "interact", target: "sample_rack", description: "Check the specimen rack" },
    { action: "interact", target: "pipette", description: "Inspect the calibrated pipette" },
  ],
};

export const ALL_TASKS: Record<string, ZSE_Task> = {
  [TASK_INTRO_LAB_STARTUP.taskId]: TASK_INTRO_LAB_STARTUP,
  [TASK_CENTRIFUGE_BALANCE.taskId]: TASK_CENTRIFUGE_BALANCE,
  [TASK_EXAMINE_EQUIPMENT.taskId]: TASK_EXAMINE_EQUIPMENT,
};
export function getTaskById(taskId: string): ZSE_Task | undefined { return ALL_TASKS[taskId]; }
export function getAllTaskIds(): string[] { return Object.keys(ALL_TASKS); }

