import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const US_CSV = path.join(process.cwd(), 'us_leads.csv');
    
    if (!fs.existsSync(US_CSV)) {
      return NextResponse.json({ error: 'US Leads CSV file not found' }, { status: 404 });
    }

    const csvData = fs.readFileSync(US_CSV, 'utf-8');
    
    return new NextResponse(csvData, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
      },
    });
  } catch (err) {
    console.error('Error reading US leads CSV:', err);
    return NextResponse.json({ error: 'Failed to read CSV' }, { status: 500 });
  }
}
