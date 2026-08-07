import { AgentType, StepStatus } from '../../shared/types';
import { eventBus } from '../timeline/event-bus';

export abstract class BaseAgent {
  public readonly agentType: AgentType;
  public status: StepStatus = 'pending';
  public currentStepId?: string;
  public taskId?: string;

  constructor(agentType: AgentType) {
    this.agentType = agentType;
  }

  public async dispatch(taskId: string, stepId: string, inputData: Record<string, any>): Promise<any> {
    this.taskId = taskId;
    this.currentStepId = stepId;
    this.status = 'running';

    eventBus.emitEvent({
      taskId: this.taskId,
      planStepId: this.currentStepId,
      eventType: 'step_started',
      actor: 'agent',
      description: `[${this.agentType.toUpperCase()}] Started step execution`,
    });

    try {
      const result = await this.executeStep(inputData);
      this.status = 'completed';

      eventBus.emitEvent({
        taskId: this.taskId,
        planStepId: this.currentStepId,
        eventType: 'step_completed',
        actor: 'agent',
        description: `[${this.agentType.toUpperCase()}] Step completed successfully`,
        metadataJson: result
      });

      return result;
    } catch (err: any) {
      this.status = 'failed';

      eventBus.emitEvent({
        taskId: this.taskId,
        planStepId: this.currentStepId,
        eventType: 'step_failed',
        actor: 'agent',
        description: `[${this.agentType.toUpperCase()}] Step failed: ${err.message}`,
        metadataJson: { error: err.message }
      });

      throw err;
    }
  }

  protected abstract executeStep(inputData: Record<string, any>): Promise<any>;
}
