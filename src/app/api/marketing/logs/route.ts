import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const LOG_FILE = path.join(process.cwd(), 'marketing_logs.json');
    
    if (!fs.existsSync(LOG_FILE)) {
      console.log('marketing_logs.json does not exist yet');
      return NextResponse.json([]);
    }

    const fileContent = fs.readFileSync(LOG_FILE, 'utf-8');
    if (!fileContent.trim()) {
      console.log('marketing_logs.json is empty');
      return NextResponse.json([]);
    }

    const logs = JSON.parse(fileContent);
    if (!Array.isArray(logs)) {
      console.error('marketing_logs.json is not an array');
      return NextResponse.json([]);
    }

    return NextResponse.json(logs);
  } catch (err) {
    console.error('Error reading marketing logs:', err);
    return NextResponse.json([]); // Return empty array instead of error for graceful degradation
  }
}
