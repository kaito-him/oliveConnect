/**
 * Structured error returned by the OliveConnect API.
 */
export class ApiError extends Error {
  /**
   * @param {number} status    HTTP status code
   * @param {string} code      Machine-readable error code
   * @param {string} message   French user-facing message
   * @param {string[]} details Optional detail lines
   */
  constructor(status, code, message, details = []) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}
