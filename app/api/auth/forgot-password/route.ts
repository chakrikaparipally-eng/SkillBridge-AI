import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { NextResponse } from 'next/server';
import { readDb, writeDb } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      action: 'request' | 'reset';
      email?: string;
      code?: string;
      newPassword?: string;
    };

    const email = body.email?.trim().toLowerCase() ?? '';
    if (!email) {
      return NextResponse.json({ error: 'Email address is required.' }, { status: 400 });
    }

    const db = readDb();
    const userIndex = db.users.findIndex((u) => u.email.toLowerCase() === email);

    if (body.action === 'request') {
      if (userIndex === -1) {
        return NextResponse.json({
          ok: true,
          message: 'If an account matches that email, a verification code has been issued.',
        });
      }
      const code = String(crypto.randomInt(100000, 999999));
      db.passwordResets = db.passwordResets.filter((r) => r.email !== email);
      db.passwordResets.push({
        email,
        code,
        expiresAt: Date.now() + 1000 * 60 * 15,
      });
      writeDb(db);
      return NextResponse.json({
        ok: true,
        message: 'Verification code generated for local password reset.',
        verificationCodePreview: code,
      });
    }

    if (body.action === 'reset') {
      const code = body.code?.trim() ?? '';
      const newPassword = body.newPassword ?? '';
      if (newPassword.length < 6) {
        return NextResponse.json({ error: 'New password must be at least 6 characters.' }, { status: 400 });
      }
      const resetRecord = db.passwordResets.find(
        (r) => r.email === email && r.code === code && r.expiresAt > Date.now()
      );
      if (!resetRecord || userIndex === -1) {
        return NextResponse.json({ error: 'Invalid or expired verification code.' }, { status: 400 });
      }
      db.users[userIndex].passwordHash = await bcrypt.hash(newPassword, 10);
      db.users[userIndex].updatedAt = new Date().toISOString();
      db.passwordResets = db.passwordResets.filter((r) => r.email !== email);
      writeDb(db);
      return NextResponse.json({ ok: true, message: 'Password updated. You may now sign in.' });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch {
    return NextResponse.json({ error: 'Password reset request failed' }, { status: 500 });
  }
}
