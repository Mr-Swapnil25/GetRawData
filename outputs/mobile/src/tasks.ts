import { Ajv2020, type ErrorObject } from 'ajv/dist/2020.js';
import practiceExample from '../public/examples/practice-v1.json' with { type: 'json' };
import strictExample from '../public/examples/strict-v1.json' with { type: 'json' };
import type { Profile, Task } from './model';

export const MAX_SPEC_BYTES = 128 * 1024;
const MAX_PRACTICE_MS = 60_000;
const utf8 = new TextEncoder();
const rubric = {
  hands_visible: 'Keep both hands in frame.',
  task_complete: 'Show the complete activity from start to finish.',
  privacy_clear: 'Keep faces, personal details and private material out of view.',
};
type RubricId = keyof typeof rubric;
export const countryCodes = ('AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW').split(' ');

// ISO 4217 List One, with numeric minor-unit exponents from the SIX maintenance agency.
const currencyUnits: Record<string, number> = {};
for (const [digits, codes] of [
  'BIF CLP DJF GNF ISK JPY KMF KRW PYG RWF UGX UYI VND VUV XAF XOF XPF',
  '',
  'AED AFN ALL AMD AOA ARS AUD AWG AZN BAM BBD BDT BMD BND BOB BOV BRL BSD BTN BWP BYN BZD CAD CDF CHE CHF CHW CNY COP COU CRC CUP CVE CZK DKK DOP DZD EGP ERN ETB EUR FJD FKP GBP GEL GHS GIP GMD GTQ GYD HKD HNL HTG HUF IDR ILS INR IRR JMD KES KGS KHR KPW KYD KZT LAK LBP LKR LRD LSL MAD MDL MGA MKD MMK MNT MOP MRU MUR MVR MWK MXN MXV MYR MZN NAD NGN NIO NOK NPR NZD PAB PEN PGK PHP PKR PLN QAR RON RSD RUB SAR SBD SCR SDG SEK SGD SHP SLE SOS SRD SSP STN SVC SYP SZL THB TJS TMT TOP TRY TTD TWD TZS UAH USD USN UYU UZS VED VES WST XAD XCD XCG YER ZAR ZMW ZWG',
  'BHD IQD JOD KWD LYD OMR TND',
  'CLF UYW',
].entries()) {
  for (const code of codes.split(' ').filter(Boolean)) currencyUnits[code] = digits;
}

type Bounds = { minMs: number; maxMs: number };
type Qualification = { minDurationMs: number; maxDurationMs: number; required?: boolean };
interface BaseTemplate {
  key: string; title: string; instructions: string[]; countries: string[]; duration: Bounds;
  consentVersion: string; qualification?: Qualification | null; reviewRubric: RubricId[];
}
interface PracticeTemplate extends BaseTemplate {
  description: string; category: string; profiles: (Profile & { id: string })[];
}
interface StrictProfile {
  id: string; displayWidth: number; displayHeight: number; fpsTarget: number; fpsMin: number;
  fpsMax: number; maxFrameGapMs: number; targetBitrateBps: number;
}
interface StrictTemplate extends BaseTemplate {
  profiles: StrictProfile[]; imu: {streams: string[]; targetHz: number; minHzPerStream: number; maxGapMs: number; maxSyncErrorMs: number};
  targetApprovedCount: number; compensation: { currency: string; minorUnits: number };
}
interface FileSpec<T> { clientSpecId: string; revision: number; tasks: T[] }
export interface ImportedSpec { id: string; canonical: string; tasks: Task[] }

const ajv = new Ajv2020({ strict: true, ownProperties: true, allErrors: false });
ajv.addKeyword({ keyword: 'utf8Bytes', type: 'string', schemaType: 'number',
  validate: (limit: number, text: string) => utf8.encode(text).length <= limit });
const string = (bytes: number) => ({ type: 'string', minLength: 1, maxLength: bytes, pattern: '\\S', utf8Bytes: bytes });
const integer = (minimum = 1, maximum = Number.MAX_SAFE_INTEGER) => ({ type: 'integer', minimum, maximum });
const positive = { type: 'number', exclusiveMinimum: 0 };
const object = (properties: Record<string, object>, optional: string[] = []) => ({
  type: 'object', properties, required: Object.keys(properties).filter(key => !optional.includes(key)), additionalProperties: false,
});
const list = (items: object, maxItems: number, minItems = 1, uniqueItems = false) =>
  ({ type: 'array', minItems, maxItems, uniqueItems, items });
