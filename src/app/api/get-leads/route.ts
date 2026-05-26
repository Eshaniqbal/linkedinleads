import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const PUBLIC_CSV = path.join(process.cwd(), 'public', 'leads.csv');
    
    if (!fs.existsSync(PUBLIC_CSV)) {
      return NextResponse.json({ error: 'Leads CSV file not found' }, { status: 404 });
    }

    const csvData = fs.readFileSync(PUBLIC_CSV, 'utf-8');
    
    return new NextResponse(csvData, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0',
      },
    });
  } catch (err) {
    console.error('Error reading leads CSV:', err);
    return NextResponse.json({ error: 'Failed to read CSV' }, { status: 500 });
  }
}
