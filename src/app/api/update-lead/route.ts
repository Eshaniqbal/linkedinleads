import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import Papa from 'papaparse';

// Path to the public CSV (served to browser) and original
const PUBLIC_CSV = path.join(process.cwd(), 'public', 'leads.csv');
const ORIGINAL_CSV = path.join(process.cwd(), '..', 'Leads - best_contacts.csv');

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { rowIndex, field, value } = body as {
      rowIndex: number;
      field: 'ACTION' | 'ACTIONED BY' | 'ASSIGNED TO';
      value: string;
    };

    if (typeof rowIndex !== 'number' || !field) {
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
    }

    // Read current CSV
    const raw = fs.readFileSync(PUBLIC_CSV, 'utf-8');
    const parsed = Papa.parse<Record<string, string>>(raw, {
      header: true,
      skipEmptyLines: true,
    });

    const rows = parsed.data;
    if (rowIndex < 0 || rowIndex >= rows.length) {
      return NextResponse.json({ error: 'Row index out of range' }, { status: 400 });
    }

    // Update the specific field
    rows[rowIndex][field] = value;

    // Re-serialize to CSV using original header order
    const fields = parsed.meta.fields || [];
    const csv = Papa.unparse({ fields, data: rows });

    // Write back to public CSV
    fs.writeFileSync(PUBLIC_CSV, csv, 'utf-8');

    // Also try to update the original CSV if it exists
    try {
      if (fs.existsSync(ORIGINAL_CSV)) {
        fs.writeFileSync(ORIGINAL_CSV, csv, 'utf-8');
      }
    } catch {
      // Silent fail for original — not critical
    }

    return NextResponse.json({ success: true, row: rows[rowIndex] });
  } catch (err) {
    console.error('Update error:', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
