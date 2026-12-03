/*
  CLOUDFLARE PAGES FUNCTION: /api/subscribe

  The one way this site adds someone to IDA's EmailOctopus list. The email
  signup in the footer posts here. Copied from the Hop & Heritage site
  (hop-and-heritage-website, functions/api/subscribe.js) and changed only
  where Walk of Hearts differs: the tags, the EventOnly value, and no
  Turnstile check (a hidden honeypot field catches bots).

  WHY A LOOKUP FIRST
  A blind create-or-update would mark people who already get IDA's monthly
  newsletter as event-only, which quietly drops them from general sends.
  So we read the contact first and branch.

  THE RULES, IN PLAIN ENGLISH
    New contact
      - subscribed, with the name they gave
      - tagged "Walk of Hearts" and "Walk of Hearts 2027"
      - chose Walk of Hearts only -> EventOnly gets "Walk of Hearts"
      - chose everything          -> EventOnly left empty, Connection set
                                     to "Community Member"
    Existing contact
      - both tags added, never removed
      - chose Walk of Hearts only -> EventOnly is NOT touched. Someone
                                     already on the monthly newsletter must
                                     not be demoted by signing up here.
      - chose everything          -> EventOnly cleared, because they have
                                     now asked for everything
      - names filled only when blank, never overwritten
      - unsubscribed contacts are resubscribed, since they just opted in

  BEFORE THIS WORKS
    1. In EmailOctopus, the list's EventOnly field needs a choice named
       exactly "Walk of Hearts" (next to "Hop and Heritage").
    2. In Cloudflare Pages > walk-of-hearts > Settings > Environment
       variables, add for Production and Preview:
         - EMAILOCTOPUS_API_KEY   full key starting with "eo_"
         - EMAILOCTOPUS_LIST_ID   ID of IDA's list (same as Hop & Heritage)

  Local `astro dev` does NOT run this function. The form only works on a
  Cloudflare preview or the live site.
*/

const PROGRAM_TAG = "Walk of Hearts";
const YEAR_TAG = "Walk of Hearts 2027";
const EVENT_ONLY_FIELD = "EventOnly";
const EVENT_ONLY_VALUE = "Walk of Hearts";
const CONNECTION_FIELD = "Connection";
const DEFAULT_CONNECTION = "Community Member";

const GENERIC_ERROR =
  "Something went wrong on our end. Try again, or email info@downtownindependence.com and we'll add you.";

export async function onRequestPost(context) {
  const { request, env } = context;

  if (!env.EMAILOCTOPUS_API_KEY || !env.EMAILOCTOPUS_LIST_ID) {
    console.error("subscribe: missing EmailOctopus env vars");
    return json({ error: GENERIC_ERROR }, 500);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Invalid request." }, 400);
  }

  // Honeypot. Real people never fill this in; bots fill everything.
  if (String(body.website || "").trim()) {
    return json({ ok: true });
  }

  const email = String(body.email || "").trim().toLowerCase();
  const firstName = String(body.firstName || "").trim();
  const lastName = String(body.lastName || "").trim();
  const choice = String(body.choice || "").trim();

  if (!firstName) return json({ error: "Please add your first name." }, 400);
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return json({ error: "Please enter a valid email address." }, 400);
  }
  if (choice !== "woh_only" && choice !== "ida_all") {
    return json({ error: "Please choose what you'd like to hear about." }, 400);
  }

  const eo = emailOctopus(env);

  try {
    const existing = await eo.getContact(email);
    if (existing) {
      await updateExisting(eo, existing, { firstName, lastName, choice });
    } else {
      const created = await createNew(eo, { email, firstName, lastName, choice });
      // Someone else signed up with this email at the same moment.
      if (!created) {
        const raced = await eo.getContact(email);
        if (raced) await updateExisting(eo, raced, { firstName, lastName, choice });
      }
    }
    return json({ ok: true });
  } catch (err) {
    console.error("subscribe failed:", err && err.message);
    return json({ error: GENERIC_ERROR }, 500);
  }
}

async function createNew(eo, { email, firstName, lastName, choice }) {
  const fields = { FirstName: firstName };
  if (lastName) fields.LastName = lastName;

  if (choice === "woh_only") {
    fields[EVENT_ONLY_FIELD] = [EVENT_ONLY_VALUE];
  } else {
    fields[CONNECTION_FIELD] = [DEFAULT_CONNECTION];
  }

  return eo.createContact({
    email_address: email,
    fields,
    tags: [PROGRAM_TAG, YEAR_TAG],
    status: "subscribed",
  });
}

async function updateExisting(eo, contact, { firstName, lastName, choice }) {
  const current = contact.fields || {};
  const payload = { tags: { [PROGRAM_TAG]: true, [YEAR_TAG]: true } };
  const fields = {};

  if (!String(current.FirstName || "").trim() && firstName) fields.FirstName = firstName;
  if (!String(current.LastName || "").trim() && lastName) fields.LastName = lastName;

  if (choice === "ida_all") {
    // Opted into everything, so the event-only restriction goes.
    if (asArray(current[EVENT_ONLY_FIELD]).length) fields[EVENT_ONLY_FIELD] = [];
    if (!asArray(current[CONNECTION_FIELD]).length) fields[CONNECTION_FIELD] = [DEFAULT_CONNECTION];
  }
  // woh_only deliberately does nothing to EventOnly or Connection.

  if (Object.keys(fields).length) payload.fields = fields;
  if (String(contact.status || "").toLowerCase() === "unsubscribed") {
    payload.status = "subscribed";
  }

  try {
    await eo.updateContact(contact.id, payload);
  } catch (err) {
    // Resubscribing can be refused, for example after a spam complaint. The
    // tags still matter, so retry without the status change.
    if (payload.status) {
      console.error("subscribe: resubscribe refused, retrying without status");
      delete payload.status;
      await eo.updateContact(contact.id, payload);
    } else {
      throw err;
    }
  }
}

function emailOctopus(env) {
  const base = `https://api.emailoctopus.com/lists/${env.EMAILOCTOPUS_LIST_ID}`;
  const headers = {
    Authorization: `Bearer ${env.EMAILOCTOPUS_API_KEY}`,
    "Content-Type": "application/json",
  };

  return {
    async getContact(email) {
      const id = await md5Hex(email);
      const res = await fetch(`${base}/contacts/${id}`, { headers });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error(`lookup ${res.status} ${await safeText(res)}`);
      return res.json();
    },
    async createContact(payload) {
      const res = await fetch(`${base}/contacts`, {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
      });
      if (res.status === 409) return null;
      if (!res.ok) throw new Error(`create ${res.status} ${await safeText(res)}`);
      return res.json();
    },
    async updateContact(id, payload) {
      const res = await fetch(`${base}/contacts/${id}`, {
        method: "PUT",
        headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(`update ${res.status} ${await safeText(res)}`);
      return res.json();
    },
  };
}

function asArray(value) {
  if (Array.isArray(value)) return value.filter(Boolean);
  if (value === null || value === undefined || value === "") return [];
  return [value];
}

async function md5Hex(input) {
  const data = new TextEncoder().encode(input);
  const buffer = await crypto.subtle.digest("MD5", data);
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function safeText(res) {
  try {
    return await res.text();
  } catch {
    return "";
  }
}

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}
