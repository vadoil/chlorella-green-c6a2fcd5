const pending = new Map<string,string>();

export async function submitLead(lead: Record<string, unknown>) {
  const key = JSON.stringify(lead);
  const requestId = pending.get(key) ?? crypto.randomUUID();
  pending.set(key, requestId);
  try {
    const response = await fetch("/api/leads", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...lead, requestId }),
    });
    if (!response.ok || !(await response.json()).ok) throw new Error("Ошибка отправки");
    pending.delete(key);
    return { error: null };
  } catch { return { error: true }; }
}
