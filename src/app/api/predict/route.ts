// Next.js API Route for Legal Case Outcome Prediction
// File: app/api/predict/route.ts

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * POST /api/predict
 * Predict legal case outcome
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Handle both caseText (frontend) and case_text (Flask API)
    const caseText = body.caseText || body.case_text;
    
    if (!caseText) {
      return NextResponse.json(
        { success: false, error: 'Missing case text' },
        { status: 400 }
      );
    }

    const pythonApiUrl = 'http://localhost:5001/predict';
    
    console.log('Forwarding request to Flask API:', pythonApiUrl);
    console.log('Case text:', caseText.substring(0, 100) + '...');

    const response = await fetch(pythonApiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ case_text: caseText }), // Send as case_text to Flask
      cache: 'no-store',
    });

    console.log('Flask API response status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Flask API error:', errorText);
      return NextResponse.json(
        { 
          success: false, 
          error: `Python API returned ${response.status}. Make sure Flask server is running on port 5001.`,
          details: errorText
        },
        { status: response.status }
      );
    }

    const data = await response.json();
    console.log('Flask API response data:', data);

    return NextResponse.json(data);
  } catch (error: any) {
    console.error('API Route Error:', error);
    
    // Check if it's a connection error
    if (error instanceof TypeError && error.message.includes('fetch')) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Could not connect to Python API. Make sure the Flask server is running on port 5001.',
          hint: 'Run: cd model && python3 flask_api_prod.py'
        },
        { status: 503 }
      );
    }

    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * GET /api/predict
 * Health check for Python API
 */
export async function GET() {
  try {
    const pythonApiUrl = process.env.PYTHON_API_URL || 'http://localhost:5000';
    
    const response = await fetch(`${pythonApiUrl}/health`, {
      method: 'GET',
    });
    
    const data = await response.json();

    return NextResponse.json({
      status: 'ok',
      pythonApi: data
    });

  } catch (error) {
    return NextResponse.json(
      { 
        status: 'error',
        message: 'Python API not reachable',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 503 }
    );
  }
}
