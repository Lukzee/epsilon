/**
 * ZSE_SceneManager - Manages scene loading and state
 * 
 * Responsibilities:
 * - Track active scene
 * - Manage scene lifecycle
 * - Emit scene events
 */

import { ZSE_EventBus } from "./ZSE_EventBus";

type SceneType = "ZSE_IntroLab" | string;

interface SceneConfig {
  name: SceneType;
  studentId: string;
  lessonId: string;
}

class ZSE_SceneManagerClass {
  private activeScene: SceneType | null = null;
  private sceneConfig: SceneConfig | null = null;

  /**
   * Load a scene
   */
  loadScene(config: SceneConfig): void {
    this.activeScene = config.name;
    this.sceneConfig = config;

    ZSE_EventBus.emit("ZSE_SCENE_LOADED", {
      sceneName: config.name,
      studentId: config.studentId,
      lessonId: config.lessonId,
    });
  }

  /**
   * Get active scene name
   */
  getActiveScene(): SceneType | null {
    return this.activeScene;
  }

  /**
   * Get scene config
   */
  getSceneConfig(): SceneConfig | null {
    return this.sceneConfig;
  }

  /**
   * Unload current scene
   */
  unloadScene(): void {
    this.activeScene = null;
    this.sceneConfig = null;
  }
}

// Export singleton instance
export const ZSE_SceneManager = new ZSE_SceneManagerClass();
