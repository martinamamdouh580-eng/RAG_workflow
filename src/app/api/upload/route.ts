// app/api/upload/route.ts
import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    // Use pdf-parse for Node.js PDF parsing
    const pdfParseLib = require('pdf-parse');
    const pdfParse = pdfParseLib.default || pdfParseLib;
    
    const formData = await req.formData();
    const file = formData.get('pdf') as File;
    
    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    console.log('📄 Processing PDF:', file.name);

    // Convert to buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    
    console.log('Buffer size:', buffer.length, 'bytes');
    
    // Parse PDF with error handling
    let data;
    try {
      data = await pdfParse(buffer);
    } catch (parseError: any) {
      console.error('Parse error details:', parseError);
      throw new Error(`PDF parsing failed: ${parseError.message}`);
    }
    
    const fullText = data.text || '';
    const numPages = data.numpages || data.numPages || 0;
    
    console.log('✅ PDF parsed successfully');
    console.log('📊 Pages:', numPages, 'Text length:', fullText.length);
    
    if (!fullText || fullText.length === 0) {
      return NextResponse.json({ 
        success: false,
        error: 'No text could be extracted from PDF'
      }, { status: 400 });
    }
    
    // Simple chunking - split text into manageable chunks
    const chunks = [];
    const chunkSize = 1500;
    for (let i = 0; i < fullText.length; i += chunkSize) {
      chunks.push(fullText.substring(i, i + chunkSize));
    }
    
    console.log('📦 Created', chunks.length, 'chunks');
    
    return NextResponse.json({ 
      success: true,
      text: fullText.substring(0, 5000),
      chunks: chunks,
      pages: numPages,
      totalChunks: chunks.length,
      textLength: fullText.length
    });
  } catch (error: any) {
    console.error('❌ PDF parsing error:', error);
    return NextResponse.json({ 
      success: false,
      error: error.message || 'Failed to parse PDF' 
    }, { status: 500 });
  }
}
