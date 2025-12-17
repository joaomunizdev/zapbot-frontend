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
  Handle,
  Position,
  Connection,
  Edge,
  Node,
  NodeProps,
} from "reactflow";
import "reactflow/dist/style.css";
import { Button } from "@/components/ui/button";
import { Minus, Plus, MessageCircleMore, Image } from "lucide-react";

const initialNodes: Node[] = [
  {
    id: "1",
    type: "custom",
    position: { x: 250, y: 5 },
    data: { title: "Mensagem", subTitle: "Enviar texto", icon: "MessageCircleMore" },
  },
  {
    id: "2",
    type: "custom",
    position: { x: 250, y: 300 },
    data: { title: "Imagem", subTitle: "Enviar imagem", icon: "Image" },
  },
];

const initialEdges: Edge[] = [
  { id: "e1-2", source: "1", target: "2" },
];

function CustomNode({ data }: NodeProps) {
  return (
    <div className="flex items-center justify-center bg-background border border-border" style={{ width: "179px", height: "179px", borderRadius: "35px", backgroundColor: "#E7F2E7" }}>
      <Handle type="target" position={Position.Top} />
      <div className="flex flex-col items-center justify-center">
        {data.icon === "MessageCircleMore" && <MessageCircleMore className="h-[50px] w-[50px] text-primary" />}
        {data.icon === "Image" && <Image className="h-[50px] w-[50px] text-primary" />}
        <div className="text-lg">{data.title}</div>
        <div className="text-sm text-muted-foreground">{data.subTitle}</div>
      </div>
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}

const nodeTypes = {
  custom: CustomNode,
};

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
        nodesDraggable={false}
        nodeTypes={nodeTypes}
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

