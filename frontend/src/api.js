export async function postJSON(url, data) {
  const res = await fetch(url, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    const json = await res.json();
    return { ok: res.ok, status: res.status, data: json };
  } else {
    return { ok: res.ok, status: res.status, data: null };
  }
}
