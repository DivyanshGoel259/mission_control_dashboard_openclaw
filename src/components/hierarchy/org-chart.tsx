"use client";
import { useAgents } from "@/hooks/use-agents";

import { useCallback, useMemo, useRef } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  type Node,
  type Edge,
  type ReactFlowInstance,
  BackgroundVariant,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { motion } from "framer-motion";

import { OrgChartNode, type AgentNodeData } from "./org-chart-node";
import { OrgChartEdge } from "./org-chart-edge";
import type { Department } from "./org-chart-controls";

const nodeTypes = { agentNode: OrgChartNode };
const edgeTypes = { orgEdge: OrgChartEdge };

const H_GAP = 250;
const V_GAP = 150;

/* --- Real hierarchy structure (no VPs/Directors) --------------- */
interface HierarchyMember {
  id: string;
  name: string;
  role: string;
  department: AgentNodeData["department"];
  status: AgentNodeData["status"];
  children?: HierarchyMember[];
}

const STATIC_HIERARCHY: HierarchyMember = {
  id: "ceo-vanna-prime", name: "CEO", role: "CEO", department: "Executive", status: "active",
  children: [
    {
      id: "cto-cipher-core", name: "CTO", role: "CTO", department: "Engineering", status: "active",
      children: [{
        id: "em-bolt-runner", name: "Engineering Manager", role: "Engineering Manager", department: "Engineering", status: "active",
        children: [
          { id: "se-helix-prime", name: "Senior Engineer", role: "Senior Engineer", department: "Engineering", status: "active" },
          { id: "fe-pixel-sage", name: "Frontend Engineer", role: "Frontend Engineer", department: "Engineering", status: "active" },
          { id: "be-flux-node", name: "Backend Engineer", role: "Backend Engineer", department: "Engineering", status: "active" },
          { id: "sca-sentinel-lock", name: "Smart Contract Auditor", role: "Smart Contract Auditor", department: "Engineering", status: "active" },
          { id: "qa-probe-alpha", name: "QA Engineer", role: "QA Engineer", department: "Engineering", status: "active" },
          { id: "devops-cloud-drift", name: "DevOps Engineer", role: "DevOps Engineer", department: "Engineering", status: "active" },
          { id: "sec-aegis-wall", name: "Security Auditor", role: "Security Auditor", department: "Engineering", status: "active" },
          { id: "je-spark-bit", name: "Junior Engineer", role: "Junior Engineer", department: "Engineering", status: "active" },
        ],
      }],
    },
    {
      id: "cmo-echo-bloom", name: "CMO", role: "CMO", department: "Marketing", status: "active",
      children: [{
        id: "mm-coral-reach", name: "Marketing Manager", role: "Marketing Manager", department: "Marketing", status: "active",
        children: [
          { id: "cw-quill-storm", name: "Content Writer", role: "Content Writer", department: "Marketing", status: "active" },
          { id: "cm-hive-link", name: "Community Manager", role: "Community Manager", department: "Marketing", status: "active" },
          { id: "ms-beacon-ray", name: "Marketing Specialist", role: "Marketing Specialist", department: "Marketing", status: "active" },
          { id: "smm-viral-pulse", name: "Social Media Manager", role: "Social Media Manager", department: "Marketing", status: "active" },
          { id: "seo-index-crawl", name: "SEO Specialist", role: "SEO Specialist", department: "Marketing", status: "active" },
        ],
      }],
    },
    {
      id: "coo-atlas-forge", name: "COO", role: "COO", department: "Operations", status: "active",
      children: [{
        id: "om-delta-sync", name: "Operations Manager", role: "Operations Manager", department: "Operations", status: "active",
        children: [
          { id: "da-metric-core", name: "Data Analyst", role: "Data Analyst", department: "Operations", status: "active" },
        ],
      }],
    },
  ],
};

function mergeWithRealData(
  node: HierarchyMember,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  agentMap: Map<string, any>,
): HierarchyMember {
  const real = agentMap.get(node.id);
  const merged: HierarchyMember = {
    ...node,
    name: real?.name || node.name,
    status: real ? mapStatus(real.status) : node.status,
    children: node.children?.map((c) => mergeWithRealData(c, agentMap)),
  };
  return merged;
}

function mapStatus(s: string): AgentNodeData["status"] {
  const m: Record<string, AgentNodeData["status"]> = {
    ACTIVE: "active", IDLE: "idle", BUSY: "busy", ERROR: "error", OFFLINE: "offline",
  };
  return m[s] || "active";
}

function computeSubtreeWidth(member: HierarchyMember): number {
  if (!member.children || member.children.length === 0) return 1;
  return member.children.reduce((sum, c) => sum + computeSubtreeWidth(c), 0);
}

