declare module 'is-base64' {
  export default (v: string, opt?: {
    // returns true for empty string
    // default true
    allowEmpty?: boolean
    // returns true for valid strings with optional mime
    // default false
    allowMime?: boolean
    // returns true for valid strings with mime
    // default false
    mimeRequired?: boolean
    // returns true for valid strings with valid padding
    // default true
    paddingRequired?: boolean
  }) => boolean
}
