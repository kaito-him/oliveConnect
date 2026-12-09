import { tokenStore } from './tokenStore.js';
import { parseXml, childText, childList } from './xml.js';
import { ApiError } from '../models/ApiError.js';

const BASE = '/api';

function headers(hasBody = false) {
  const h = {
    Accept: 'application/xml',
  };
  if (hasBody) {
    h['Content-Type'] = 'application/xml';
  }
  const token = tokenStore.get();
  if (token) {
    h['Authorization'] = `Bearer ${token}`;
  }
  return h;
}

async function handleResponse(res) {
  if (res.status === 204) return null;

  const text = await res.text();

  if (!res.ok) {
    let code = String(res.status);
    let message = `Erreur HTTP ${res.status}`;
    let details = [];

    if (text) {
      try {
        const doc = parseXml(text);
        const root = doc.documentElement;
        const errorEl = root.tagName === 'error' ? root : root.querySelector('error');
        if (errorEl) {
          code = childText(errorEl, 'code') || code;
          message = childText(errorEl, 'message') || message;
          details = childList(errorEl, 'details', 'detail');
        }
      } catch {
        // non-XML error body — keep defaults
      }
    }

    if (res.status === 401) {
      window.dispatchEvent(new CustomEvent('oliveconnect:unauthorized'));
    }

    throw new ApiError(res.status, code, message, details);
  }

  if (!text) return null;

  const doc = parseXml(text);
  return doc.documentElement;
}

async function request(method, path, xmlBody) {
  const hasBody = xmlBody != null;
  const res = await fetch(BASE + path, {
    method,
    headers: headers(hasBody),
    body: hasBody ? xmlBody : undefined,
  });
  return handleResponse(res);
}

export const http = {
  get(path) {
    return request('GET', path, null);
  },
  post(path, xmlBody) {
    return request('POST', path, xmlBody);
  },
  put(path, xmlBody) {
    return request('PUT', path, xmlBody);
  },
  delete(path, xmlBody) {
    return request('DELETE', path, xmlBody ?? null);
  },
  /** Fetches raw XML text (for downloads). */
  async getText(path) {
    const res = await fetch(BASE + path, {
      method: 'GET',
      headers: headers(false),
    });
    if (!res.ok) {
      await handleResponse(res); // throws ApiError
    }
    return res.text();
  },
};
