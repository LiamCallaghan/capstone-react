export async function POST(request: Request) {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "");
  if (!apiUrl) {
    return Response.json(
      { error: "The drinks API is not configured." },
      { status: 500 },
    );
  }

  const response = await fetch(`${apiUrl}/api/drinks`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: await request.text(),
    cache: "no-store",
  });

  return new Response(await response.text(), {
    status: response.status,
    headers: {
      "Content-Type":
        response.headers.get("content-type") ?? "application/json",
    },
  });
}

export async function DELETE(request: Request) {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "");
  if (!apiUrl) {
    return Response.json(
      { error: "The drinks API is not configured." },
      { status: 500 },
    );
  }

  const id = new URL(request.url).searchParams.get("id");
  if (!id) {
    return Response.json({ error: "A drink ID is required." }, { status: 400 });
  }

  const response = await fetch(
    `${apiUrl}/api/drinks/${encodeURIComponent(id)}`,
    {
      method: "DELETE",
      cache: "no-store",
    },
  );

  const headers = new Headers();
  const contentType = response.headers.get("content-type");
  if (contentType) {
    headers.set("Content-Type", contentType);
  }

  return new Response(
    response.status === 204 || response.status === 205 || response.status === 304
      ? null
      : await response.text(),
    { status: response.status, headers },
  );
}
