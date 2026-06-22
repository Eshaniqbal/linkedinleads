import { NextResponse } from 'next/server';
import { SESClient, SendEmailCommand, GetAccountSendingEnabledCommand, GetSendQuotaCommand } from '@aws-sdk/client-ses';
import fs from 'fs';
import path from 'path';
import Papa from 'papaparse';
import { getAwsCredentials } from '../../aws-credentials/route';
import crypto from 'crypto';

// Helper function to generate tracked links from email body
function generateTrackedLinks(body: string, email: string, baseUrl: string): { body: string; trackingId: string } {
  const trackingId = crypto.randomBytes(16).toString('hex');
  
  let modifiedBody = body;
  
  // Replace double quotes hrefs
  modifiedBody = modifiedBody.replace(/<a\s+([^>]*?)href="([^"]+)"([^>]*?)>/gi, (match, before, originalUrl, after) => {
    const trackedUrl = `${baseUrl}/api/marketing/track?id=${trackingId}&url=${encodeURIComponent(originalUrl)}`;
    return `<a ${before}href="${trackedUrl}"${after}>`;
  });
  
  // Replace single quotes hrefs
  modifiedBody = modifiedBody.replace(/<a\s+([^>]*?)href='([^']+)'([^>]*?)>/gi, (match, before, originalUrl, after) => {
    const trackedUrl = `${baseUrl}/api/marketing/track?id=${trackingId}&url=${encodeURIComponent(originalUrl)}`;
    return `<a ${before}href='${trackedUrl}'${after}>`;
  });
  
  return { body: modifiedBody, trackingId };
}

