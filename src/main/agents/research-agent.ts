import { BaseAgent } from './base-agent';
import { executeAgentTool } from '../agent-bridge/actions';

export class ResearchAgent extends BaseAgent {
  constructor() {
    super('research');
  }

  protected async executeStep(inputData: Record<string, any>): Promise<any> {
    const query = inputData.query || 'search query';
    const targetSite = inputData.site || 'https://www.google.com';

    // Tool Call 1: Search
    const searchResult = await executeAgentTool(
      { agentType: 'research', targetSite },
      'search',
      'read_page',
      { query },
      async () => {
        return { action: 'search', query, results: [`Sample result for ${query}`] };
      }
    );

    // Tool Call 2: Read Page
    const pageResult = await executeAgentTool(
      { agentType: 'research', targetSite },
      'read_page',
      'read_page',
      { site: targetSite },
      async () => {
        return { title: 'Page Title', textContent: 'Extracted content summary...' };
      }
    );

    return {
      summary: `Synthesized research findings for "${query}" from ${targetSite}`,
      sources: [targetSite],
      searchResult,
      pageResult
    };
  }
}
