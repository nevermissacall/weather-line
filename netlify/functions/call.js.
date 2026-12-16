const CLAUDE_URL = "https://api.anthropic.com/v1/messages";
const MODEL = "claude-haiku-4-5";

async function askClaude(system, user) {
  const r = await fetch(CLAUDE_URL, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": process.env.ANTHROPIC_API_KEY,
      "anthropic-version": "2023-06-01"
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 300,
      system: system,
      messages: [{ role: "user", content: user }]
    })
  });
  const data = await r.json();
  return (data.content && data.content[0] && data.content[0].text) || "";
}

function xml(body) {
  return {
    statusCode: 200,
    headers: { "content-type": "text/xml" },
    body: '<?xml version="1.0" encoding="UTF-8"?><Response>' + body + "</Response>"
  };
}

function clean(t) {
  return t.replace(/&/g, "and").replace(/[<>]/g, "");
}

function gather(prompt, url) {
  return '<Gather input="speech" action="' + url + '" method="POST" speechTimeout="auto" language="en-US">' +
    "<Say>" + clean(prompt) + "</Say></Gather>" +
    "<Say>I didn't hear anything. Goodbye.</Say><Hangup/>";
}

exports.handler = async (event) => {
  const url = "https://" + event.headers.host + "/.netlify/functions/call";
  const params = new URLSearchParams(event.body || "");
  const speech = params.get("SpeechResult");

  if (!speech) {
    return xml(gather("Hi! Which city do you want the weather for?", url));
  }

  try {
    const city = (await askClaude(
      "Reply with only the city name from the caller's words. If none, reply NONE.",
      speech
    )).trim();

    if (!city || city === "NONE") {
      return xml(gather("Sorry, I missed the city. Which city?", url));
    }

    const geo = await (await fetch(
      "https://geocoding-api.open-meteo.com/v1/search?count=1&name=" + encodeURIComponent(city)
    )).json();

    if (!geo.results || !geo.results.length) {
      return xml(gather("I couldn't find " + city + ". Try another city.", url));
    }

    const p = geo.results[0];
    const w = await (await fetch(
      "https://api.open-meteo.com/v1/forecast?latitude=" + p.latitude +
      "&longitude=" + p.longitude +
      "&current=temperature_2m,weather_code,wind_speed_10m" +
      "&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max" +
      "&timezone=auto&forecast_days=2"
    )).json();

    const answer = await askClaude(
      "You are a friendly phone weather assistant. In two short spoken sentences, give the current weather and today's high and low in Celsius, and mention rain or snow chances. No symbols, no lists.",
      "City: " + p.name + ", " + (p.country || "") + "\nData: " + JSON.stringify(w)
    );

    return xml(gather(answer + " Want another city?", url));
  } catch (e) {
    return xml("<Say>Sorry, something went wrong. Goodbye.</Say><Hangup/>");
  }
};
