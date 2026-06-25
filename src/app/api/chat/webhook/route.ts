import { NextRequest, NextResponse } from 'next/server';

const WEBHOOK_URL = 'https://glowing-amusing-stinkbug.ngrok-free.app/webhook/LawAndConsitutions';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { message, userId } = body;

    console.log('📨 Webhook API called with:', { message, userId });

    if (!message) {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      );
    }

    const webhookPayload = {
      message: message,
      userId: userId,
      timestamp: new Date().toISOString(),
    };

    console.log('🚀 Sending to webhook:', WEBHOOK_URL);
    console.log('📦 Payload:', webhookPayload);

    // Send message to the webhook
    const webhookResponse = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'ngrok-skip-browser-warning': 'true', // Skip ngrok browser warning
      },
      body: JSON.stringify(webhookPayload),
    });

    console.log('📡 Webhook response status:', webhookResponse.status);

    if (!webhookResponse.ok) {
      const errorText = await webhookResponse.text();
      console.error('❌ Webhook error response:', errorText);
      return NextResponse.json(
        { 
          error: 'Failed to get response from webhook', 
          details: errorText,
          status: webhookResponse.status,
          statusText: webhookResponse.statusText
        },
        { status: webhookResponse.status }
      );
    }

    const contentType = webhookResponse.headers.get('content-type');
    console.log('📄 Response content-type:', contentType);

    let responseData;
    if (contentType && contentType.includes('application/json')) {
      responseData = await webhookResponse.json();
    } else {
      const textResponse = await webhookResponse.text();
      console.log('📝 Text response:', textResponse);
      responseData = { response: textResponse };
    }

    console.log('✅ Webhook response data:', responseData);

    return NextResponse.json({
      success: true,
      response: responseData.response || responseData.message || responseData.text || JSON.stringify(responseData),
      data: responseData,
    });
  } catch (error) {
    console.error('❌ Webhook API error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    const errorDetails = error instanceof Error ? error.toString() : String(error);
    
    return NextResponse.json(
      { 
        error: 'Internal server error', 
        message: errorMessage,
        details: errorDetails 
      },
      { status: 500 }
    );
  }
}

// Optional: Handle GET requests for health check
export async function GET() {
  try {
    // Test the webhook connection
    const testResponse = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'ngrok-skip-browser-warning': 'true',
      },
      body: JSON.stringify({
        message: 'Health check test',
        userId: 'test-user',
        timestamp: new Date().toISOString(),
      }),
    });

    const isHealthy = testResponse.ok;
    const statusCode = testResponse.status;
    
    let webhookResponse;
    try {
      webhookResponse = await testResponse.text();
    } catch {
      webhookResponse = 'Could not read response';
    }

    return NextResponse.json({
      status: isHealthy ? 'ok' : 'error',
      webhook: WEBHOOK_URL,
      message: 'Webhook API health check',
      webhookStatus: statusCode,
      webhookHealthy: isHealthy,
      webhookResponse: webhookResponse.substring(0, 500), // Limit response length
    });
  } catch (error) {
    return NextResponse.json({
      status: 'error',
      webhook: WEBHOOK_URL,
      message: 'Webhook API health check failed',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}
