// // app/page.tsx - FIXED IMPORTS
// 'use client';
// import { useState, useCallback } from 'react';
// import ReactFlow, { 
//   Controls, 
//   Background, 
//   addEdge, 
//   Connection, 
//   Edge,
//   Node,
//   useNodesState,
//   useEdgesState
// } from 'reactflow';
// import 'reactflow/dist/style.css';
// // IMPORT ALL NODES CORRECTLY
// import { InputNode, RAGNode, OutputNode } from './components';

// const nodeTypes = {
//   inputNode: InputNode,
//   ragNode: RAGNode,
//   outputNode: OutputNode,
// };

// const initialNodes: Node[] = [
//   { 
//     id: '1', 
//     type: 'inputNode', 
//     position: { x: 100, y: 100 }, 
//     data: { value: 'What is this document about?' } 
//   },
//   { 
//     id: '2', 
//     type: 'ragNode', 
//     position: { x: 350, y: 100 }, 
//     data: { fileName: '', file: null } 
//   },
//   { 
//     id: '3', 
//     type: 'outputNode', 
//     position: { x: 600, y: 100 }, 
//     data: { answer: 'Waiting for response...' } 
//   },
// ];

// const initialEdges: Edge[] = [
//   { id: 'e1-2', source: '1', target: '2' },
//   { id: 'e2-3', source: '2', target: '3' },
// ];

// export default function Home() {
//   const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
//   const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
//   const [isRunning, setIsRunning] = useState(false);

//   const onConnect = useCallback((params: Connection) => {
//     setEdges((eds) => addEdge(params, eds));
//   }, [setEdges]);

//   const updateNodeData = (nodeId: string, newData: any) => {
//     setNodes((nds) =>
//       nds.map((node) => {
//         if (node.id === nodeId) {
//           return {
//             ...node,
//             data: {
//               ...node.data,
//               ...newData,
//             },
//           };
//         }
//         return node;
//       })
//     );
//   };

//   const runFlow = async () => {
//     setIsRunning(true);
    
//     try {
//       // Update output node to show loading
//       updateNodeData('3', { answer: '⏳ Processing your question...' });
      
//       // 1. Get user question
//       const inputNode = nodes.find(n => n.id === '1');
//       const question = inputNode?.data?.value || 'Tell me about this document';
      
//       // 2. Get PDF file
//       const ragNode = nodes.find(n => n.id === '2');
//       const pdfFile = ragNode?.data?.file;
      
//       if (!pdfFile) {
//         updateNodeData('3', { answer: '❌ Please upload a PDF file first!' });
//         setIsRunning(false);
//         return;
//       }
      
//       // 3. Upload PDF to API
//       const formData = new FormData();
//       formData.append('pdf', pdfFile);
      
//       const uploadRes = await fetch('/api/upload', {
//         method: 'POST',
//         body: formData,
//       });
      
//       if (!uploadRes.ok) {
//         const error = await uploadRes.text();
//         throw new Error(`Upload failed: ${error}`);
//       }
      
//       const { text, error: uploadError } = await uploadRes.json();
      
//       if (uploadError) {
//         throw new Error(uploadError);
//       }
      
//       // 4. Query OpenAI
//       updateNodeData('3', { answer: '🤖 Asking AI...' });
      
//       const queryRes = await fetch('/api/query', {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({
//           question,
//           context: text.substring(0, 3000),
//         }),
//       });
      
//       const { answer, error: queryError } = await queryRes.json();
      
//       if (queryError) {
//         throw new Error(queryError);
//       }
      
//       // 5. Update output node with answer
//       updateNodeData('3', { answer: answer || 'No answer received' });
      
//     } catch (error: any) {
//       console.error('Workflow error:', error);
//       updateNodeData('3', { 
//         answer: `❌ Error: ${error.message || 'Unknown error occurred'}` 
//       });
//     } finally {
//       setIsRunning(false);
//     }
//   };

//   return (
//     <div className="h-screen w-full bg-gray-50">
//       <div className="absolute top-4 left-4 z-10 bg-white p-4 rounded-lg shadow">
//         <h1 className="text-2xl font-bold">🧠 RAG Workflow</h1>
//         <p className="text-gray-600">1. Enter question → 2. Upload PDF → 3. Click Run</p>
//       </div>
      
//       <ReactFlow 
//         nodes={nodes}
//         edges={edges}
//         nodeTypes={nodeTypes}
//         onConnect={onConnect}
//         onNodesChange={onNodesChange}
//         onEdgesChange={onEdgesChange}
//         fitView
//       >
//         <Background />
//         <Controls />
//       </ReactFlow>
      
//       <button 
//         onClick={runFlow}
//         disabled={isRunning}
//         className={`fixed bottom-6 right-6 px-8 py-3 rounded-lg shadow-lg font-bold z-10 text-white ${
//           isRunning ? 'bg-gray-400 cursor-not-allowed' : 'bg-green-600 hover:bg-green-700'
//         }`}
//       >
//         {isRunning ? '🔄 Processing...' : '▶ Run Workflow'}
//       </button>
      
