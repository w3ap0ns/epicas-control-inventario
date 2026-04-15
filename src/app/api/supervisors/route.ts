import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET() {
  try {
    const res = await query('SELECT id, name, username, is_default FROM supervisors ORDER BY name ASC');
    return NextResponse.json(res.rows);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { name, username, password } = await req.json();
    const res = await query(
      'INSERT INTO supervisors (name, username, password_hash) VALUES ($1, $2, crypt($3, gen_salt(\'bf\', 10))) RETURNING id, name, username, is_default', 
      [name, username, password]
    );
    return NextResponse.json(res.rows[0]);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
