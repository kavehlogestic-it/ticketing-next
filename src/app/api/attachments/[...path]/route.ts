import { type NextRequest, NextResponse } from "next/server";

import { API_BASE_URL, API_ENDPOINTS } from "@/constants/api-urls";
import { getAccessToken } from "@/lib/auth/token-store";

type Props = {
  params: Promise<{ path: string[] }>;
};

const FORWARDED_HEADERS = [
  "content-type",
  "content-length",
  "content-range",
  "content-disposition",
  "accept-ranges",
];

/** An attachment is one file name. Anything that could address another path is refused. */
function readFileName(path: string[]): string | null {
  const [segment] = path;
  if (path.length !== 1 || !segment) return null;
  try {
    const name = decodeURIComponent(segment);
    return /[/\\%\0]/.test(name) || name === "." || name === ".." ? null : name;
  } catch {
    return null;
  }
}

/**
 * Streams an attachment from the backend, which browsers can't reach directly.
 * The backend checks that the user may see the ticket the file belongs to.
 */
export async function GET(request: NextRequest, { params }: Props) {
  const fileName = readFileName((await params).path);
  if (!fileName) return new NextResponse("Invalid file name", { status: 400 });

  const token = await getAccessToken();
  if (!token) return new NextResponse("Unauthorized", { status: 401 });

  const headers = new Headers({ Authorization: `Bearer ${token}` });
  const range = request.headers.get("range");
  if (range) headers.set("range", range);

  let response: Response;
  try {
    response = await fetch(new URL(API_ENDPOINTS.TICKETS.ATTACHMENT(fileName), API_BASE_URL), {
      headers,
      cache: "no-store",
    });
  } catch (error) {
    console.error("Error proxying attachment file:", error);
    return new NextResponse("Attachment server unavailable", { status: 502 });
  }

  if (!response.ok) {
    return new NextResponse("File not found or inaccessible", { status: response.status });
  }

  const responseHeaders = new Headers({
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
  });
  for (const name of FORWARDED_HEADERS) {
    const value = response.headers.get(name);
    if (value) responseHeaders.set(name, value);
  }
  return new NextResponse(response.body, { status: response.status, headers: responseHeaders });
}
