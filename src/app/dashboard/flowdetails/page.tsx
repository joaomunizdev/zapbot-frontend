"use client";

import { useCallback, useMemo } from "react";
import ReactFlow, {
  Background,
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
import { Minus, Plus, MessageCircleMore, Image as ImageIcon, RotateCcw, Download, CirclePlus, Maximize } from "lucide-react";
import { FeatureCard } from "@/features/shared/components/feature-card";
import { useTheme } from "next-themes";
import { useEffect } from "react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

type CustomNodeData = {
  title: string;
  subTitle: string;
  icon: "MessageCircleMore" | "Image";
  lightBackground: string;
  darkBackground: string;
};

const initialNodes: Node<CustomNodeData>[] = [
  {
    id: "1",
    type: "custom",
    position: { x: 250, y: 5 },
    data: { title: "Mensagem", subTitle: "Enviar texto", icon: "MessageCircleMore", lightBackground: "#E7F2E7", darkBackground: "#334233" },
  },
  {
    id: "2",
    type: "custom",
    position: { x: 250, y: 300 },
    data: { title: "Imagem", subTitle: "Enviar imagem", icon: "Image", lightBackground: "#E7F2E7", darkBackground: "#334233" },
  },
];

const initialEdges: Edge[] = [
  { id: "e1-2", source: "1", target: "2", style: { strokeWidth: 2 } },
];

function CustomNode({ data, id }: NodeProps<CustomNodeData>) {
  const { getEdges } = useReactFlow();
  const { theme } = useTheme();
  const edges = getEdges();
  
  const hasTargetConnection = edges.some(edge => edge.target === id);
  const hasSourceConnection = edges.some(edge => edge.source === id);
  
  const backgroundColor = theme === "dark" ? data.darkBackground : data.lightBackground;
  const handleBorderColor = theme === "dark" ? "#FFFFFF" : "#000000";
  const handleBackgroundColor = theme === "dark" ? "#000000" : "#FFFFFF";

  return (
    <div className="relative flex items-center justify-center bg-background border border-border" style={{ width: "179px", height: "179px", borderRadius: "35px", backgroundColor }}>
      <Handle 
        type="target" 
        position={Position.Top} 
        style={{ 
          width: "8px", 
          height: "8px", 
          borderRadius: "50%",
          border: hasTargetConnection ? `2px solid ${handleBorderColor}` : "none", 
          backgroundColor: handleBackgroundColor
        }} 
      />
      {!hasTargetConnection && (
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center pointer-events-none bg-white rounded-full" style={{ width: "30px", height: "30px" }}>
          <Plus className="text-black" style={{ width: "14px", height: "14px" }} />
        </div>
      )}
      <div className="flex flex-col items-center justify-center">
        {data.icon === "MessageCircleMore" && <MessageCircleMore className="h-[50px] w-[50px] text-primary" />}
        {data.icon === "Image" && <ImageIcon className="h-[50px] w-[50px] text-primary" aria-hidden />}
        <div className="text-lg">{data.title}</div>
        <div className="text-sm text-muted-foreground">{data.subTitle}</div>
      </div>
      <Handle 
        type="source" 
        position={Position.Bottom} 
        style={{ 
          width: "8px", 
          height: "8px", 
          borderRadius: "50%",
          border: hasSourceConnection ? `2px solid ${handleBorderColor}` : "none", 
          backgroundColor: handleBackgroundColor
        }} 
      />
      {!hasSourceConnection && (
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 flex items-center justify-center pointer-events-none bg-white rounded-full" style={{ width: "30px", height: "30px" }}>
          <Plus className="text-black" style={{ width: "14px", height: "14px" }} />
        </div>
      )}
    </div>
  );
}

const nodeTypes = {
  custom: CustomNode,
};

function ZoomControls() {
  const { zoomIn, zoomOut, fitView } = useReactFlow();

  const handleFitView = () => {
    fitView({ padding: 1, duration: 400 });
  };

  return (
    <TooltipProvider>
      <div className="absolute bottom-4 left-4 z-10">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button size="icon" className="rounded-full w-16 h-16" variant="secondary" onClick={handleFitView}>
              <Maximize className="h-6 w-6" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>Centralizar</p>
          </TooltipContent>
        </Tooltip>
      </div>
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 bg-muted rounded-full p-2 z-10">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button size="icon" className="rounded-full w-16 h-16" variant="secondary">
              <RotateCcw className="h-6 w-6" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>Atualizar</p>
          </TooltipContent>
        </Tooltip>
        <Button size="icon" className="rounded-full w-16 h-16">
          <CirclePlus className="h-6 w-6" />
        </Button>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button size="icon" className="rounded-full w-16 h-16" variant="secondary">
              <Download className="h-6 w-6" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>Baixar</p>
          </TooltipContent>
        </Tooltip>
      </div>
      <div className="absolute bottom-4 right-4 flex gap-2 z-10">
        <Button size="icon" className="rounded-full w-16 h-16" variant="secondary" onClick={() => zoomOut()}>
          <Minus className="h-6 w-6" />
        </Button>
        <Button size="icon" className="rounded-full w-16 h-16" variant="secondary" onClick={() => zoomIn()}>
          <Plus className="h-6 w-6" />
        </Button>
      </div>
    </TooltipProvider>
  );
}

function FlowContent() {
  const [nodes, , onNodesChange] = useNodesState<CustomNodeData>(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const { theme } = useTheme();

  const edgeColor = theme === "dark" ? "#FFFFFF" : "#000000";
  const nodesForFlow = useMemo(() => nodes, [nodes]);
  const edgesForFlow = useMemo(() => edges, [edges]);
  const customNodeTypes = useMemo(() => nodeTypes, []);

  useEffect(() => {
    setEdges((eds) =>
      eds.map((edge) => ({
        ...edge,
        style: { ...edge.style, strokeWidth: 2, stroke: edgeColor },
      }))
    );
  }, [theme, edgeColor, setEdges]);

  const onConnect = useCallback(
    (params: Connection | Edge) => setEdges((eds) => addEdge({ ...params, style: { strokeWidth: 2, stroke: edgeColor } }, eds)),
    [setEdges, edgeColor]
  );

  return (
    <FeatureCard title="Fluxo de mensagens" description="Monte sequências com mensagens personalizadas.">
    <div className="relative h-full w-full">
      <ReactFlow
        nodes={nodesForFlow}
        edges={edgesForFlow}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodesDraggable={false}
        nodeTypes={customNodeTypes}
        defaultEdgeOptions={{ style: { strokeWidth: 2, stroke: edgeColor } }}
        proOptions={{ hideAttribution: true }}
      >
        <Background />
      </ReactFlow>
      <ZoomControls />
    </div>
    </FeatureCard>
  );
}

export default function FlowDetailsPage() {
  return (
    <ReactFlowProvider>
      <FlowContent />
    </ReactFlowProvider>
  );
}
