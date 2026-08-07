export interface AXNode {
  nodeId: string;
  role: string;
  name: string;
  value?: string;
  description?: string;
  bounds?: { x: number; y: number; width: number; height: number };
  children?: AXNode[];
}

export function parseAXTree(rawNodes: any[]): AXNode[] {
  if (!Array.isArray(rawNodes)) return [];

  return rawNodes.map((node) => ({
    nodeId: node.nodeId || '',
    role: node.role?.value || 'unknown',
    name: node.name?.value || '',
    value: node.value?.value,
    description: node.description?.value,
    bounds: node.bounds,
  }));
}
