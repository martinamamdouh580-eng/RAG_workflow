// app/utils/workflow.ts
export class WorkflowManager {
  static async runWorkflow(nodes: any[]): Promise<string> {
    try {
      // 1. Get user question from Input Node
      const inputNode = nodes.find(n => n.type === 'inputNode');
      const question = inputNode?.data?.value || "Hello";
      
      // 2. Get PDF text from RAG Node
      const ragNode = nodes.find(n => n.type === 'ragNode');
      const pdfFile = ragNode?.data?.file;
      
      if (!pdfFile) {
        throw new Error('Please upload a PDF first!');
      }
      
      // 3. Upload and extract PDF text
      const formData = new FormData();
      formData.append('pdf', pdfFile);
      
      const uploadRes = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      
      const { text } = await uploadRes.json();
      
      // 4. Send to OpenAI with context
      const queryRes = await fetch('/api/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question,
          context: text.substring(0, 3000), // First 3000 chars
        }),
      });
      
      const { answer } = await queryRes.json();
      
      return answer;
      
    } catch (error) {
      console.error('Workflow error:', error);
      return `Error: ${error instanceof Error ? error.message : 'Unknown error'}`;
    }
  }
}