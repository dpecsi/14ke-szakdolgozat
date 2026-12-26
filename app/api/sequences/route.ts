import db from "@/data/db";
import Sequence from "@/data/models/01-sequence";
import { seed as sequenceSeed } from "@/data/seeders/sequence";
import { NextRequest, NextResponse } from "next/server";
import { ConnectionError } from "sequelize";

export async function GET(request: NextRequest) {
  try {
    await sequenceSeed();
  } catch (error) {
    let message = "Ismeretlen adatbázishiba történt.";
    if (error instanceof ConnectionError) message = "Sikertelen csatlakozás az adatbázishoz";
    else message = "Sikertelen adatbázis-tábla feltöltés";
    return NextResponse.json({ error, message }, { status: 500 });
  }
  try {
    const sequences = await Sequence.findAll();

    return NextResponse.json({ sequences });
  } catch (error) {
    return NextResponse.json(
      { error, message: "Sikertelen adatlekerés az adatbázisból" },
      { status: 500 },
    );
  }
}

export async function POST() {
  try {
    await db.authenticate();
  } catch (error) {
    let message = "Ismeretlen adatbázishiba történt.";
    if (error instanceof ConnectionError) message = "Sikertelen csatlakozás az adatbázishoz";
    return NextResponse.json({ error, message }, { status: 500 });
  }
  try {
    await sequenceSeed();
    const sequences = await Promise.all(Array.from({ length: 10 }, () => Sequence.getNext(2026)));

    return NextResponse.json({ sequences }, { status: 201 });
  } catch (error) {
    let message = "Ismeretlen adatbázishiba történt.";
    if (error instanceof ConnectionError) message = "Sikertelen csatlakozás az adatbázishoz";
    else message = "Sikertelen adatbázis-tábla feltöltés";
    return NextResponse.json({ error, message }, { status: 500 });
  }
}
