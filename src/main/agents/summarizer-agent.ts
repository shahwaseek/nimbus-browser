import { BaseAgent } from './base-agent';
import { executeAgentTool } from '../agent-bridge/actions';

export class SummarizerAgent extends BaseAgent {
  constructor() {
    super('summarizer');
  }

  protected async executeStep(inputData: Record<string, any>): Promise<any> {
    const targetSite = inputData.site || 'https://example.com';

    const pageRead = await executeAgentTool(
      { agentType: 'summarizer', targetSite },
      'read_page',
      'read_page',
      {},
      async () => {
        return { textContent: inputData.rawText || 'Page content to summarize...' };
      }
    );

    return {
      summary: `Concise summary of ${targetSite}: Key points extracted successfully.`,
      pageRead
    };
  }
}
