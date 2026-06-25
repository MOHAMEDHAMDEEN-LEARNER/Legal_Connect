// Next.js API Route for Legal Case Outcome Prediction
// File: app/api/predict/route.ts

import { NextResponse } from 'next/server';

/**
 * POST /api/predict
 * Predict legal case outcome
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { caseText } = body;

    // Validate input
    if (!caseText || caseText.trim() === '') {
      return NextResponse.json(
        { success: false, error: 'Case text is required' },
        { status: 400 }
      );
    }

    // Call Python Flask API
    const pythonApiUrl = process.env.PYTHON_API_URL || 'http://localhost:5000';
    
    const response = await fetch(`${pythonApiUrl}/predict`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        case_text: caseText
      })
    });

    if (!response.ok) {
      throw new Error(`Python API error: ${response.status}`);
    }

    const data = await response.json();

    // Flask API returns {success: true, prediction: {...}}
    // We just pass it through
    return NextResponse.json(data);

  } catch (error) {
    console.error('Prediction error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to get prediction. Make sure the Python API is running on localhost:5000',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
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
