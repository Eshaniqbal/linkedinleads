import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import Papa from 'papaparse';

// Path to the public CSV (served to browser)
const PUBLIC_CSV = path.join(process.cwd(), 'public', 'leads.csv');

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { rowIndex, field, value } = body as {
      rowIndex: number;
      field: string;
      value: string;
    };

    if (typeof rowIndex !== 'number' || !field) {
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
    }

    console.log(`Updating CSV: Row ${rowIndex}, Field "${field}", Value "${value}"`);

    if (!fs.existsSync(PUBLIC_CSV)) {
      console.error('CSV file not found at:', PUBLIC_CSV);
      return NextResponse.json({ error: 'CSV file not found' }, { status: 404 });
    }

    // Read current CSV
    const raw = fs.readFileSync(PUBLIC_CSV, 'utf-8');
    const parsed = Papa.parse<Record<string, string>>(raw, {
      header: true,
      skipEmptyLines: true,
    });

    const rows = parsed.data;
    if (rowIndex < 0 || rowIndex >= rows.length) {
      console.error(`Row index ${rowIndex} out of range (0-${rows.length - 1})`);
      return NextResponse.json({ error: 'Row index out of range' }, { status: 400 });
    }

    // Update the specific field
    // We use the field name as passed from the frontend (e.g. "ACTION", "ACTIONED BY", "ASSIGNED TO")
    rows[rowIndex][field] = value;

    // Re-serialize to CSV
    // Ensure we keep original header order
    const fields = parsed.meta.fields || [];
    const csv = Papa.unparse({ fields, data: rows });

    // Write back to public CSV
    fs.writeFileSync(PUBLIC_CSV, csv, 'utf-8');
    console.log('Successfully updated CSV at:', PUBLIC_CSV);

    // Also attempt to update us_leads.csv if it exists and has a matching contact
    const US_CSV = path.join(process.cwd(), 'us_leads.csv');
    if (fs.existsSync(US_CSV)) {
      try {
        const usRaw = fs.readFileSync(US_CSV, 'utf-8');
        const usParsed = Papa.parse<Record<string, string>>(usRaw, {
          header: true,
          skipEmptyLines: true,
        });
        const usRows = usParsed.data;
        const usFields = usParsed.meta.fields || [];

        // Add tracking columns if missing
        if (!usFields.includes('ACTION')) usFields.push('ACTION');
        if (!usFields.includes('ACTIONED BY')) usFields.push('ACTIONED BY');
        if (!usFields.includes('ASSIGNED TO')) usFields.push('ASSIGNED TO');

        const updatedRow = rows[rowIndex];
        const leadName = updatedRow['Name'] || updatedRow['name'];

        let updatedUs = false;
        for (let i = 0; i < usRows.length; i++) {
          if (usRows[i].name === leadName || usRows[i].company === updatedRow.company) {
            usRows[i]['ACTION'] = value;
            if (field === 'ACTIONED BY') usRows[i]['ACTIONED BY'] = value;
            if (field === 'ASSIGNED TO') usRows[i]['ASSIGNED TO'] = value;
            // Since we only have 'field' and 'value', we update the specific one
            usRows[i][field] = value;
            updatedUs = true;
          }
        }

        if (updatedUs) {
          const usCsv = Papa.unparse({ fields: usFields, data: usRows });
          fs.writeFileSync(US_CSV, usCsv, 'utf-8');
          console.log('Successfully synced update to us_leads.csv');
        }
      } catch (usErr) {
        console.error('Failed to sync to us_leads.csv:', usErr);
      }
    }

    return NextResponse.json({ success: true, row: rows[rowIndex] });
  } catch (err) {
    console.error('Update error:', err);
    return NextResponse.json({ error: 'Server error: ' + (err as Error).message }, { status: 500 });
  }
}
