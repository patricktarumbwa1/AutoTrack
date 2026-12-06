import { AppError } from './AppError.js';

// A missing or non-object request body is treated as empty.
const asObject = (body) => (body !== null && typeof body === 'object' ? body : {});

// Returns only the named fields, each guaranteed to be a non-empty string.
// Objects such as { $ne: null } are rejected here, before any query is built.
export function requireStrings(body, fields) {
  const source = asObject(body);
  const result = {};
  for (const field of fields) {
    const value = source[field];
    if (typeof value !== 'string' || value.trim() === '') {
      throw new AppError(`${field} is required and must be a non-empty string`, 400);
    }
    result[field] = value;
  }
  return result;
}

// Rejects any key outside the allow-list, which also blocks `$`-prefixed operator keys.
export function rejectUnknownKeys(body, allowed) {
  const source = asObject(body);
  for (const key of Object.keys(source)) {
    if (!allowed.includes(key)) {
      throw new AppError(`Unknown field: ${key}`, 400);
    }
  }
}

// Returns the named fields that are present, each guaranteed to be a non-empty string.
// At least one field must be present.
export function optionalStrings(body, fields) {
  const source = asObject(body);
  const present = fields.filter((field) => source[field] !== undefined);
  if (present.length === 0) {
    throw new AppError(`At least one of ${fields.join(', ')} is required`, 400);
  }
  return requireStrings(source, present);
}
