/** Error with an HTTP status and a stable code the browser can localize. */
class ApiError extends Error {
  constructor(status, code, message) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
  }
}

export { ApiError }
