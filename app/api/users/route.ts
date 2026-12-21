import User from "@/data/models/user";
import { seed as userSeed } from "@/data/seeders/user";
import { NextRequest, NextResponse } from "next/server";
import { ConnectionError } from "sequelize";

export async function GET(request: NextRequest) {
  try {
    await userSeed();
  } catch (error) {
    let message = "Ismeretlen adatbázishiba történt.";
    if (error instanceof ConnectionError) message = "Sikertelen csatlakozás az adatbázishoz";
    else message = "Sikertelen adatbázis-tábla feltöltés";
    return NextResponse.json({ error, message }, { status: 500 });
  }
  try {
    const users = await User.findAll();

    return NextResponse.json({ users });
  } catch (error) {
    return NextResponse.json(
      { error, message: "Sikertelen adatlekerés az adatbázisból" },
      { status: 500 },
    );
  }
}
