type UazapiPayload = {
  to: string;
  message: string;
};

export async function sendUazapiMessage({ to, message }: UazapiPayload) {
  const baseUrl = process.env.UAZAPI_BASE_URL;
  const token = process.env.UAZAPI_TOKEN;

  if (!baseUrl || !token) {
    throw new Error("Uazapi environment variables are missing.");
  }

  const response = await fetch(`${baseUrl.replace(/\/$/, "")}/send/text`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({
      number: to,
      text: message
    })
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(`Uazapi error: ${response.status} ${JSON.stringify(data)}`);
  }

  return data;
}
