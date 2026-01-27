// // // // app/api/query/route.ts
// // // import { NextRequest, NextResponse } from 'next/server';
// // // import OpenAI from 'openai';

// // // const openai = new OpenAI({
// // //   apiKey: process.env.GROQ_API_KEY || '',
// // // });

// // // export async function POST(req: NextRequest) {
// // //   try {
// // //     const { question, context } = await req.json();
    
// // //     if (!question) {
// // //       return NextResponse.json({ error: 'Question is required' }, { status: 400 });
// // //     }
    
// // //     const completion = await openai.chat.completions.create({
// // //       model: "gpt-3.5-turbo",
// // //       messages: [
// // //         {
// // //           role: "system",
// // //           content: `You are a helpful assistant. Use the following context from a PDF document to answer the user's question. If the answer is not in the context, say so.

// // // Context from PDF:
// // // ${context}

// // // Answer based on the context above:`
// // //         },
// // //         { role: "user", content: question }
// // //       ],
// // //       max_tokens: 500,
// // //     });

// // //     return NextResponse.json({ 
// // //       answer: completion.choices[0].message.content 
// // //     });
    
// // //   } catch (error: any) {
// // //     console.error('OpenAI API error:', error);
// // //     return NextResponse.json({ 
// // //       error: error.message || 'Failed to get response from AI' 
// // //     }, { status: 500 });
// // //   }
// // // }

// // // app/api/query/route.ts - GROQ VERSION
// // import { NextRequest, NextResponse } from 'next/server';
// // import Groq from 'groq-sdk';
// // import OpenAI from "openai";
// // const client = new OpenAI();
// // // Initialize Groq client
// // const groq = new Groq({
// //   apiKey: process.env.GROQ_API_KEY || '',
// // });

// // export async function POST(req: NextRequest) {
// //   console.log('🤖 Groq API called');
  
// //   try {
// //     const { question, context } = await req.json();
    
// //     if (!question) {
// //       return NextResponse.json({ error: 'Question is required' }, { status: 400 });
// //     }
    
// //     console.log('Question:', question.substring(0, 50));
// //     console.log('Context length:', context?.length || 0);
    
// //     // Create RAG prompt for Groq
// //     const systemPrompt = `You are a helpful assistant. Answer the user's question based ONLY on the provided document context.
    
// // CONTEXT FROM DOCUMENT:
// // ${context || 'No specific context provided.'}

// // INSTRUCTIONS:
// // 1. Answer ONLY based on the context above
// // 2. If the answer isn't in the context, say: "I couldn't find that information in the document"
// // 3. Keep responses concise and accurate
// // 4. Use markdown for formatting when helpful
// // 5. Be specific and reference the context`;

// //     const completion = await groq.chat.completions.create({
// //       messages: [
// //         { role: "system", content: systemPrompt },
// //         { role: "user", content: question }
// //       ],
// //       model: "mixtral-8x7b-32768",  // FREE Groq model
// //       temperature: 0.3,
// //       max_tokens: 1024,
// //       stream: false,
// //     });
    
// //     const answer = completion.choices[0]?.message?.content || 'No response generated.';
    
// //     console.log('✅ Groq response received');
// //     console.log('Model:', completion.model);
// //     console.log('Tokens:', completion.usage?.total_tokens);
    
// //     return NextResponse.json({ 
// //       answer,
// //       tokens: completion.usage?.total_tokens,
// //       model: completion.model,
// //       provider: 'Groq'
// //     });
    
// //   } catch (error: any) {
// //     console.error('❌ Groq API error:', error);
    
// //     // User-friendly error messages
// //     let errorMessage = 'Failed to get AI response';
    
// //     if (error.message?.includes('API key')) {
// //       errorMessage = 'Invalid Groq API key. Get a FREE key at console.groq.com';
// //     } else if (error.message?.includes('rate limit')) {
// //       errorMessage = 'Rate limit exceeded. Please wait a moment.';
// //     } else {
// //       errorMessage = error.message || 'Unknown error';
// //     }
    
// //     return NextResponse.json({ 
// //       error: errorMessage,
// //       fallback: true
// //     }, { status: 500 });
// //   }
// // }

// import { NextRequest, NextResponse } from 'next/server';
// import OpenAI from 'openai';

// export const runtime = 'nodejs';

// const openai = new OpenAI({
//   apiKey: process.env.OPENAI_API_KEY,
// });

// export async function POST(req: NextRequest) {
//   try {
//     const { question, context } = await req.json();

//     if (!question) {
//       return NextResponse.json(
//         { error: 'Question required' },
//         { status: 400 }
//       );
//     }

//     console.log('📨 Query received');
//     console.log('Context length:', context?.length || 0);

