const RELAY_BASE = "https://ntfy.sh/coolspots-";

function newHallCode() {
  const letters = "abcdefghijkmnpqrstuvwxyz23456789";
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  return [...bytes].map((b) => letters[b % letters.length]).join("");
}

function hallCodeFromUrl() {
  const match = location.hash.match(/hall=([a-z0-9]{6,16})/);
  return match ? match[1] : null;
}

async function sendPlanting(code, planting) {
  try {
    const reply = await fetch(RELAY_BASE + code, { method: "POST", body: JSON.stringify(planting) });
    return reply.ok;
  } catch (error) {
    return false;
  }
}

function listenPlantings(code, onPlanting) {
  const seen = new Set();
  function take(message) {
    if (!message || message.event !== "message" || seen.has(message.id)) return;
    seen.add(message.id);
    try {
      const body = JSON.parse(message.message);
      if (Number.isInteger(body.index)) onPlanting(body);
    } catch (error) {
      return;
    }
  }
  const catchUp = () => fetch(RELAY_BASE + code + "/json?poll=1&since=12h")
    .then((r) => r.text())
    .then((text) => text.trim().split("\n").filter(Boolean).forEach((line) => {
      try { take(JSON.parse(line)); } catch (error) { return; }
    }))
    .catch(() => {});
  const source = new EventSource(RELAY_BASE + code + "/sse");
  // Runs on every reconnect too, so corals planted while the hall screen was offline still count.
  source.addEventListener("open", catchUp);
  source.addEventListener("message", (event) => {
    try { take(JSON.parse(event.data)); } catch (error) { return; }
  });
  return source;
}
