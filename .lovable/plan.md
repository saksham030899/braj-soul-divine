# Contact submissions and story links

## User-facing changes
- Connect the existing contact form to a validated server submission that stores messages in a new `contact_messages` table, disables repeat submits while pending, preserves entered values on failure, and confirms success only after storage succeeds.
- Keep public access limited to submitting messages; restrict reading, status changes, and deletion to admins. Show saved messages newest-first in the existing Admin Messages tab.
- Reuse the three existing story pages in StorySlider as linked cards. Keep cards without matching published pages visible with a Coming Soon label. Preserve the carousel's layout and motion.
- Send a plain-text owner notification after a message is stored, addressed to the project owner's Lovable sign-in email.

## Implementation
- Add an additive Lovable Database migration with explicit grants, RLS, validated public insert access, and admin-only select/update/delete policies. Preserve all existing data.
- Add one public Edge Function that validates input, writes using server credentials, and calls `notifyOwner` using the stored row ID for idempotency; add a hidden honeypot so automated submissions are stored but not emailed.
- Update Contact.tsx to call that function and maintain the existing visual layout and field validation, with pending/error states.
- Update the existing Admin Messages tab to read and manage database contact messages using the existing authenticated admin access; retain legacy browser-stored messages.
- Update StorySlider.tsx to use the exact available story titles/summaries and their existing `/stories/:slug` paths; mark nonmatching stories Coming Soon.

## Technical details
- Keep the new Edge Function public at the function gateway, but validate all fields server-side; its database write uses the service role. RLS still permits public insert-only access and keeps all message reads and management admin-only.
- Do not change auth providers, chatbot, payments, Yatra Planner, page layout, article content, or images.
