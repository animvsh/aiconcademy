'use client'

import { useCallback, useMemo } from 'react'
import {
  ReactFlow,
  Node,
  Edge,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  MarkerType,
  ConnectionMode,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'

import { SkillNode } from './SkillNode'

export interface SkillNodeData {
  id: string
  title: string
  description?: string
  nodeType: string
  difficulty: number
  completed: boolean
  mastery: number
  positionX: number
  positionY: number
  prerequisites: string[]
}

interface SkillGraphProps {
  nodes: SkillNodeData[]
  onNodeClick?: (nodeId: string) => void
  className?: string
}

const nodeTypes = {
  skillNode: SkillNode,
}

export function SkillGraph({ nodes, onNodeClick, className }: SkillGraphProps) {
  const flowNodes = useMemo<Node[]>(() => {
    return nodes.map((node) => ({
      id: node.id,
      type: 'skillNode',
      position: { x: node.positionX, y: node.positionY },
      data: {
        title: node.title,
        description: node.description,
        nodeType: node.nodeType,
        difficulty: node.difficulty,
        completed: node.completed,
        mastery: node.mastery,
        onClick: () => onNodeClick?.(node.id),
      },
    }))
  }, [nodes, onNodeClick])

  const flowEdges = useMemo<Edge[]>(() => {
    const edges: Edge[] = []

    nodes.forEach((node) => {
      node.prerequisites.forEach((prereqId) => {
        edges.push({
          id: `${prereqId}-${node.id}`,
          source: prereqId,
          target: node.id,
          type: 'smoothstep',
          animated: !node.completed,
          style: {
            stroke: node.completed ? '#22c55e' : '#7c3aed',
            strokeWidth: 2,
          },
          markerEnd: {
            type: MarkerType.ArrowClosed,
            color: node.completed ? '#22c55e' : '#7c3aed',
          },
        })
      })
    })

    return edges
  }, [nodes])

  const [reactFlowNodes, setNodes, onNodesChange] = useNodesState(flowNodes)
  const [reactFlowEdges, setEdges, onEdgesChange] = useEdgesState(flowEdges)

  const onNodeClickHandler = useCallback(
    (_: React.MouseEvent, node: Node) => {
      onNodeClick?.(node.id)
    },
    [onNodeClick]
  )

  return (
    <div className={className}>
      <ReactFlow
        nodes={reactFlowNodes}
        edges={reactFlowEdges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={onNodeClickHandler}
        nodeTypes={nodeTypes}
        connectionMode={ConnectionMode.Loose}
        fitView
        fitViewOptions={{
          padding: 0.2,
          maxZoom: 1.5,
        }}
        minZoom={0.3}
        maxZoom={2}
        defaultViewport={{ x: 0, y: 0, zoom: 0.8 }}
        proOptions={{ hideAttribution: true }}
      >
        <Background color="#7c3aed" gap={20} size={1} />
        <Controls className="bg-background border rounded-lg shadow-lg" />
        <MiniMap
          className="bg-background/80 border rounded-lg"
          nodeColor={(node) => {
            const data = node.data as { completed?: boolean; mastery?: number } | undefined
            if (data?.completed) return '#22c55e'
            if (data?.mastery && data.mastery > 0) return '#f59e0b'
            return '#7c3aed'
          }}
          maskColor="rgba(0, 0, 0, 0.1)"
        />
      </ReactFlow>
    </div>
  )
}
