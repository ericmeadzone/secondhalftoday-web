/**
 * Parse a minimal set of fields from an .eml (RFC 822) file for scam analysis.
 * Handles headers (Subject, From, Reply-To) and plain or multipart body.
 */

export interface ParsedEmail {
  body: string;
  subject?: string;
  fromAddress?: string;
  displayName?: string;
  replyTo?: string;
  attachmentNames?: string[];
}

function parseHeaderValue(header: string): string {
  return header
    .replace(/\r\n\s+/g, " ")
    .replace(/\n\s+/g, " ")
    .trim();
}

function parseFromHeader(from: string): { address?: string; displayName?: string } {
  const trimmed = from.trim();
  const match = trimmed.match(/^"?([^"<]*)"?\s*<([^>]+)>$/);
  if (match) {
    const displayName = match[1].trim().replace(/^"|"$/g, "");
    const address = match[2].trim();
    return { displayName: displayName || undefined, address };
  }
  if (trimmed.includes("@")) {
    return { address: trimmed };
  }
  return {};
}

function extractMultipartParts(raw: string, boundary: string): string[] {
  const parts: string[] = [];
  const boundaryLine = boundary.startsWith("--") ? boundary : `--${boundary}`;
  const sections = raw.split(new RegExp(`\\r?\\n${boundaryLine.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?:\\r?\\n|--)`, "g"));
  for (let i = 1; i < sections.length; i++) {
    const section = sections[i];
    if (section && !section.trim().startsWith("--")) {
      parts.push(section.trim());
    }
  }
  return parts;
}

function getHeaderBlock(part: string): { headers: Map<string, string>; bodyStart: number } {
  const headers = new Map<string, string>();
  const lines = part.split(/\r?\n/);
  let i = 0;
  let currentKey: string | null = null;
  let currentVal: string[] = [];

  for (; i < lines.length; i++) {
    const line = lines[i];
    if (line === "" || line === "\r") {
      i++;
      break;
    }
    const match = line.match(/^([\w-]+):\s*(.*)$/);
    if (match) {
      if (currentKey) headers.set(currentKey.toLowerCase(), parseHeaderValue(currentVal.join(" ")));
      currentKey = match[1];
      currentVal = [match[2]];
    } else if (currentKey && (line.startsWith(" ") || line.startsWith("\t"))) {
      currentVal.push(line.trim());
    }
  }
  if (currentKey) headers.set(currentKey.toLowerCase(), parseHeaderValue(currentVal.join(" ")));
  const blankIndex = part.indexOf("\n\n");
  const bodyStart = blankIndex >= 0 ? blankIndex + 2 : part.length;
  return { headers, bodyStart };
}

function decodeContentTransferEncoding(str: string, encoding: string): string {
  const enc = (encoding || "").toLowerCase();
  if (enc === "base64") {
    try {
      return Buffer.from(str.replace(/\s/g, ""), "base64").toString("utf-8");
    } catch {
      return str;
    }
  }
  if (enc === "quoted-printable") {
    return str
      .replace(/=\r?\n/g, "")
      .replace(/=([0-9A-F]{2})/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
  }
  return str;
}

function extractFilename(disposition: string): string | null {
  const match = disposition.match(/filename\s*=\s*(?:"([^"]*)"|([^;\s]+))/i);
  return match ? (match[1] ?? match[2]).trim() : null;
}

/**
 * Parse .eml file content and return body, subject, from, reply-to, and attachment names.
 */
export function parseEml(content: string): ParsedEmail {
  const text = content.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  const headerEnd = text.indexOf("\n\n");
  const headerBlock = headerEnd >= 0 ? text.slice(0, headerEnd) : text;
  const rest = headerEnd >= 0 ? text.slice(headerEnd + 2) : "";

  const { headers } = getHeaderBlock(headerBlock + "\n\n");
  const subject = headers.get("subject");
  const fromRaw = headers.get("from");
  const replyTo = headers.get("reply-to");
  const contentType = headers.get("content-type") || "";
  const { address: fromAddress, displayName } = fromRaw ? parseFromHeader(fromRaw) : {};

  const attachmentNames: string[] = [];

  let body = rest;

  if (contentType.toLowerCase().includes("multipart/")) {
    const boundaryMatch = contentType.match(/boundary\s*=\s*(?:"([^"]*)"|([^;\s]+))/i);
    const boundary = boundaryMatch ? (boundaryMatch[1] ?? boundaryMatch[2]).trim() : null;
    if (boundary) {
      const parts = extractMultipartParts("\n" + rest, boundary);
      let firstTextPlain = "";
      for (const part of parts) {
        const { headers: partHeaders, bodyStart } = getHeaderBlock(part + "\n\n");
        const partBody = part.slice(bodyStart).trim();
        const partContentType = (partHeaders.get("content-type") || "").toLowerCase();
        const disposition = partHeaders.get("content-disposition") || "";
        const transferEncoding = partHeaders.get("content-transfer-encoding") || "";

        const filename = extractFilename(disposition) || extractFilename(partContentType);
        if (filename) attachmentNames.push(filename);

        if (partContentType.includes("text/plain") && !firstTextPlain) {
          firstTextPlain = decodeContentTransferEncoding(partBody, transferEncoding);
        }
      }
      if (firstTextPlain) body = firstTextPlain;
    }
  } else {
    const { headers: restHeaders, bodyStart } = getHeaderBlock(rest.slice(0, 500) + "\n\n");
    const encoding = restHeaders.get("content-transfer-encoding");
    if (encoding && bodyStart < rest.length) {
      body = decodeContentTransferEncoding(rest.slice(bodyStart).trim(), encoding);
    }
  }

  body = body.trim().slice(0, 100_000);

  return {
    body: body || "(No body extracted)",
    subject,
    fromAddress,
    displayName,
    replyTo,
    attachmentNames: attachmentNames.length > 0 ? attachmentNames : undefined,
  };
}