//       {isRunning && (
//         <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-20">
//           <div className="bg-white p-6 rounded-lg">
//             <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
//             <p className="text-center">Running RAG workflow...</p>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }


// app/page.tsx
'use client';
import { useState, useCallback, DragEvent } from 'react';
import ReactFlow, { 
  Controls, 
  Background, 
  addEdge, 
  Connection, 
  Edge,
  Node,
  useNodesState,
  useEdgesState,
  ReactFlowProvider,
  NodeTypes
} from 'reactflow';
import 'reactflow/dist/style.css';
import { InputNode, RAGNode, OutputNode } from './components';

// Define node types for React Flow
const nodeTypes: NodeTypes = {
  inputNode: InputNode,
  ragNode: RAGNode,
  outputNode: OutputNode,
};

// Available nodes for the sidebar
const nodeTemplates = [
  {
    id: 'input',
    type: 'inputNode' as const,
    label: '📝 Input Node',
    description: 'Enter your question',
    defaultData: { value: 'What is this document about?' },
    color: 'bg-blue-100 border-blue-400'
  },
  {
    id: 'rag',
    type: 'ragNode' as const,
    label: '📄 RAG Node',
    description: 'Upload PDF document',
    defaultData: { fileName: '', file: null },
    color: 'bg-purple-100 border-purple-400'
  },
  {
    id: 'output',
    type: 'outputNode' as const,
    label: '🤖 Output Node',
    description: 'View AI response',
    defaultData: { answer: 'Waiting for response...' },
    color: 'bg-green-100 border-green-400'
  },
];

