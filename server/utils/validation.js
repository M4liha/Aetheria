// Shared input checks

import HttpError from './HttpError.js';

// Body must be a JSON object, else 400
export function requireObject(body) {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    throw new HttpError(400, 'Body must be a JSON object.');
  }
  return body;
}

// Text field: required + length restrictions
export function text(errors, field, value, { min = 1, max = 2000, required = false } = {}) {
  if (value === undefined || value === null || value === '') {
    if (required) errors[field] = 'Required.';
    return null;
  }
  if (typeof value !== 'string') {
    errors[field] = 'Must be text.';
    return null;
  }
  const clean = value.trim();
  if (required && clean === '') {
    errors[field] = 'Required.';
    return null;
  }
  if (clean.length < min) {
    errors[field] = `At least ${min} characters.`;
    return null;
  }
  if (clean.length > max) {
    errors[field] = `At most ${max} characters.`;
    return null;
  }
  return clean;
}

// Throw 422 with all bad fields
export function throwIfErrors(errors) {
  if (Object.keys(errors).length > 0) {
    throw new HttpError(422, 'Some fields are invalid.', errors);
  }
}

// Whole number + range
export function integer(errors, field, value, { min = -Infinity, max = Infinity, required = false } = {}) {
  if (value === undefined || value === null || value === '') {
    if (required) errors[field] = 'Required.';
    return null;
  }
  const n = Number(value);
  if (!Number.isInteger(n)) {
    errors[field] = 'Must be a whole number.';
    return null;
  }
  if (n < min) {
    errors[field] = `Must be ${min} or more.`;
    return null;
  }
  if (n > max) {
    errors[field] = `Must be ${max} or less.`;
    return null;
  }
  return n;
}

// Value must be in the list (enum)
export function oneOf(errors, field, value, allowed, { required = false } = {}) {
  if (value === undefined || value === null || value === '') {
    if (required) errors[field] = 'Required.';
    return undefined;
  }
  if (!allowed.includes(value)) {
    errors[field] = `Allowed: ${allowed.join(', ')}.`;
    return undefined;
  }
  return value;
}

// List of short texts (tags)
export function textList(errors, field, value, { maxItems = 10, maxLength = 30 } = {}) {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value)) {
    errors[field] = 'Must be a list.';
    return [];
  }
  if (value.length > maxItems) {
    errors[field] = `At most ${maxItems} items.`;
    return [];
  }
  const clean = [];
  for (const item of value) {
    if (typeof item !== 'string' || item.trim() === '') {
      errors[field] = 'Each item must be non-empty text.';
      return [];
    }
    if (item.trim().length > maxLength) {
      errors[field] = `Each item: at most ${maxLength} characters.`;
      return [];
    }
    clean.push(item.trim());
  }
  return clean;
}

// Full http(s) link
export function url(errors, field, value, { required = true } = {}) {
  if (value === undefined || value === null || value === '') {
    if (required) errors[field] = 'Required.';
    return null;
  }
  try {
    const link = new URL(value);
    if (link.protocol !== 'http:' && link.protocol !== 'https:') throw new Error();
    return link.href;
  } catch {
    errors[field] = 'Must be a full link (https://...).';
    return null;
  }
}

// Bad id in URL = 404
export function idFromUrl(value, message = 'Not found.') {
  const n = Number(value);
  if (!Number.isInteger(n) || n < 1) {
    throw new HttpError(404, message);
  }
  return n;
}

// Image link: empty (= default image) or a file from OUR Supabase Storage
export function imageUrl(errors, field, value) {
  const link = url(errors, field, value, { required: false });
  if (link && !link.startsWith(`${process.env.SUPABASE_URL}/storage/v1/object/public/`)) {
    errors[field] = 'Must be an image uploaded to Aetheria.';
    return null;
  }
  return link;
}