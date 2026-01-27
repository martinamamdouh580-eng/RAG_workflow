// app/components/Nodes.tsx
'use client';
import { Handle, Position, NodeProps } from 'reactflow';

// Define the data interface
export interface NodeData {
  value?: string;
  fileName?: string;
  file?: File;
  fileData?: string;
  answer?: string;
}

export function InputNode({ data }: NodeProps<NodeData>) {
  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    data.value = e.target.value;
  };

  return (
    <div className="bg-blue-100 p-4 rounded-lg border-2 border-blue-300 w-64">
      <Handle type="source" position={Position.Right} />
      <h3 className="font-bold mb-2">📥 Input Node</h3>
      <textarea 
        className="w-full p-2 border rounded" 
        placeholder="Enter your question..." 
        rows={4}
        onChange={handleChange}
        defaultValue={data.value || ''}
      />
    </div>
  );
}

export function RAGNode({ data, id }: NodeProps<NodeData>) {
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      console.log('PDF uploaded:', file.name);
      
      // Store file in node data
      data.file = file;
      data.fileName = file.name;
      
      // Read file as base64 for potential use
      const reader = new FileReader();
      reader.onload = (event) => {
        data.fileData = event.target?.result as string;
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="bg-green-100 p-4 rounded-lg border-2 border-green-300 w-64">
      <Handle type="target" position={Position.Left} />
      <Handle type="source" position={Position.Right} />
      <h3 className="font-bold mb-2">📚 RAG Node</h3>
      <input 
        type="file" 
        accept=".pdf" 
        onChange={handleFileUpload}
        className="w-full p-2 border rounded"
        id={`file-upload-${id}`}
      />
      {data.fileName && (
        <p className="text-sm mt-2 text-green-700 truncate">
          ✅ {data.fileName}
        </p>
      )}
    </div>
  );
}

export function OutputNode({ data }: NodeProps<NodeData>) {
  return (
    <div className="bg-yellow-100 p-4 rounded-lg border-2 border-yellow-300 w-64">
      <Handle type="target" position={Position.Left} />
      <h3 className="font-bold mb-2">🤖 Output Node</h3>
      <div className="min-h-32 p-3 bg-white rounded border whitespace-pre-wrap">
        {data?.answer || "AI response will appear here..."}
      </div>
    </div>
  );
}