import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const CLICK_LOGS_FILE = path.join(process.cwd(), 'click_logs.json');
    
    if (!fs.existsSync(CLICK_LOGS_FILE)) {
      return NextResponse.json([]);
    }

    const fileContent = fs.readFileSync(CLICK_LOGS_FILE, 'utf-8');
    if (!fileContent.trim()) {
      return NextResponse.json([]);
    }

    const logs = JSON.parse(fileContent);
    if (!Array.isArray(logs)) {
      return NextResponse.json([]);
    }

    return NextResponse.json(logs);
  } catch (err) {
    console.error('Error reading click logs:', err);
    return NextResponse.json([]);
  }
}
