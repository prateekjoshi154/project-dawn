# Contact Form Email Setup

The website contact form is ready. It sends each enquiry to `dawncares@dawnclothing.in` and sets the customer's email as **Reply-To**.

## Why this setup

- Shopify handles order and shipping notifications separately.
- Resend handles only messages sent from the public contact form.
- The sender uses `website@forms.dawnclothing.in`, a dedicated subdomain, so existing Zoho mail records for `dawnclothing.in` remain untouched.
- Cloudflare Email Routing is not used for this: it forwards incoming mail only and would require changing root-domain MX records.

## One-time configuration

1. Create or sign in to a Resend account.
2. Add the sending domain `forms.dawnclothing.in` in Resend.
3. In Cloudflare DNS, add the SPF and DKIM DNS records shown by Resend exactly as provided. Do not edit the existing Zoho records on `dawnclothing.in`.
4. Wait until Resend marks `forms.dawnclothing.in` as verified.
5. Create a Resend API key restricted to sending email.
6. Add it to the deployed Worker as the `RESEND_API_KEY` secret. Never place it in source code or Shopify.
7. Deploy, submit the contact form using an address you control, and reply to the received message to confirm it goes to the customer.

## Shopify email is separate

Set `dawncares@dawnclothing.in` as the confirmed sender email in **Shopify admin → Settings → Notifications**. Shopify then sends the automatic order, payment, shipping, cancellation and refund messages to the email the customer enters during checkout.
