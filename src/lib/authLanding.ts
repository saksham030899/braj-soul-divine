// Import before the client. Supabase consumes the fragment during initialization.
// Release the original URL (which may contain tokens) after its single use.
let landing: URL | undefined = new URL(window.location.href);

export function takeAuthLanding() {
  const url = landing ?? new URL(window.location.href);
  landing = undefined;
  return url;
}
