import { NextResponse } from 'next/server';

interface SmsRecipient {
  phone: string;
  message: string;
  studentName?: string;
}

function formatSriLankaPhone(raw: string): string | null {
  const digits = (raw || '').replace(/\D/g, '');
  if (!digits || digits.length < 9) return null;
  if (digits.startsWith('94') && digits.length === 11) return digits;
  if (digits.startsWith('0') && digits.length === 10) return `94${digits.slice(1)}`;
  if (digits.length === 9) return `94${digits}`;
  return null;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const recipients: SmsRecipient[] = Array.isArray(body?.recipients) ? body.recipients : [];

    if (recipients.length === 0) {
      return NextResponse.json({ ok: false, error: 'No recipients provided' }, { status: 400 });
    }

    const userId = process.env.NOTIFY_USER_ID || '33958';
    const apiKey = process.env.NOTIFY_API_KEY || 'XjVcG9HSIqarhe2I1fFB';
    const senderId = process.env.NOTIFY_SENDER_ID || 'NotifyDEMO';

    let sentCount = 0;
    let skippedCount = 0;
    const errors: string[] = [];

    for (const item of recipients) {
      const formattedPhone = formatSriLankaPhone(item.phone);
      if (!formattedPhone) {
        skippedCount++;
        continue;
      }

      const params = new URLSearchParams({
        user_id: userId,
        api_key: apiKey,
        sender_id: senderId,
        to: formattedPhone,
        message: item.message
      });

      const res = await fetch(`https://app.notify.lk/api/v1/send?${params.toString()}`, {
        method: 'GET',
        cache: 'no-store'
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.status === 'success') {
        sentCount++;
      } else {
        errors.push(`${item.studentName || formattedPhone}: ${data?.message || 'SMS failed'}`);
      }
    }

    return NextResponse.json({
      ok: true,
      sentCount,
      skippedCount,
      errors
    });
  } catch (err: any) {
    return NextResponse.json(
      { ok: false, error: err?.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}
