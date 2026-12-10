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

  // Legacy format (before hybrid upgrade)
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

    // Build unified composite device record (fits existing device_id text column)
    const newCompositeDeviceId = cleanHwSig
      ? `${cleanToken}|${cleanHwSig}|${cleanLabel}`
      : cleanToken;

    // 1. Safe parameterized lookup (prevents PostgREST .or() filter injection)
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

    // 3. Enforce Resilient 1-Device Lock on Server Side
    let finalDeviceIdToReturn = stu.device_id || newCompositeDeviceId;

    if (!stu.device_id) {
      // First-ever login: bind to this device
      const { error: updateErr } = await supabase
        .from('students')
        .update({ device_id: newCompositeDeviceId })
        .eq('id', stu.id);

      if (updateErr) {
        return NextResponse.json(
          { error: 'Failed to register device security lock.' },
          { status: 500 }
        );
      }
      finalDeviceIdToReturn = newCompositeDeviceId;
    } else {
      const stored = parseStoredDeviceRecord(stu.device_id);

      if (stored.isLegacy) {
        // Smoothly migrate legacy device_id to the new resilient format on login
        await supabase
          .from('students')
          .update({ device_id: newCompositeDeviceId })
          .eq('id', stu.id);
        finalDeviceIdToReturn = newCompositeDeviceId;
      } else {
        // Check 1: Exact persistent browser token match
        const isTokenMatch = stored.token !== '' && stored.token === cleanToken;

        // Check 2: Same physical device hardware match (e.g. switched from WhatsApp browser to Chrome/Safari)
        const isHardwareMatch =
          stored.hwSig !== '' &&
          cleanHwSig !== '' &&
          stored.hwSig !== 'HW-FALLBACK' &&
          stored.hwSig === cleanHwSig;

        if (isTokenMatch || isHardwareMatch) {
          // If matched via hardware signature from another browser on the SAME phone, keep token synced
          if (!isTokenMatch && isHardwareMatch) {
            const syncedRecord = `${cleanToken}|${stored.hwSig}|${cleanLabel}`;
            await supabase
              .from('students')
              .update({ device_id: syncedRecord })
              .eq('id', stu.id);
            finalDeviceIdToReturn = syncedRecord;
          } else {
            finalDeviceIdToReturn = stu.device_id;
          }
        } else {
          // Different phone / computer detected -> Block login
          return NextResponse.json(
            {
              error: `⚠️ Device Lock Active: Your account is already linked to another device (${stored.label}). Please contact your teacher to unlock your device before logging in from a new device.`
            },
            { status: 403 }
          );
        }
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
