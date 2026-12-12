import { handleReserve } from "@/stocky/reserveHandler";

export const dynamic = "force-dynamic";

export const POST = (req: Request) => handleReserve(req);

const notAllowed = () => Response.json({ error: "Method not allowed." }, { status: 405, headers: { Allow: "POST" } });
export const GET = notAllowed;
export const PUT = notAllowed;
export const PATCH = notAllowed;
export const DELETE = notAllowed;
