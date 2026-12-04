const dns = require("dns").promises;
const net = require("net");

const isPrivateIp = (ip) => {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split(".").map(Number);
    return (
      a === 10 || a === 127 || a === 0 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168)
    );
  }
  const v6 = ip.toLowerCase();
  return v6 === "::1" || v6.startsWith("fc") || v6.startsWith("fd") || v6.startsWith("fe80");
};

const fail = (msg) => {
  const e = new Error(msg);
  e.statusCode = 400;
  return e;
};

// Returns a normalised URL, or throws a 400 error if it is not a safe public http(s) URL
module.exports = async function validateUrl(raw) {
  let parsed;
  try {
    parsed = new URL(raw);
  } catch {
    throw fail("Please enter a valid URL, e.g. https://example.com");
  }
  if (!["http:", "https:"].includes(parsed.protocol)) {
    throw fail("Only http and https URLs can be scraped");
  }
  let address;
  try {
    ({ address } = await dns.lookup(parsed.hostname));
  } catch {
    throw fail("Could not resolve that website. Check the address and try again");
  }
  if (isPrivateIp(address)) throw fail("Scraping private or local addresses is not allowed");
  return parsed.href;
};
