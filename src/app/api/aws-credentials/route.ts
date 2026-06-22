import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const CREDENTIALS_FILE = path.join(process.cwd(), '.aws-credentials.json');

export async function GET() {
  try {
    if (!fs.existsSync(CREDENTIALS_FILE)) {
      return NextResponse.json({ hasCredentials: false });
    }
    const data = JSON.parse(fs.readFileSync(CREDENTIALS_FILE, 'utf8'));
    // Don't return secret access key to client for security!
    return NextResponse.json({
      hasCredentials: true,
      credentials: {
        accessKeyId: data.accessKeyId ? data.accessKeyId.slice(0, 4) + '...' + data.accessKeyId.slice(-4) : '',
        region: data.region,
        hasSessionToken: !!data.sessionToken,
      }
    });
  } catch (err) {
    console.error('Error reading credentials:', err);
    return NextResponse.json({ hasCredentials: false });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { accessKeyId, secretAccessKey, sessionToken, region } = body;
    
    // Save credentials to file
    const credentials = {
      accessKeyId: accessKeyId || '',
      secretAccessKey: secretAccessKey || '',
      sessionToken: sessionToken || '',
      region: region || 'us-east-1',
    };
    
    fs.writeFileSync(CREDENTIALS_FILE, JSON.stringify(credentials, null, 2), 'utf8');
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('Error saving credentials:', err);
    return NextResponse.json({ ok: false, error: 'Failed to save credentials' }, { status: 500 });
  }
}

// Helper function to get credentials for other API routes
export function getAwsCredentials() {
  try {
    if (fs.existsSync(CREDENTIALS_FILE)) {
      const data = JSON.parse(fs.readFileSync(CREDENTIALS_FILE, 'utf8'));
      if (data.accessKeyId && data.secretAccessKey) {
        return data;
      }
    }
  } catch (err) {
    console.error('Error loading credentials from file:', err);
  }
  
  // Fall back to environment variables
  return {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
    sessionToken: process.env.AWS_SESSION_TOKEN || '',
    region: process.env.AWS_REGION || 'us-east-1',
  };
}
