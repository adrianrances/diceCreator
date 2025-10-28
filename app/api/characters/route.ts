import { NextResponse } from "next/server"
import fs from "fs"
import path from "path"

const filePath = path.join(process.cwd(), "public", "characters.json")

export async function GET() {
  try {
    const data = fs.readFileSync(filePath, "utf-8")
    return NextResponse.json(JSON.parse(data))
  } catch (err) {
    return NextResponse.json(
      { error: "No se pudo leer el archivo" },
      { status: 500 },
    )
  }
}

export async function POST(req: Request) {
  try {
    const newData = await req.json()
    fs.writeFileSync(filePath, JSON.stringify(newData, null, 2))
    return NextResponse.json({ ok: true })
  } catch (err) {
    return NextResponse.json(
      { error: "No se pudo guardar el archivo" },
      { status: 500 },
    )
  }
}
