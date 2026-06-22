'use client';

import { useState, useEffect } from 'react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
}

export default function AwsCredentialsModal({ isOpen, onClose, onSave }: Props) {
  const [accessKeyId, setAccessKeyId] = useState('');
  const [secretAccessKey, setSecretAccessKey] = useState('');
  const [sessionToken, setSessionToken] = useState('');
  const [region, setRegion] = useState('us-east-1');
  const [pastedText, setPastedText] = useState('');
  const [saving, setSaving] = useState(false);

  // Auto-detect credentials from pasted text
  const detectCredentials = (text: string) => {
    let detectedAccessKeyId = '';
    let detectedSecretAccessKey = '';
    let detectedSessionToken = '';
    let detectedRegion = 'us-east-1';

    // Try JSON format first
    try {
      const parsed = JSON.parse(text);
      if (parsed.AccessKeyId || parsed.accessKeyId) {
        detectedAccessKeyId = parsed.AccessKeyId || parsed.accessKeyId;
      }
      if (parsed.SecretAccessKey || parsed.secretAccessKey) {
        detectedSecretAccessKey = parsed.SecretAccessKey || parsed.secretAccessKey;
      }
      if (parsed.SessionToken || parsed.sessionToken) {
        detectedSessionToken = parsed.SessionToken || parsed.sessionToken;
      }
      if (parsed.Region || parsed.region) {
        detectedRegion = parsed.Region || parsed.region;
      }
    } catch (e) {
      // Not JSON, try other formats
    }

    // Try AWS CLI format
    const accessKeyMatch = text.match(/(?:AccessKeyId|accessKeyId|aws_access_key_id)\s*[=:]\s*['"]?([A-Z0-9]+)['"]?/i);
    if (accessKeyMatch) {
      detectedAccessKeyId = accessKeyMatch[1];
    }

    const secretKeyMatch = text.match(/(?:SecretAccessKey|secretAccessKey|aws_secret_access_key)\s*[=:]\s*['"]?([A-Za-z0-9/+=]+)['"]?/i);
    if (secretKeyMatch) {
      detectedSecretAccessKey = secretKeyMatch[1];
    }

    const sessionTokenMatch = text.match(/(?:SessionToken|sessionToken|aws_session_token)\s*[=:]\s*['"]?([A-Za-z0-9/+=]+)['"]?/i);
    if (sessionTokenMatch) {
      detectedSessionToken = sessionTokenMatch[1];
    }

    const regionMatch = text.match(/(?:Region|region)\s*[=:]\s*['"]?([a-z0-9-]+)['"]?/i);
    if (regionMatch) {
      detectedRegion = regionMatch[1];
    }

    if (detectedAccessKeyId || detectedSecretAccessKey) {
      setAccessKeyId(detectedAccessKeyId);
      setSecretAccessKey(detectedSecretAccessKey);
      setSessionToken(detectedSessionToken);
      setRegion(detectedRegion);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await fetch('/api/aws-credentials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accessKeyId,
          secretAccessKey,
          sessionToken,
          region
        })
      });
      onSave();
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 9999,
    }} onClick={onClose}>
      <div style={{
        background: 'var(--bg-secondary)',
        borderRadius: 'var(--radius-xl)',
        border: 'var(--border-main)',
        boxShadow: 'var(--shadow-lg)',
        width: '100%',
        maxWidth: 500,
        padding: 24,
      }} onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h2 style={{ fontSize: 20, fontWeight: 700, color: 'var(--text-main)' }}>
            AWS Credentials
          </h2>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              fontSize: 24,
              color: 'var(--text-muted)',
              cursor: 'pointer',
              padding: 0,
            }}>
            ×
          </button>
        </div>

        <div style={{ marginBottom: 20 }}>
          <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: 8 }}>
            Paste Credentials (auto-detects JSON, AWS CLI format, etc.)
          </label>
          <textarea
            value={pastedText}
            onChange={(e) => {
              setPastedText(e.target.value);
              detectCredentials(e.target.value);
            }}
            onPaste={(e) => {
              const text = e.clipboardData.getData('text');
              setPastedText(text);
              detectCredentials(text);
            }}
            placeholder="Paste your AWS credentials here..."
            style={{
              width: '100%',
              minHeight: 80,
              padding: 12,
              borderRadius: 'var(--radius-md)',
              border: 'var(--border-main)',
              background: 'var(--bg-primary)',
              fontSize: 12,
              outline: 'none',
              resize: 'vertical',
              fontFamily: 'monospace',
            }}
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 24 }}>
          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
              Access Key ID
            </label>
            <input
              type="text"
              value={accessKeyId}
              onChange={(e) => setAccessKeyId(e.target.value)}
              placeholder="AKIA..."
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: 'var(--radius-md)',
                border: 'var(--border-main)',
                background: 'var(--bg-primary)',
                fontSize: 13,
                outline: 'none',
              }}
            />
          </div>

          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
              Secret Access Key
            </label>
            <input
              type="password"
              value={secretAccessKey}
              onChange={(e) => setSecretAccessKey(e.target.value)}
              placeholder="Enter secret key..."
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: 'var(--radius-md)',
                border: 'var(--border-main)',
                background: 'var(--bg-primary)',
                fontSize: 13,
                outline: 'none',
              }}
            />
          </div>

          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
              Session Token (optional)
            </label>
            <input
              type="password"
              value={sessionToken}
              onChange={(e) => setSessionToken(e.target.value)}
              placeholder="Enter session token (for temporary credentials)"
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: 'var(--radius-md)',
                border: 'var(--border-main)',
                background: 'var(--bg-primary)',
                fontSize: 13,
                outline: 'none',
              }}
            />
          </div>

          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
              Region
            </label>
            <select
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: 'var(--radius-md)',
                border: 'var(--border-main)',
                background: 'var(--bg-primary)',
                fontSize: 13,
                outline: 'none',
              }}>
              <option value="us-east-1">US East (N. Virginia)</option>
              <option value="us-east-2">US East (Ohio)</option>
              <option value="us-west-1">US West (N. California)</option>
              <option value="us-west-2">US West (Oregon)</option>
              <option value="eu-west-1">EU (Ireland)</option>
              <option value="eu-west-2">EU (London)</option>
              <option value="eu-central-1">EU (Frankfurt)</option>
              <option value="ap-southeast-1">Asia Pacific (Singapore)</option>
              <option value="ap-southeast-2">Asia Pacific (Sydney)</option>
              <option value="ap-northeast-1">Asia Pacific (Tokyo)</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 12 }}>
          <button
            onClick={onClose}
            style={{
              flex: 1,
              padding: '12px',
              borderRadius: 'var(--radius-md)',
              border: 'var(--border-main)',
              background: 'var(--bg-tertiary)',
              color: 'var(--text-main)',
              fontWeight: 600,
              fontSize: 14,
              cursor: 'pointer',
            }}>
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            style={{
              flex: 1,
              padding: '12px',
              borderRadius: 'var(--radius-md)',
              border: 'none',
              background: saving ? 'var(--bg-tertiary)' : 'var(--color-primary)',
              color: '#fff',
              fontWeight: 700,
              fontSize: 14,
              cursor: saving ? 'not-allowed' : 'pointer',
            }}>
            {saving ? 'Saving...' : 'Save Credentials'}
          </button>
        </div>
      </div>
    </div>
  );
}