const baseProperties = {
  key: string(96), title: string(160), instructions: list(string(1024), 32),
  consentVersion: string(96), reviewRubric: list({ enum: Object.keys(rubric) }, 3, 1, true),
};
const strictTask = object({
  ...baseProperties, countries: list({ enum: countryCodes }, 249, 1, true), targetApprovedCount: integer(),
  qualification: object({ required: { type: 'boolean' }, minDurationMs: integer(), maxDurationMs: integer() }),
  duration: object({ minMs: integer(), maxMs: integer() }),
  profiles: list(object({
    id: string(96), lens: { const: 'rear_wide' }, displayWidth: integer(), displayHeight: integer(),
    orientation: { const: 'landscape' }, codec: { const: 'h264' }, container: { const: 'mp4' },
    audio: { const: false }, fpsTarget: positive, fpsMin: positive, fpsMax: positive,
    maxFrameGapMs: positive, targetBitrateBps: positive,
  }), 8),
  imu: object({
    streams: list({ enum: ['accelerometer', 'gyroscope'] }, 2, 2, true), targetHz: positive,
    minHzPerStream: positive, maxGapMs: positive, maxSyncErrorMs: positive,
  }),
  compensation: object({ currency: { enum: Object.keys(currencyUnits) }, minorUnits: integer(0), basis: { const: 'approved_production_recording' } }),
});
const practiceMs = integer(1, MAX_PRACTICE_MS);
const practiceTask = object({
  ...baseProperties, description: string(1024), category: string(96),
  countries: list({ enum: countryCodes }, 249, 0, true),
  duration: object({ minMs: practiceMs, maxMs: practiceMs }),
  qualification: { anyOf: [{ type: 'null' }, object({ minDurationMs: practiceMs, maxDurationMs: practiceMs })] },
  profiles: list(object({
    id: string(96), width: integer(1, 8192), height: integer(1, 8192), fps: { ...positive, maximum: 240 },
    facing: { const: 'environment' }, orientation: { enum: ['landscape', 'portrait', 'any'] },
    mimeTypes: list({ enum: ['video/mp4', 'video/mp4;codecs=avc1', 'video/webm', 'video/webm;codecs=vp8', 'video/webm;codecs=vp9'] }, 5, 1, true),
  }), 8),
}, ['qualification']);
const specSchema = (version: number | string, taskSchema: object) => object({
  schemaVersion: { const: version }, clientSpecId: string(96), revision: integer(), tasks: list(taskSchema, 64),
});
const validStrict = ajv.compile<FileSpec<StrictTemplate>>(specSchema(1, strictTask));
const validPractice = ajv.compile<FileSpec<PracticeTemplate>>(specSchema('practice-1', practiceTask));

function schemaProblem(error: ErrorObject, data: unknown): Error {
  let path = error.instancePath;
  if (error.keyword === 'required') path += '/' + error.params.missingProperty;
  if (error.keyword === 'additionalProperties') path += '/' + error.params.additionalProperty;
  let key: unknown;
  const taskIndex = /^\/tasks\/(\d+)/.exec(path);
  if (taskIndex && data && typeof data === 'object' && 'tasks' in data && Array.isArray(data.tasks)) {
    key = data.tasks[Number(taskIndex[1])]?.key;
  }
  const taskName = typeof key === 'string' ? ' [' + key.slice(0, 96) + ']' : '';
  let message = error.message;
  if (error.keyword === 'additionalProperties') message = 'unknown field';
  if (error.keyword === 'utf8Bytes') message = 'text exceeds its UTF-8 byte limit';
  return new Error((path || '/') + taskName + ' — ' + message);
}

function fail(path: string, detail: string): never { throw new Error(path + ' — ' + detail); }

function assertDistinct(values: string[], path: string, field: string) {
  const seen = new Set<string>();
  values.forEach((value, index) => {
    if (seen.has(value)) fail(path + '/' + index + '/' + field, 'duplicate ' + field + ' “' + value + '”');
    seen.add(value);
  });
}

function canonicalJson(data: unknown): string {
  return JSON.stringify(data, (_key, value) => {
    if (value === null || typeof value !== 'object' || Array.isArray(value)) return value;
    return Object.fromEntries(Object.keys(value).sort().map(key => [key, value[key]]));
  });
}

