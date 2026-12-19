// Public ntfy servers from https://docs.ntfy.sh/integrations/#alternative-ntfy-servers that keep messages for 12 hours.
// ntfy.sh itself stopped accepting messages from other websites in December 2026.
// The order is part of every hall link, so add new servers at the end.
const PUBLIC_RELAYS = ["ntfy.hostux.net", "ntfy.mzte.de", "ntfy.envs.net", "ntfy.tedomum.fr"];

// A hall code ends in ".2" when the hall uses server 2.
function relayUrl(code) {
  const [name, server] = code.split(".");
  return "https://" + (PUBLIC_RELAYS[Number(server) || 0] || PUBLIC_RELAYS[0]) + "/coolspots-" + name;
}

function post(url, body) {
  return fetch(url, { method: "POST", body: JSON.stringify(body), signal: AbortSignal.timeout ? AbortSignal.timeout(8000) : undefined });
}

// The hall screen uses the first server that takes a message and can hand it back.
async function openHall() {
  const name = newHallCode();
  for (let server = 0; server < PUBLIC_RELAYS.length; server++) {
    const code = name + "." + server;
    try {
      const sent = await post(relayUrl(code), { hall: "open" });
      if (!sent.ok) continue;
      const kept = await fetch(relayUrl(code) + "/json?poll=1&since=12h");
      if (kept.ok && (await kept.text()).includes((await sent.json()).id)) return code;
    } catch (error) {
      continue;
    }
  }
  return name + ".0";
}

function newHallCode() {
  const letters = "abcdefghijkmnpqrstuvwxyz23456789";
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  return [...bytes].map((b) => letters[b % letters.length]).join("");
}

function hallCodeFromUrl() {
  const match = location.hash.match(/hall=([a-z0-9]{6,16}(?:\.\d)?)/);
  return match ? match[1] : null;
}

async function sendPlanting(code, planting) {
  try {
    const reply = await post(relayUrl(code), planting);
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
  const catchUp = () => fetch(relayUrl(code) + "/json?poll=1&since=12h")
    .then((r) => r.text())
    .then((text) => text.trim().split("\n").filter(Boolean).forEach((line) => {
      try { take(JSON.parse(line)); } catch (error) { return; }
    }))
    .catch(() => {});
  const source = new EventSource(relayUrl(code) + "/sse");
  // Runs on every reconnect too, so corals planted while the hall screen was offline still count.
  source.addEventListener("open", catchUp);
  source.addEventListener("message", (event) => {
    try { take(JSON.parse(event.data)); } catch (error) { return; }
  });
  return source;
}
