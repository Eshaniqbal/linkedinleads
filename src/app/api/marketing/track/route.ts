import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    const url = searchParams.get('url');

    if (!id) {
      return NextResponse.json({ error: 'Missing tracking ID' }, { status: 400 });
    }

    const CLICK_LOGS_FILE = path.join(process.cwd(), 'click_logs.json');
    let clickLogs: any[] = [];

    // Load existing click logs
    if (fs.existsSync(CLICK_LOGS_FILE)) {
      try {
        const content = fs.readFileSync(CLICK_LOGS_FILE, 'utf-8');
        if (content.trim()) {
          clickLogs = JSON.parse(content);
        }
      } catch (e) {
        console.error('Failed to parse click logs:', e);
      }
    }

    // Log the click
    const clickData = {
      id,
      url: url || null,
      timestamp: new Date().toISOString(),
      userAgent: req.headers.get('user-agent') || null,
    };

    clickLogs.push(clickData);

    // Save updated logs (keep last 5000 clicks)
    fs.writeFileSync(CLICK_LOGS_FILE, JSON.stringify(clickLogs.slice(-5000), null, 2), 'utf-8');

    console.log(`[CLICK TRACKED] ID: ${id}${url ? `, URL: ${url}` : ''}`);

    // Redirect to the original URL if provided, or show a success page
    if (url) {
      return NextResponse.redirect(url, 302);
    }

    return NextResponse.json({ status: 'success', message: 'Click tracked!' });
  } catch (err) {
    console.error('Click tracking error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