//     const completion = await openai.chat.completions.create({
//       model: 'gpt-3.5-turbo',
//       messages: [
//         {
//           role: 'system',
//           content:
//             'You are a document analysis assistant. Answer ONLY using the provided context. If the answer is not in the context, say so.',
//         },
//         {
//           role: 'user',
//           content: `Context:\n${context}\n\nQuestion:\n${question}`,
//         },
//       ],
//       max_tokens: 1024,
//       temperature: 0.3,
//     });

//     console.log('✅ OpenAI response received');

//     return NextResponse.json({
//       success: true,
//       answer: completion.choices[0].message.content,
//       response: completion.choices[0].message.content,
//       provider: 'OpenAI',
//       model: 'gpt-3.5-turbo',
//       tokens: completion.usage?.total_tokens,
//     });
//   } catch (err: any) {
//     console.error('❌ OpenAI API error:', err);
//     return NextResponse.json(
//       {
//         success: false,
//         error: err.message || 'Failed to get AI response',
//       },
//       { status: 500 }
//     );
//   }
// }


import { NextRequest, NextResponse } from 'next/server';
import Groq from 'groq-sdk';

export const runtime = 'nodejs';

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY || "key value",
});

// Current available Groq models (as of late 2024/early 2025)
const AVAILABLE_MODELS = {
  // Mixtral models
  MIXTRAL_8X7B: 'mixtral-8x7b-32768', // Still works for many accounts
  // Llama 3 models
  LLAMA3_8B: 'llama-3.3-70b-versatile', // Updated model name
  LLAMA3_70B: 'llama-3.1-70b-versatile',
  LLAMA3_8B_INSTRUCT: 'llama-3.1-8b-instant',
  // Gemma models
  GEMMA_7B: 'gemma2-9b-it',
  // DeepSeek models
  DEEPSEEK: 'deepseek-r1-distill-llama-70b', // or 'deepseek-r1-distill-qwen-32b'
};

export async function POST(req: NextRequest) {
  try {
    const { question, context } = await req.json();

    if (!question) {
      return NextResponse.json(
        { error: 'Question required' },
        { status: 400 }
      );
    }

    console.log('📨 Query received for Groq');
    console.log('Context length:', context?.length || 0);

    // Try different models in sequence if one fails
    const modelsToTry = [
      'llama-3.3-70b-versatile',      // Primary - versatile and powerful
      'mixtral-8x7b-32768',           // Secondary - if still available
      'llama-3.1-8b-instant',         // Fast fallback
      'gemma2-9b-it',                 // Alternative
    ];

    let lastError = null;
    
    for (const model of modelsToTry) {
      try {
        console.log(`🔄 Trying model: ${model}`);
        
        const completion = await groq.chat.completions.create({
          model: model,
          messages: [
            {
              role: 'system',
              content:
                'You are a document analysis assistant. Answer ONLY using the provided context. If the answer is not in the context, say: "The answer is not in the provided context." Do not make up information.',
            },
            {
              role: 'user',
              content: `Context:\n${context}\n\nQuestion:\n${question}\n\nAnswer based ONLY on the context above:`,
            },
          ],
          max_tokens: 1024,
          temperature: 0.3,
          stream: false,
        });

        console.log(`✅ Groq response received from model: ${model}`);

        const answer = completion.choices[0]?.message?.content || 'No response received';

        return NextResponse.json({
          success: true,
          answer: answer,
          response: answer,
          provider: 'Groq',
          model: model,
          tokens: completion.usage?.total_tokens,
        });
        
      } catch (modelError: any) {
        lastError = modelError;
        console.log(`❌ Model ${model} failed:`, modelError.message);
        
        // If it's not a model-specific error, break
        if (!modelError.message?.includes('model') && !modelError.message?.includes('decommissioned')) {
          throw modelError;
        }
        
        // Continue to next model
        continue;
      }
    }

    // If all models failed
    throw new Error(`All models failed. Last error: ${lastError?.message}`);

  } catch (err: any) {
    console.error('❌ Groq API error:', err);
    
    // Handle specific errors
    if (err.status === 429) {
      return NextResponse.json(
        {
          success: false,
          error: 'Rate limit exceeded. Please try again in a moment.',
          details: 'Too many requests to Groq API',
        },
        { status: 429 }
      );
    }
    
    if (err.message?.includes('decommissioned') || err.status === 400) {
      return NextResponse.json(
        {
          success: false,
          error: 'Model unavailable. Please check available models at console.groq.com',
          details: err.message,
          suggestion: 'Try using llama-3.3-70b-versatile or llama-3.1-8b-instant',
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        error: err.message || 'Failed to get AI response from Groq',
      },
      { status: err.status || 500 }
    );
  }
}