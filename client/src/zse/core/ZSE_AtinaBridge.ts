/**
 * ZSE_AtinaBridge - Bridge between simulation and AI backend (Atina)
 * 
 * Responsibilities:
 * - Send student actions to backend via WebSocket
 * - Receive AI guidance messages
 * - Emit events for AI responses
 * 
 * The backend (Flask AI) decides what Atina says based on student actions
 */

import { io, Socket } from "socket.io-client";
import { ZSE_EventBus, ZSE_EventPayload } from "./ZSE_EventBus";

interface ZSE_StudentAction {
  actionType: string;
  objectId?: string;
  timestamp: number;
  studentId: string;
  lessonId: string;
}

interface ZSE_AIMessage {
  messageId: string;
  content: string;
  type: "guidance" | "feedback" | "encouragement" | "correction";
  timestamp: number;
}

class ZSE_AtinaBridgeClass {
  private socket: Socket | null = null;
  private studentId: string = "";
  private lessonId: string = "";
  private wsEndpoint: string = "";
  private isConnected: boolean = false;
  private unsubscribers: (() => void)[] = [];

  /**
   * Initialize the bridge with WebSocket endpoint and student metadata
   */
  initialize(config: {
    wsEndpoint: string;
    studentId: string;
    lessonId: string;
  }): void {
    this.wsEndpoint = config.wsEndpoint;
    this.studentId = config.studentId;
    this.lessonId = config.lessonId;

    this.connect();
    this.setupEventListeners();
  }

  /**
   * Connect to the WebSocket server
   */
  private connect(): void {
    if (!this.wsEndpoint) {
      console.warn("ZSE_AtinaBridge: No WebSocket endpoint configured");
      return;
    }

    this.socket = io(this.wsEndpoint, {
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: 5,
    });

    this.socket.on("connect", () => {
      this.isConnected = true;
      console.log("ZSE_AtinaBridge: Connected to AI backend");

      // Send initial handshake
      this.socket?.emit("student_joined", {
        studentId: this.studentId,
        lessonId: this.lessonId,
      });
    });

    this.socket.on("disconnect", () => {
      this.isConnected = false;
      console.log("ZSE_AtinaBridge: Disconnected from AI backend");
    });

    this.socket.on("ai_message", (message: ZSE_AIMessage) => {
      this.handleAIMessage(message);
    });

    this.socket.on("error", (error) => {
      console.error("ZSE_AtinaBridge: WebSocket error", error);
    });
  }

  /**
   * Setup listeners for simulation events to send to backend
   */
  private setupEventListeners(): void {
    const events = [
      "ZSE_OBJECT_INTERACTED",
      "ZSE_TASK_STEP_COMPLETED",
      "ZSE_STUDENT_MADE_MISTAKE",
    ] as const;

    events.forEach((eventType) => {
      const unsubscribe = ZSE_EventBus.subscribe(eventType, (payload) => {
        this.sendStudentAction(eventType, payload);
      });
      this.unsubscribers.push(unsubscribe);
    });
  }

  /**
   * Send a student action to the backend
   */
  private sendStudentAction(
    actionType: string,
    payload: ZSE_EventPayload
  ): void {
    if (!this.isConnected || !this.socket) {
      console.warn("ZSE_AtinaBridge: Not connected to backend");
      return;
    }

    const action: ZSE_StudentAction = {
      actionType,
      objectId: payload.objectId || payload.target,
      timestamp: Date.now(),
      studentId: this.studentId,
      lessonId: this.lessonId,
    };

    this.socket.emit("student_action", action);
  }

  /**
   * Handle AI message from backend
   */
  private handleAIMessage(message: ZSE_AIMessage): void {
    ZSE_EventBus.emit("ZSE_AI_MESSAGE", {
      messageId: message.messageId,
      content: message.content,
      type: message.type,
      timestamp: message.timestamp,
    });
  }

  /**
   * Send a custom message to the backend
   */
  sendMessage(content: string, type: string = "query"): void {
    if (!this.isConnected || !this.socket) {
      console.warn("ZSE_AtinaBridge: Not connected to backend");
      return;
    }

    this.socket.emit("student_message", {
      content,
      type,
      studentId: this.studentId,
      lessonId: this.lessonId,
      timestamp: Date.now(),
    });
  }

  /**
   * Check if connected to backend
   */
  getConnectionStatus(): boolean {
    return this.isConnected;
  }

  /**
   * Cleanup
   */
  destroy(): void {
    this.unsubscribers.forEach((unsub) => unsub());
    this.unsubscribers = [];

    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }
}

// Export singleton instance
export const ZSE_AtinaBridge = new ZSE_AtinaBridgeClass();
