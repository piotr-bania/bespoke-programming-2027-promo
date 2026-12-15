import { NextResponse, type NextRequest } from "next/server"

export function proxy(request: NextRequest) {
    const destination = request.nextUrl.clone()
    destination.pathname = "/rescue"
    return NextResponse.redirect(destination, 307)
}

export const config = {
    matcher: "/",
}
