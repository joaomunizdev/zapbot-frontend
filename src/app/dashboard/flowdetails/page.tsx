"use client";

import { useCallback } from "react";
import ReactFlow, {
  Background,
  Controls,
  ReactFlowProvider,
  addEdge,
  useNodesState,
  useEdgesState,
  useReactFlow,
  Connection,
  Edge,
  Node,
} from "reactflow";
import "reactflow/dist/style.css";
import { Button } from "@/components/ui/button";
import { Minus, Plus } from "lucide-react";

const initialNodes: Node[] = [
  {
    id: "1",
    position: { x: 250, y: 5 },
    data: { label: "Node 1" },
  },
  {
    id: "2",
    position: { x: 100, y: 100 },
    data: { label: "Node 2" },
  },
];

const initialEdges: Edge[] = [
  { id: "e1-2", source: "1", target: "2" },
];

function ZoomControls() {
  const { zoomIn, zoomOut } = useReactFlow();

  return (
    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-10">
      <Button size="icon" className="rounded-full" onClick={() => zoomOut()}>
        <Minus className="h-5 w-5" />
      </Button>
      <Button size="icon" className="rounded-full" onClick={() => zoomIn()}>
        <Plus className="h-5 w-5" />
      </Button>
    </div>
  );
}

function FlowContent() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  const onConnect = useCallback(
    (params: Connection | Edge) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  return (
    <div className="relative h-[calc(100vh-8rem)] w-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
      >
        <Background />
        <Controls />
      </ReactFlow>
      <ZoomControls />
    </div>
  );
}

export default function FlowDetailsPage() {
  return (
    <ReactFlowProvider>
      <FlowContent />
    </ReactFlowProvider>
  );
}