export async function POST(req: Request) {
  try {
    const { emails, subject, body, isSandbox = true, checkOnly = false } = await req.json();
    
    // Get base URL for tracking links
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:9090';

    if (!checkOnly && (!emails || !Array.isArray(emails) || emails.length === 0)) {
      return NextResponse.json({ error: 'No emails provided' }, { status: 400 });
    }

    // Get credentials from storage or env vars
    const credentials = getAwsCredentials();

    // Initialize SES client with credentials
    const sesClient = new SESClient({
      region: credentials.region,
      credentials: {
        accessKeyId: credentials.accessKeyId,
        secretAccessKey: credentials.secretAccessKey,
        sessionToken: credentials.sessionToken || undefined,
      },
    });

    // Check for missing credentials
    const hasCreds = credentials.accessKeyId && credentials.secretAccessKey;
    const isTempCreds = credentials.accessKeyId?.startsWith('ASIA');
    const hasSessionToken = !!credentials.sessionToken;

    if (!hasCreds || (isTempCreds && !hasSessionToken)) {
      const errorMsg = `AWS Credentials incomplete. ${isTempCreds && !hasSessionToken ? 'Session token is required for temporary credentials.' : 'Please set AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY.'}`;
      if (checkOnly) return NextResponse.json({ ok: false, error: errorMsg });
      
      return NextResponse.json({ 
        results: emails.map((email: string) => ({ 
          email, 
          status: 'failed', 
          error: errorMsg 
        }))
      });
    }

    // If only checking status, try a lightweight non-sending command
    if (checkOnly) {
      try {
        const [sendingEnabled, quota] = await Promise.all([
          sesClient.send(new GetAccountSendingEnabledCommand({})),
          sesClient.send(new GetSendQuotaCommand({}))
        ]);
        
        const isProduction = (quota.Max24HourSend || 0) > 200;
        
        return NextResponse.json({ 
          ok: true, 
          isProduction,
          quota: {
            max24h: quota.Max24HourSend,
            sent24h: quota.SentLast24Hours,
            rate: quota.MaxSendRate
          }
        });
      } catch (err: any) {
        console.error('SES Connectivity check failed:', err);
        return NextResponse.json({ ok: false, error: err.message });
      }
    }

    const results = [];
    const sender = 'NoGap AI <mail@comm.nogap.ai>';
    const sentEmails: string[] = [];

    // Load existing sent logs to prevent duplicates
    const LOG_FILE = path.join(process.cwd(), 'marketing_logs.json');
    let alreadySent = new Set<string>();
    if (fs.existsSync(LOG_FILE)) {
      try {
        const currentLogs = JSON.parse(fs.readFileSync(LOG_FILE, 'utf-8'));
        alreadySent = new Set(currentLogs.filter((l: any) => l.status === 'sent').map((l: any) => l.email));
      } catch (e) {
        console.error('Failed to parse existing logs for duplicate check:', e);
      }
    }

    // Helper for delay
    const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

    for (let i = 0; i < emails.length; i++) {
      const email = emails[i];
      
      // Duplicate prevention check
      if (alreadySent.has(email)) {
        results.push({ email, status: 'skipped', reason: 'Already reached out to this contact previously.', timestamp: new Date().toLocaleString() });
        continue;
      }

      // Add delay between sends (except for the first one) - 600ms gap (~1.6 emails/sec)
      if (sentEmails.length > 0) {
        await sleep(600);
      }

      // Sandbox restriction: send to eshan@nogap.ai
      const recipient = isSandbox ? 'eshan@nogap.ai' : email;
      
      // Generate tracked links for this email
      const { body: trackedBody, trackingId } = generateTrackedLinks(body, email, baseUrl);

      const command = new SendEmailCommand({
        Destination: {
          ToAddresses: [recipient],
        },
        Message: {
          Body: {
            Html: { Data: trackedBody },
            Text: { Data: trackedBody.replace(/<[^>]*>?/gm, '') },
          },
          Subject: { Data: subject },
        },
        Source: sender,
      });

      const timestamp = new Date().toLocaleString();
      try {
        const response = await sesClient.send(command);
        results.push({ 
          email, 
          status: 'sent', 
          recipient, 
          timestamp,
          messageId: response.MessageId,
          trackingId
        });
        sentEmails.push(email);
        console.log(`[SES] Sent to ${email} (Gap applied, tracking ID: ${trackingId})`);
      } catch (err: any) {
        console.error(`Failed to send to ${email}:`, err);
        results.push({ 
          email, 
          status: 'failed', 
          error: err.message, 
          timestamp,
          code: err.code || err.name
        });
      }

      // If in sandbox, we only send once to Eshan for the whole batch or once per lead?
      if (isSandbox && results.filter(r => r.status === 'sent').length >= 1) {
        break;
      }
    }

    // Update us_leads.csv status for successfully sent emails
    if (sentEmails.length > 0) {
      try {
        const US_CSV = path.join(process.cwd(), 'us_leads.csv');
        if (fs.existsSync(US_CSV)) {
          const raw = fs.readFileSync(US_CSV, 'utf-8');
          const parsed = Papa.parse<Record<string, string>>(raw, { header: true, skipEmptyLines: true });
          const rows = parsed.data;
          const fields = parsed.meta.fields || [];

          if (!fields.includes('ACTION')) fields.push('ACTION');
          if (!fields.includes('ACTIONED BY')) fields.push('ACTIONED BY');

          let updated = false;
          for (let row of rows) {
            if (sentEmails.includes(row.email)) {
              row['ACTION'] = 'Messaged';
              row['ACTIONED BY'] = 'Marketing AI';
              updated = true;
            }
          }

          if (updated) {
            const csv = Papa.unparse({ fields, data: rows });
            fs.writeFileSync(US_CSV, csv, 'utf-8');
            console.log(`Updated ${sentEmails.length} leads in us_leads.csv`);
          }
        }
      } catch (err) {
        console.error('Failed to update us_leads.csv:', err);
      }
    }

    // Write to persistent logs
    try {
      const LOG_FILE = path.join(process.cwd(), 'marketing_logs.json');
      let currentLogs = [];
      
      // Initialize or load existing logs
      if (fs.existsSync(LOG_FILE)) {
        try {
          const fileContent = fs.readFileSync(LOG_FILE, 'utf-8');
          if (fileContent.trim()) {
            currentLogs = JSON.parse(fileContent);
            if (!Array.isArray(currentLogs)) {
              console.warn('Existing logs were not an array; resetting.');
              currentLogs = [];
            }
          }
        } catch (parseErr) {
          console.error('Failed to parse existing logs; starting fresh:', parseErr);
          currentLogs = [];
        }
      }
      
      const updatedLogs = [...results, ...currentLogs].slice(0, 1000); // Keep last 1000 logs
      fs.writeFileSync(LOG_FILE, JSON.stringify(updatedLogs, null, 2), 'utf-8');
      console.log(`Successfully wrote ${results.length} new log entries to marketing_logs.json`);
    } catch (logErr) {
      console.error('Failed to write to marketing logs:', logErr);
    }

    return NextResponse.json({ results });
  } catch (err) {
    console.error('Marketing email error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
