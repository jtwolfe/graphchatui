import { EmulatorEngine } from './EmulatorEngine';

export interface ScenarioStep {
  action: () => void;
  delay: number;
  description: string;
}

export class ScenarioPlayer {
  private steps: ScenarioStep[] = [];
  private currentStep = 0;
  private timeoutId: ReturnType<typeof setTimeout> | null = null;
  private isPlaying = false;

  constructor(_emulator: EmulatorEngine) {
    // Emulator stored for future use
    void _emulator;
  }

  private addStep(action: () => void, delay: number, description: string) {
    this.steps.push({ action, delay, description });
  }

  private async playNext() {
    if (this.currentStep >= this.steps.length) {
      this.isPlaying = false;
      return;
    }

    const step = this.steps[this.currentStep];
    step.action();

    this.currentStep++;
    
    if (this.currentStep < this.steps.length) {
      const nextStep = this.steps[this.currentStep];
      this.timeoutId = setTimeout(() => {
        this.playNext();
      }, nextStep.delay);
    } else {
      this.isPlaying = false;
    }
  }

  start() {
    if (this.isPlaying) return;
    
    this.currentStep = 0;
    this.isPlaying = true;
    this.playNext();
  }

  stop() {
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
      this.timeoutId = null;
    }
    this.isPlaying = false;
    this.currentStep = 0;
  }

  reset() {
    this.stop();
    this.steps = [];
    this.currentStep = 0;
  }

  isActive(): boolean {
    return this.isPlaying;
  }
}

/**
 * Demo scenario: Basic conversation flow
 */
export function createBasicConversationScenario(_emulator: EmulatorEngine): ScenarioPlayer {
  const player = new ScenarioPlayer(_emulator);
  
  // Initialize
  player['addStep'](() => {
    _emulator.runChorusCycle('User asks about AI agents');
  }, 500, 'Create initial chorus');

  player['addStep'](() => {
    // This would need the chorus ID - for demo we'll use a workaround
    // In a real scenario, we'd track the IDs
    console.log('Scenario: Spawning agents');
  }, 1000, 'Agents spawn automatically');

  player['addStep'](() => {
    // Simulate tool action
    console.log('Scenario: Tool action');
  }, 1500, 'Tool action performed');

  player['addStep'](() => {
    // Simulate memory recall
    console.log('Scenario: Memory recall');
  }, 2000, 'Memory recalled');

  return player;
}

/**
 * Demo scenario: Complex branching
 */
export function createBranchingScenario(_emulator: EmulatorEngine): ScenarioPlayer {
  const player = new ScenarioPlayer(_emulator);
  
  player['addStep'](() => {
    _emulator.runChorusCycle('Complex multi-agent task');
  }, 500, 'Create chorus');

  player['addStep'](() => {
    console.log('Scenario: Multiple agents spawn');
  }, 1000, 'Multiple agents');

  player['addStep'](() => {
    console.log('Scenario: Branching occurs');
  }, 1500, 'Branching');

  return player;
}

/**
 * Quick demo that runs automatically
 */
export async function runQuickDemo(emulator: EmulatorEngine) {
  // Initialize
  const rootId = emulator.initialize();
  
  await new Promise(resolve => setTimeout(resolve, 500));
  
  // Spawn agents
  const agentId1 = emulator.spawnAgent('info-gathering', rootId);
  await new Promise(resolve => setTimeout(resolve, 300));
  
  emulator.spawnAgent('relevance-management', rootId);
  await new Promise(resolve => setTimeout(resolve, 300));
  
  // Tool action
  emulator.performToolAction('web-search', { query: 'AI agents' }, agentId1);
  await new Promise(resolve => setTimeout(resolve, 500));
  
  // Memory recall
  emulator.recallMemory('Previous conversation about AI', agentId1);
  await new Promise(resolve => setTimeout(resolve, 500));
  
  // Thinking
  emulator.extractThinking('Processing all information...', rootId);
  await new Promise(resolve => setTimeout(resolve, 500));
  
  // New chorus
  emulator.runChorusCycle('Follow-up chorus');
}

