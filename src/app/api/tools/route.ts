import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET() {
  try {
    const res = await query('SELECT * FROM tools ORDER BY name ASC');
    return NextResponse.json(res.rows);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { name, purchase_date, supplier, invoice_number, warranty_expiration_date } = await req.json();
    const res = await query(
      'INSERT INTO tools (name, purchase_date, supplier, invoice_number, warranty_expiration_date) VALUES ($1, $2, $3, $4, $5) RETURNING *', 
      [name, purchase_date || null, supplier || null, invoice_number || null, warranty_expiration_date || null]
    );
    return NextResponse.json(res.rows[0]);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