function project<T extends PracticeTemplate | StrictTemplate>(spec: FileSpec<T>, mode: Task['mode']): Task[] {
  assertDistinct(spec.tasks.map(task => task.key), '/tasks', 'key');
  return spec.tasks.map((raw, index) => {
    const path = '/tasks/' + index;
    const taskError = (suffix: string, message: string) => fail(path + suffix + ' [' + raw.key + ']', message);
    if (raw.duration.minMs > raw.duration.maxMs) taskError('/duration/maxMs', 'maximum is below minimum');
    const range = raw.qualification;
    if (range && range.minDurationMs > range.maxDurationMs) taskError('/qualification/maxDurationMs', 'maximum is below minimum');
    assertDistinct(raw.profiles.map(profile => profile.id), path + '/profiles', 'id');
    const common = {
      id: JSON.stringify([spec.clientSpecId, spec.revision, raw.key]), specId: spec.clientSpecId,
      revision: spec.revision, key: raw.key, mode, title: raw.title, instructions: raw.instructions,
      countries: raw.countries, consentVersion: raw.consentVersion, criteria: raw.reviewRubric.map(id => rubric[id]),
      ...raw.duration, qualification: range && range.required !== false
        ? { minMs: range.minDurationMs, maxMs: range.maxDurationMs } : null,
    };
    if ('imu' in raw) {
      const { imu, compensation } = raw;
      if (imu.minHzPerStream > imu.targetHz) taskError('/imu/minHzPerStream', 'minimum exceeds target Hz');
      const profiles: Profile[] = raw.profiles.map((profile, n) => {
        if (profile.displayWidth <= profile.displayHeight) taskError('/profiles/' + n + '/displayWidth', 'landscape width must exceed height');
        if (profile.fpsMin > profile.fpsTarget || profile.fpsTarget > profile.fpsMax) {
          taskError('/profiles/' + n + '/fpsTarget', 'target FPS is outside the profile range');
        }
        return { width: profile.displayWidth, height: profile.displayHeight, fps: profile.fpsTarget,
          orientation: 'landscape', facing: 'environment', mimeTypes: ['video/mp4;codecs=avc1'] };
      });
      const digits = currencyUnits[compensation.currency];
      const amount = String(compensation.minorUnits).padStart(digits + 1, '0');
      const majorAmount = digits ? amount.slice(0, -digits) + '.' + amount.slice(-digits) : amount;
      return { ...common, profiles, category: 'Motion capture', description: 'Strict video and synchronized motion capture.',
        compensation: compensation.currency + ' ' + majorAmount + ' per approved production recording',
        sensorSummary: imu.streams.join(' + ') + ' at ' + imu.targetHz + ' Hz target · ≤' + imu.maxSyncErrorMs + ' ms synchronization error',
      };
    }
    raw.profiles.forEach((p, n) => {
      if ((p.orientation === 'landscape' && p.width <= p.height) || (p.orientation === 'portrait' && p.height <= p.width)) {
        taskError('/profiles/' + n + '/orientation', 'orientation conflicts with declared dimensions');
      }
    });
    return { ...common, category: raw.category, description: raw.description, profiles: raw.profiles,
      compensation: 'Unpaid practice', sensorSummary: 'Video only · No motion sensors' };
  });
}

export function parseSpec(text: string): ImportedSpec {
  if (text.length > MAX_SPEC_BYTES || utf8.encode(text).length > MAX_SPEC_BYTES) fail('/', 'file exceeds the 128 KiB limit');
  let data: unknown;
  try { data = JSON.parse(text); } catch { fail('/', 'invalid JSON; check quotes, commas and brackets'); }
  const version = data && typeof data === 'object' && 'schemaVersion' in data ? data.schemaVersion : undefined;
  if (version === 1) {
    if (!validStrict(data)) throw schemaProblem(validStrict.errors![0], data);
    return { id: JSON.stringify([data.clientSpecId, data.revision]), canonical: canonicalJson(data), tasks: project(data, 'strict') };
  }
  if (version === 'practice-1') {
    if (!validPractice(data)) throw schemaProblem(validPractice.errors![0], data);
    return { id: JSON.stringify([data.clientSpecId, data.revision]), canonical: canonicalJson(data), tasks: project(data, 'practice') };
  }
  return fail('/schemaVersion', 'choose 1 for strict capture or "practice-1" for video-only practice');
}

export const builtInSpecs = [practiceExample, strictExample].map(example => parseSpec(JSON.stringify(example)));
export const builtInTasks = builtInSpecs.flatMap(spec => spec.tasks);
