import { NextResponse } from "next/server";
import { db } from "@business-logic/db/index";
// import { images } from '@business-logic/db/schema';
import { Images } from "@/app/types"

export async function GET(_request: Request) {
    const images: Images[] = await db.query.images.findMany();
    // console.log(images)
    return NextResponse.json(images, { status: 200 })
}
