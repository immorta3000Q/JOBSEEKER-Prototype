import { NextRequest, NextResponse } from 'next/server';

const RAPIDAPI_KEY = process.env.X_RAPIDAPI_KEY;
const RAPIDAPI_HOST = 'judge0-extra-ce.p.rapidapi.com';

const LANGUAGE_MAPPING: Record<string, number> = {
  javascript: 93, // Node.js 18.15.0
  python: 92,     // Python 3.11.2
  java: 91,       // JDK 17.0.6
  cpp: 76,        // C++ (GCC 9.2.0)
};

export async function POST(req: NextRequest) {
  try {
    const { source_code, language_id } = await req.json();

    if (!source_code) {
      return NextResponse.json({ error: 'Source code is required' }, { status: 400 });
    }

    // ── Demo Mode / Fallback ────────────────────────────────────────────────
    if (!RAPIDAPI_KEY || RAPIDAPI_KEY === 'your-rapidapi-key') {
      console.log('Judge0 Demo Mode: Simulating execution results');
      
      // Simulate stdout for common patterns
      let stdout = 'Demo Output: Execution successful.\n';
      if (source_code.includes('console.log') || source_code.includes('print')) {
        const matches = source_code.match(/(?:console\.log|print)\(['"](.+)['"]\)/);
        if (matches) stdout = matches[1] + '\n';
      }

      return NextResponse.json({
        stdout: Buffer.from(stdout).toString('base64'),
        stderr: null,
        compile_output: null,
        status: { id: 3, description: 'Accepted' },
        time: '0.001',
        memory: '512',
        demo: true
      });
    }

    // ── Real Mode (Judge0 via RapidAPI) ───────────────────────────────────
    const options = {
      method: 'POST',
      url: `https://${RAPIDAPI_HOST}/submissions`,
      params: { base64_encoded: 'true', wait: 'true', fields: '*' },
      headers: {
        'content-type': 'application/json',
        'X-RapidAPI-Key': RAPIDAPI_KEY,
        'X-RapidAPI-Host': RAPIDAPI_HOST
      },
      body: JSON.stringify({
        source_code: Buffer.from(source_code).toString('base64'),
        language_id: language_id || 93, // default to node.js
      })
    };

    const response = await fetch(`https://${RAPIDAPI_HOST}/submissions?base64_encoded=true&wait=true&fields=*`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'X-RapidAPI-Key': RAPIDAPI_KEY,
        'X-RapidAPI-Host': RAPIDAPI_HOST
      },
      body: JSON.stringify({
        source_code: Buffer.from(source_code).toString('base64'),
        language_id: language_id || 93,
      })
    });

    const result = await response.json();
    return NextResponse.json(result);

  } catch (error) {
    console.error('[Code Execution Error]:', error);
    return NextResponse.json({ error: 'Internal server error during code execution' }, { status: 500 });
  }
}
