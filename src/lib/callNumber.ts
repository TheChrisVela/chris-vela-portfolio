export type CallNumberDrawer = 'CAT' | 'LOOP' | 'STK' | 'REC';

export interface FormatCallNumberOptions {
  drawer: CallNumberDrawer;
  isoDate: string;
  code: string;
  includeDay?: boolean;
}

export interface CallNumberMetadata {
  callNumber: string;
  anchorId: string;
  drawer: CallNumberDrawer;
  drawerLabel: string;
  datePart: string;
  isoDate: string;
  unixEpoch: number;
  code: string;
  tooltip: string;
}

export const CALL_NUMBER_REGEX =
  /^(CAT|LOOP|STK|REC) (\d{4})\.(0[1-9]|1[0-2])(?:\.(0[1-9]|[12]\d|3[01]))? \.([A-Z0-9-]{2,12})$/;

const DRAWER_LABELS: Record<CallNumberDrawer, string> = {
  CAT: 'Resume Catalog',
  LOOP: 'System Loop',
  STK: 'The Stacks',
  REC: 'Borrower Record',
};

const ISO_DATE_INPUT_REGEX = /^(\d{4})-(0[1-9]|1[0-2])(?:-(\d{2}))?$/;
const CODE_REGEX = /^[A-Z0-9-]{2,12}$/;

function assertValidUtcDate(year: number, month: number, day: number): number {
  const utcMs = Date.UTC(year, month - 1, day, 0, 0, 0, 0);
  const check = new Date(utcMs);
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    throw new Error(
      `Invalid calendar date: ${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    );
  }
  return Math.floor(utcMs / 1000);
}

/**
 * Formats a deterministic library catalog call number:
 * `<DRAWER> <YYYY.MM[.DD]> .<CODE>`
 */
export function formatCallNumber(options: FormatCallNumberOptions): string {
  const { drawer, isoDate, code, includeDay } = options;

  if (!(drawer in DRAWER_LABELS)) {
    throw new Error(`Unsupported call number drawer: "${String(drawer)}"`);
  }

  if (!CODE_REGEX.test(code)) {
    throw new Error(
      `Invalid call number code "${code}": must match /^[A-Z0-9-]{2,12}$/`
    );
  }

  const dateMatch = ISO_DATE_INPUT_REGEX.exec(isoDate);
  if (!dateMatch) {
    throw new Error(
      `Invalid ISO date "${isoDate}": expected YYYY-MM or YYYY-MM-DD`
    );
  }

  const year = Number(dateMatch[1]);
  const month = Number(dateMatch[2]);
  const dayStr = dateMatch[3];
  const day = dayStr ? Number(dayStr) : 1;

  assertValidUtcDate(year, month, day);

  const shouldIncludeDay =
    includeDay !== undefined ? includeDay : drawer !== 'LOOP' && Boolean(dayStr);

  if (shouldIncludeDay && !dayStr) {
    throw new Error(
      `Cannot include day segment for "${isoDate}" when day is omitted`
    );
  }

  const yyyy = String(year).padStart(4, '0');
  const mm = String(month).padStart(2, '0');
  const datePart = shouldIncludeDay
    ? `${yyyy}.${mm}.${dayStr}`
    : `${yyyy}.${mm}`;

  return `${drawer} ${datePart} .${code}`;
}

/**
 * Parses and validates a canonical call number string and computes its
 * deterministic ISO-8601 date, UTC Unix epoch, HTML anchor ID, and archival tooltip.
 */
export function parseCallNumber(callNumber: string): CallNumberMetadata {
  const match = CALL_NUMBER_REGEX.exec(callNumber);
  if (!match) {
    throw new Error(`Invalid call number format: "${callNumber}"`);
  }

  const drawer = match[1] as CallNumberDrawer;
  const yearStr = match[2];
  const monthStr = match[3];
  const dayStr = match[4];
  const code = match[5];

  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = dayStr ? Number(dayStr) : 1;

  const unixEpoch = assertValidUtcDate(year, month, day);
  const normalizedDay = String(day).padStart(2, '0');
  const isoDate = `${yearStr}-${monthStr}-${normalizedDay}`;
  const datePart = dayStr
    ? `${yearStr}.${monthStr}.${dayStr}`
    : `${yearStr}.${monthStr}`;
  const anchorId = `${drawer.toLowerCase()}-${datePart.replace(/\./g, '-')}-${code.toLowerCase()}`;
  const drawerLabel = DRAWER_LABELS[drawer];
  const tooltip = `${drawerLabel} · ISO ${isoDate} · UTC Unix ${unixEpoch}`;

  return {
    callNumber,
    anchorId,
    drawer,
    drawerLabel,
    datePart,
    isoDate,
    unixEpoch,
    code,
    tooltip,
  };
}

/**
 * Formats and returns full deterministic call number metadata in one call.
 */
export function buildCallNumberMetadata(
  options: FormatCallNumberOptions
): CallNumberMetadata {
  return parseCallNumber(formatCallNumber(options));
}
