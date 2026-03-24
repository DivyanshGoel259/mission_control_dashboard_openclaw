export type HierarchyNode = {
  id: string;
  name: string;
  role: string;
  hierarchyLevel: string;
  status: string;
  avatar: string | null;
  teamName?: string;
  teamColor?: string;
  childCount: number;
  taskCount: number;
  children: HierarchyNode[];
};

export type OrgChartNode = {
  id: string;
  type: string;
  position: { x: number; y: number };
  data: HierarchyNode;
};

export type OrgChartEdge = {
  id: string;
  source: string;
  target: string;
  type?: string;
  animated?: boolean;
};
