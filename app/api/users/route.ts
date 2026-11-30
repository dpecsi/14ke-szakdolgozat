import User from "@/data/models/user";
import { seed as userSeed } from "@/data/seeders/user";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    await userSeed();
  } catch (error) {
    return NextResponse.json({ error });
  }
  try {
    const users = await User.findAll();

    return NextResponse.json({ users });
  } catch (error) {
    return NextResponse.json({ error });
  }
}
