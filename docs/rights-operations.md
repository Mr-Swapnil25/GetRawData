# Handling privacy requests

The hosted website uses the D1 binding `DB`. Its `privacy_requests` table holds the supplied email address, requested action and time of first receipt. Its composite primary key coalesces duplicate pending requests. There is no public listing, email lookup, status-by-email endpoint, or automatic data deletion. The frontend fetches a same-origin service availability flag. JavaScript-free native submissions also work.

## Operator workflow

1. Assign one person to review the private table regularly in the site's owner-only database tools. Look at open requests in order of receipt. This inbox does not send an operator notification. On a standalone installation that uses the email fallback, check the configured inbox and Formspree dashboard instead.
2. Use the original correspondence or verify control of the relevant address before disclosing, correcting or erasing records. Request only what is necessary to locate the enquiry. Never disclose other participants' records. Handle requests involving field recordings through the applicable verified project contact.
3. For an unsubscribe request, stop optional outreach to that address. Apply the preference in any actual sending system before closing the item. If continued suppression is needed, retain only the minimal contact preference in that system and restrict access. Deletion of a pending request by itself does not suppress messages.
4. For a deletion request, check the actual inbox, any Formspree submission history and any private working copies. Remove eligible copies and explain any unavoidable retention to the requester. Confirm completion or explain the outcome using the verified channel.
5. Remove the pending D1 row after resolution. Use a private, parameterised statement matching both email and request type. A remaining row represents open work. Limit dashboard access and never export the queue into public reports.

The Site deploy packager places immutable Drizzle SQL, snapshot and journal under `dist/.openai/drizzle/`. Sites applies the schema before deploying the Worker. For a separate Cloudflare project, provision a private D1 database as `DB` and apply `drizzle/0000_privacy_requests.sql` to that database once. The shipped standalone Node preview has no D1 binding. A configured Formspree destination provides an alternative there. When neither delivery method is configured the form reports unavailability and offers replying to existing correspondence. A configured but failing D1 never silently transfers the request to Formspree.

For an owner-approved launch smoke test, use an address the operator controls. Check that the submitted request is visible only in private owner tools, follow the handling workflow, then remove the test row.