export default function Home() {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [isRunning, setIsRunning] = useState(false);
  const [reactFlowInstance, setReactFlowInstance] = useState<any>(null);

  const onConnect = useCallback((params: Connection) => {
    setEdges((eds) => addEdge(params, eds));
  }, [setEdges]);

  const onDragStart = (event: DragEvent<HTMLDivElement>, nodeType: string) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.effectAllowed = 'move';
  };

  const onDragOver = useCallback((event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: DragEvent<HTMLDivElement>) => {
      event.preventDefault();

      const type = event.dataTransfer.getData('application/reactflow');
      const nodeTemplate = nodeTemplates.find(t => t.type === type);
      
      if (!nodeTemplate || !reactFlowInstance) return;

      const position = reactFlowInstance.screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      const newNode: Node = {
        id: `${type}-${Date.now()}`,
        type,
        position,
        data: { ...nodeTemplate.defaultData },
      };

      setNodes((nds) => nds.concat(newNode));
    },
    [reactFlowInstance]
  );

  const updateNodeData = (nodeId: string, newData: any) => {
    setNodes((nds) =>
      nds.map((node) => {
        if (node.id === nodeId) {
          return {
            ...node,
            data: {
              ...node.data,
              ...newData,
            },
          };
        }
        return node;
      })
    );
  };

  const runFlow = async () => {
    setIsRunning(true);
    
    try {
      // Find the nodes in the flow
      const inputNodes = nodes.filter(n => n.type === 'inputNode');
      const ragNodes = nodes.filter(n => n.type === 'ragNode');
      const outputNodes = nodes.filter(n => n.type === 'outputNode');
      
      if (inputNodes.length === 0 || ragNodes.length === 0 || outputNodes.length === 0) {
        alert('❌ Please add all three node types to the canvas: Input, RAG, and Output nodes.');
        setIsRunning(false);
        return;
      }
      
      // Check if nodes are connected properly
      const lastNodeId = outputNodes[0]?.id;
      if (!lastNodeId) {
        alert('❌ No output node found!');
        setIsRunning(false);
        return;
      }
      
      // Update output node to show loading
      updateNodeData(lastNodeId, { answer: '⏳ Processing your question...' });
      
      // Get user question from first input node
      const inputNode = inputNodes[0];
      const question = inputNode?.data?.value || 'Tell me about this document';
      
      // Get PDF file from first RAG node
      const ragNode = ragNodes[0];
      const pdfFile = ragNode?.data?.file;
      
      if (!pdfFile) {
        updateNodeData(lastNodeId, { answer: '❌ Please upload a PDF file in the RAG node!' });
        setIsRunning(false);
        return;
      }
      
      // 1. Upload PDF to API
      updateNodeData(lastNodeId, { answer: '📤 Uploading PDF...' });
      
      const formData = new FormData();
      formData.append('pdf', pdfFile);
      
      const uploadRes = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      
      if (!uploadRes.ok) {
        const error = await uploadRes.text();
        throw new Error(`Upload failed: ${error}`);
      }
      
      const { text, error: uploadError } = await uploadRes.json();
      
      if (uploadError) {
        throw new Error(uploadError);
      }
      
      // 2. Query Groq API
      updateNodeData(lastNodeId, { answer: '🤖 Asking AI...' });
      
      const queryRes = await fetch('/api/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question,
          context: text.substring(0, 3000),
        }),
      });
      
      const { answer, error: queryError } = await queryRes.json();
      
      if (queryError) {
        throw new Error(queryError);
      }
      
      // 3. Update output node with answer
      updateNodeData(lastNodeId, { answer: answer || 'No answer received' });
      
    } catch (error: any) {
      console.error('Workflow error:', error);
      const outputNodes = nodes.filter(n => n.type === 'outputNode');
      const lastNodeId = outputNodes[0]?.id;
      if (lastNodeId) {
        updateNodeData(lastNodeId, { 
          answer: `❌ Error: ${error.message || 'Unknown error occurred'}` 
        });
      }
    } finally {
      setIsRunning(false);
    }
  };

  const clearCanvas = () => {
    setNodes([]);
    setEdges([]);
  };

  const addPreconfiguredFlow = () => {
    const newNodes: Node[] = [
      { 
        id: 'input-1', 
        type: 'inputNode', 
        position: { x: 100, y: 100 }, 
        data: { value: 'What is this document about?' } 
      },
      { 
        id: 'rag-1', 
        type: 'ragNode', 
        position: { x: 400, y: 100 }, 
        data: { fileName: '', file: null } 
      },
      { 
        id: 'output-1', 
        type: 'outputNode', 
        position: { x: 700, y: 100 }, 
        data: { answer: 'Waiting for response...' } 
      },
    ];
    
    const newEdges: Edge[] = [
      { id: 'e1-2', source: 'input-1', target: 'rag-1' },
      { id: 'e2-3', source: 'rag-1', target: 'output-1' },
    ];
    
    setNodes(newNodes);
    setEdges(newEdges);
  };

  return (
    <div className="h-screen w-full bg-gray-50 flex">
      {/* Left Sidebar with Draggable Nodes */}
      <div className="w-64 bg-white border-r border-gray-200 p-4 overflow-y-auto">
        <div className="mb-6">
          <h1 className="text-xl font-bold text-gray-800 mb-2">🧠 RAG Workflow</h1>
          <p className="text-sm text-gray-600 mb-4">Drag nodes to the canvas and connect them</p>
          
          <div className="space-y-4">
            {nodeTemplates.map((node) => (
              <div
                key={node.id}
                className={`p-4 rounded-lg border-2 ${node.color} cursor-move transition-all hover:shadow-md`}
                draggable
                onDragStart={(e) => onDragStart(e, node.type)}
              >
                <div className="font-semibold text-gray-800">{node.label}</div>
                <div className="text-sm text-gray-600 mt-1">{node.description}</div>
              </div>
            ))}
          </div>
        </div>
        
        <div className="mt-8">
          <h2 className="font-bold text-gray-700 mb-3">Quick Actions</h2>
          <button
            onClick={addPreconfiguredFlow}
            className="w-full mb-3 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            🚀 Add Complete Flow
          </button>
          <button
            onClick={clearCanvas}
            className="w-full px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors"
          >
            🗑️ Clear Canvas
          </button>
        </div>
        
        <div className="mt-8 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
          <h3 className="font-bold text-yellow-800 text-sm mb-1">How to use:</h3>
          <ol className="text-xs text-yellow-700 list-decimal pl-4 space-y-1">
            <li>Drag nodes to canvas</li>
            <li>Connect nodes (drag from handle)</li>
            <li>Enter question in Input node</li>
            <li>Upload PDF in RAG node</li>
            <li>Click Run Workflow</li>
          </ol>
        </div>
      </div>
      
      {/* Main Canvas Area */}
      <div className="flex-1 relative">
        <div className="absolute top-4 left-4 z-10 bg-white p-4 rounded-lg shadow">
          <h2 className="text-lg font-bold text-gray-800">Workflow Canvas</h2>
          <p className="text-sm text-gray-600">Connect nodes: Input → RAG → Output</p>
        </div>
        
        <ReactFlow 
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          onConnect={onConnect}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onDrop={onDrop}
          onDragOver={onDragOver}
          onInit={setReactFlowInstance}
          fitView
        >
          <Background />
          <Controls />
        </ReactFlow>
        
        {/* Run Button */}
        <button 
          onClick={runFlow}
          disabled={isRunning || nodes.length === 0}
          className={`fixed bottom-6 right-6 px-8 py-3 rounded-lg shadow-lg font-bold z-10 text-white ${
            isRunning ? 'bg-gray-400 cursor-not-allowed' : 
            nodes.length === 0 ? 'bg-gray-400 cursor-not-allowed' : 
            'bg-green-600 hover:bg-green-700'
          }`}
        >
          {isRunning ? '🔄 Processing...' : '▶ Run Workflow'}
        </button>
        
        {/* Node Count */}
        <div className="fixed bottom-6 left-72 bg-white p-3 rounded-lg shadow border">
          <div className="text-sm text-gray-600">
            Nodes: <span className="font-bold">{nodes.length}</span> | 
            Connections: <span className="font-bold">{edges.length}</span>
          </div>
        </div>
      </div>
      
      {/* Loading Overlay */}
      {isRunning && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-20">
          <div className="bg-white p-6 rounded-lg">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
            <p className="text-center font-medium">Running RAG workflow...</p>
            <p className="text-center text-sm text-gray-600 mt-2">Processing PDF and querying AI</p>
          </div>
        </div>
      )}
    </div>
  );
}