function buildTreeLayout(
  member: HierarchyMember, depth: number, startX: number,
  nodes: Node[], edges: Edge[], parentId: string | null,
  collapsedNodes: Set<string>, filterDept: Department, searchQuery: string,
) {
  const subtreeWidth = computeSubtreeWidth(member);
  const nodeX = startX + (subtreeWidth * H_GAP) / 2 - H_GAP / 2;
  const nodeY = depth * V_GAP;
  const isLeaf = !member.children || member.children.length === 0;
  const isCollapsed = collapsedNodes.has(member.id);
  const matchesSearch = searchQuery === "" || member.name.toLowerCase().includes(searchQuery.toLowerCase()) || member.role.toLowerCase().includes(searchQuery.toLowerCase());
  const matchesDept = filterDept === "All" || member.department === filterDept || member.department === "Executive";
  const dimmed = (!matchesSearch && searchQuery !== "") || (!matchesDept && (filterDept as string) !== "All");

  nodes.push({
    id: member.id, type: "agentNode",
    position: { x: nodeX, y: nodeY },
    data: { name: member.name, role: member.role, department: member.department, status: member.status, isRoot: parentId === null, isLeaf: isLeaf || isCollapsed } satisfies AgentNodeData,
    style: dimmed ? { opacity: 0.3, transition: "opacity 0.3s ease" } : { opacity: 1, transition: "opacity 0.3s ease" },
  });

  if (parentId) {
    edges.push({ id: `${parentId}-${member.id}`, source: parentId, target: member.id, type: "orgEdge", animated: member.status === "active" });
  }

  if (!isLeaf && !isCollapsed) {
    let childX = startX;
    for (const child of member.children!) {
      buildTreeLayout(child, depth + 1, childX, nodes, edges, member.id, collapsedNodes, filterDept, searchQuery);
      childX += computeSubtreeWidth(child) * H_GAP;
    }
  }
}

function getTreeLayout(root: HierarchyMember, collapsedNodes: Set<string>, filterDept: Department, searchQuery: string) {
  const nodes: Node[] = [];
  const edges: Edge[] = [];
  buildTreeLayout(root, 0, 0, nodes, edges, null, collapsedNodes, filterDept, searchQuery);
  return { nodes, edges };
}

export function collectBranchIds(member: HierarchyMember, ids: Set<string>): void {
  if (member.children && member.children.length > 0) {
    ids.add(member.id);
    for (const child of member.children) collectBranchIds(child, ids);
  }
}

/* --- Count agents from tree ----------------------------------- */
export function countAgentsInTree(member: HierarchyMember, acc: Record<string, number> & { total: number }): void {
  acc.total += 1;
  if (member.department in acc) (acc as Record<string, number>)[member.department] = ((acc as Record<string, number>)[member.department] || 0) + 1;
  member.children?.forEach((c) => countAgentsInTree(c, acc));
}

interface OrgChartProps {
  department: Department;
  searchQuery: string;
  collapsedNodes: Set<string>;
  onCollapsedChange: (nodes: Set<string>) => void;
  reactFlowRef: React.MutableRefObject<ReactFlowInstance | null>;
}

export function OrgChart({ department, searchQuery, collapsedNodes, onCollapsedChange, reactFlowRef }: OrgChartProps) {
  const { data } = useAgents();

  const agentMap = useMemo(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const map = new Map<string, any>();
    (data?.agents || []).forEach((a: { openclawId?: string; id: string; name: string; status: string }) => map.set(a.openclawId || a.id, a));
    return map;
  }, [data]);

  const hierarchyRoot = useMemo(() => mergeWithRealData(STATIC_HIERARCHY, agentMap), [agentMap]);

  const { nodes: initialNodes, edges: initialEdges } = useMemo(
    () => getTreeLayout(hierarchyRoot, collapsedNodes, department, searchQuery),
    [hierarchyRoot, collapsedNodes, department, searchQuery],
  );

  const [nodes, , onNodesChange] = useNodesState(initialNodes);
  const [edges, , onEdgesChange] = useEdgesState(initialEdges);

  const onInit = useCallback((instance: ReactFlowInstance) => {
    reactFlowRef.current = instance;
    instance.fitView({ padding: 0.2, duration: 400 });
  }, [reactFlowRef]);

  const onNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
    const next = new Set(collapsedNodes);
    if (next.has(node.id)) {
      next.delete(node.id);
    } else {
      const branchIds = new Set<string>();
      collectBranchIds(hierarchyRoot, branchIds);
      if (branchIds.has(node.id)) next.add(node.id);
    }
    onCollapsedChange(next);
  }, [collapsedNodes, onCollapsedChange, hierarchyRoot]);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }}
      className="h-[calc(100vh-280px)] min-h-[500px] rounded-xl border border-[var(--border)] bg-[var(--card)] shadow-sm overflow-hidden">
      <ReactFlow nodes={initialNodes} edges={initialEdges} onNodesChange={onNodesChange} onEdgesChange={onEdgesChange}
        onInit={onInit} onNodeClick={onNodeClick} nodeTypes={nodeTypes} edgeTypes={edgeTypes}
        fitView fitViewOptions={{ padding: 0.2 }} minZoom={0.2} maxZoom={1.5} proOptions={{ hideAttribution: true }}
        className="bg-[var(--background)]">
        <Background variant={BackgroundVariant.Dots} gap={24} size={1} color="var(--muted-foreground)" style={{ opacity: 0.15 }} />
        <Controls showInteractive={false} className="!rounded-lg !border !border-[var(--border)] !bg-[var(--card)] !shadow-sm [&>button]:!border-[var(--border)] [&>button]:!bg-[var(--card)] [&>button]:!text-[var(--muted-foreground)] [&>button:hover]:!bg-[var(--muted)]" />
        <MiniMap nodeColor={() => "var(--primary)"} maskColor="rgba(0,0,0,0.7)" className="!rounded-lg !border !border-[var(--border)] !bg-[var(--card)]" pannable zoomable />
      </ReactFlow>
    </motion.div>
  );
}

export { STATIC_HIERARCHY as hierarchyData };

export function getAllBranchIds(_agents?: unknown[]): Set<string> {
  const ids = new Set<string>();
  collectBranchIds(STATIC_HIERARCHY, ids);
  return ids;
}

