import { BaseAgent } from './base-agent';
import { executeAgentTool } from '../agent-bridge/actions';

export class FormFillAgent extends BaseAgent {
  constructor() {
    super('form_fill');
  }

  protected async executeStep(inputData: Record<string, any>): Promise<any> {
    const targetSite = inputData.site || 'https://example.com/checkout';
    const fields = inputData.fields || {};

    // Step 1: Reversible field filling
    const fillResult = await executeAgentTool(
      { agentType: 'form_fill', targetSite },
      'fill_field',
      'fill_form',
      { fields },
      async () => {
        return { status: 'filled', filledFields: Object.keys(fields) };
      }
    );

    // Step 2: Irreversible submission (Gated by Approval Modal)
    if (inputData.shouldSubmit) {
      const submitResult = await executeAgentTool(
        { agentType: 'form_fill', targetSite },
        'submit_form',
        'submit_form',
        { site: targetSite },
        async () => {
          return { status: 'submitted', timestamp: Date.now() };
        }
      );

      return { fillResult, submitResult };
    }

    return { fillResult, status: 'completed_unsubmitted' };
  }
}
