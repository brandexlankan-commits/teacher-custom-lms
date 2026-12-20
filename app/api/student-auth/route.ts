import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

/**
 * Helper to parse stored device_id string.
 * Format: "DEV-<HW_HASH>-<RAND>|<HW-XXXX-YYYY>|<Device Label>"
 * Also supports legacy "DEV-XXXX-YYYY" format smoothly.
 */
function parseStoredDeviceRecord(rawDeviceId: string | null | undefined): {
  token: string;
  hwSig: string;
  label: string;
  isLegacy: boolean;
} {
  if (!rawDeviceId) {
    return { token: '', hwSig: '', label: '', isLegacy: false };
  }

  const parts = String(rawDeviceId).split('|');
  if (parts.length >= 2) {
    return {
      token: parts[0]?.trim() || '',
      hwSig: parts[1]?.trim() || '',
      label: parts[2]?.trim() || 'Registered Device',
      isLegacy: false
    };
  }

  return {
    token: parts[0]?.trim() || '',
    hwSig: '',
    label: 'Legacy Device',
    isLegacy: true
  };
}

export async function POST(req: Request) {
  try {
    const {
      identifier,
      password,
      deviceFingerprint,
      hardwareSignature,
      deviceLabel
    } = await req.json();

    if (!identifier || !password || !deviceFingerprint) {
      return NextResponse.json(
        { error: 'Please provide your Index/WhatsApp Number and Password.' },
        { status: 400 }
      );
    }

    const cleanIdentifier = String(identifier).trim();
    const cleanPassword = String(password).trim();
    const cleanToken = String(deviceFingerprint).trim();
    const cleanHwSig = String(hardwareSignature || '').trim();
    const cleanLabel = String(deviceLabel || 'Student Device')
      .replace(/\|/g, '-')
      .trim();

    // Build unified composite session record (fits existing device_id text column)
    const newCompositeDeviceId = cleanHwSig
      ? `${cleanToken}|${cleanHwSig}|${cleanLabel}`
      : cleanToken;

    // 1. Safe parameterized lookup
    let { data: stu } = await supabase
      .from('students')
      .select('*')
      .ilike('index_number', cleanIdentifier)
      .limit(1)
      .maybeSingle();

    if (!stu) {
      const { data: stuByPhone } = await supabase
        .from('students')
        .select('*')
        .eq('whatsapp_number', cleanIdentifier)
        .limit(1)
        .maybeSingle();
      stu = stuByPhone;
    }

    if (!stu) {
      return NextResponse.json(
        { error: 'Invalid Index Number or WhatsApp Number.' },
        { status: 401 }
      );
    }

    // 2. Verify Password
    const validPassword = stu.password || stu.whatsapp_number || '123456';
    if (cleanPassword !== validPassword) {
      return NextResponse.json(
        { error: 'Incorrect Password.' },
        { status: 401 }
      );
    }

    // 3. Enforce Single Active Session (Hardware lock removed; must logout before logging in elsewhere)
    let finalDeviceIdToReturn = newCompositeDeviceId;

    if (!stu.device_id) {
      // No active session -> Create new active session
      const { error: updateErr } = await supabase
        .from('students')
        .update({ device_id: newCompositeDeviceId })
        .eq('id', stu.id);

      if (updateErr) {
        return NextResponse.json(
          { error: 'Failed to create active session.' },
          { status: 500 }
        );
      }
      finalDeviceIdToReturn = newCompositeDeviceId;
    } else {
      const stored = parseStoredDeviceRecord(stu.device_id);

      // Only allow if exact same browser session token matches
      const isTokenMatch = stored.token !== '' && stored.token === cleanToken;

      if (isTokenMatch) {
        finalDeviceIdToReturn = stu.device_id;
      } else {
        // Active session exists on another device or browser -> Block login until logged out
        return NextResponse.json(
          {
            error: `⚠️ Already Logged In: Your account currently has an active session on (${stored.label}). Please log out from that device/browser first, or contact your teacher to unlock it.`
          },
          { status: 403 }
        );
      }
    }

    // 4. Return safe student session payload (excluding password)
    return NextResponse.json({
      success: true,
      student: {
        id: stu.id,
        full_name: stu.full_name,
        index_number: stu.index_number,
        whatsapp_number: stu.whatsapp_number,
        device_id: finalDeviceIdToReturn
      }
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: 'Authentication Error: ' + err.message },
      { status: 500 }
    );
  }
}
