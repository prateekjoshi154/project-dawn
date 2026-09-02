export const legalDetails = {
  brand: "DAWN CLOTHING",
  proprietor: "Kajal Joshi",
  address: "Sarvottam Complex Road Adarsh Nagar, Udaipur, Rajasthan, 313002, India",
  supportEmail: "dawncares@dawnclothing.in",
  supportPhone: "+91 63765 67432",
  supportHours: "Monday–Friday, 10 AM–5 PM IST",
  grievanceName: "Prateek Joshi",
  grievanceDesignation: "Lead Head",
  effectiveDate: "14 August 2026",
} as const;

export const policies = {
  privacy: {
    title: "Privacy policy",
    intro: "This policy explains how DAWN CLOTHING collects and uses personal information when you browse, contact us or place an order.",
    sections: [
      { heading: "Information we collect", body: "We collect the information needed to run the store and support you: your name, contact details, delivery address, order details, support messages and basic device or usage information. Payment details are handled by Shopify and the payment provider shown at checkout; DAWN does not store full card, UPI or banking credentials." },
      { heading: "How we use it", body: "We use your information to process and deliver orders, provide support, handle exchanges or refunds, prevent fraud, improve the store and meet legal or accounting obligations. We only send marketing where permitted, and you can opt out at any time." },
      { heading: "Service partners", body: "Shopify, Cloudflare, Razorpay, our fulfilment partners and delivery carriers may process the information needed to provide their part of the service. We do not sell personal information." },
      { heading: "Cookies, security & retention", body: "Essential cookies help the bag, checkout and store security work. We use reasonable safeguards and keep information only as long as needed for orders, support, fraud prevention, accounting or law. No internet service can guarantee absolute security." },
      { heading: "Your choices", body: "You may contact us to request access to, correction of or deletion of eligible personal information, or to raise a privacy concern. We may retain limited information where required for an order, fraud prevention, accounting or law." },
      { heading: "Contact", body: "For privacy questions, email dawncares@dawnclothing.in. This policy may change as our services or legal requirements change; the current version will always show its effective date." },
    ],
  },
  terms: {
    title: "Terms & conditions",
    intro: "These terms apply to use of dawnclothing.in and purchases from DAWN CLOTHING. They work alongside our Privacy Policy and Return / Exchange Policy.",
    sections: [
      { heading: "Orders and availability", body: "Products are subject to availability. Adding a product to your bag does not reserve it. We may cancel an order where payment fails, stock is unavailable, details are incorrect, fraud is suspected or a material listing error occurs. Any paid order cancelled by DAWN will be refunded to the original payment method." },
      { heading: "Product information", body: "We aim to show colours, images, measurements and product details accurately. Screen settings, lighting, garment washes and reasonable manufacturing tolerances can create small differences. Please review the product page and size guide before ordering." },
      { heading: "Prices and payment", body: "The price, discounts and applicable taxes shown at checkout apply to your order. Standard shipping within India is free. Payments are processed securely by Shopify and the payment provider selected at checkout." },
      { heading: "Store use", body: "Please do not misuse the store, interfere with its security, submit fraudulent information or copy DAWN artwork, photographs, copy or branding without permission." },
      { heading: "Third-party services", body: "Shopify, payment providers and delivery partners provide parts of the shopping experience under their own terms and privacy practices. DAWN remains responsible for obligations that applicable law does not allow us to exclude." },
      { heading: "Governing law", body: "These terms are governed by the laws of India. Nothing in them limits any consumer right that cannot legally be limited. For help or a concern, email dawncares@dawnclothing.in first so we can try to resolve it quickly." },
    ],
  },
  returnExchange: {
    title: "Return / Exchange policy",
    intro: "DAWN offers exchange or replacement support, not routine returns for change of mind. Nothing here limits a remedy available to you under applicable law.",
    sections: [
      { heading: "Exchange requests", body: "For a size exchange, email dawncares@dawnclothing.in within 7 calendar days of delivery with your order number, requested size and clear item photographs. The item must be unworn except for a brief indoor fit check, unwashed, unaltered and returned with original tags and packaging. One voluntary size exchange per eligible item is subject to stock and inspection. You pay the trackable return courier; after approval, DAWN pays for one replacement shipment within India." },
      { heading: "Wrong, damaged or defective item", body: "If we sent the wrong item or your order arrives damaged, defective or materially different from its description, contact us promptly with your order number and photographs. Once approved, DAWN will arrange or bear the reasonable, pre-approved return shipping and provide the appropriate replacement or remedy required by law." },
      { heading: "Returns and refunds", body: "We do not offer a cash refund for an ordinary size or preference change when an eligible exchange can be supplied. A refund may be issued if an approved replacement cannot be supplied or where required by applicable law. Do not send an item until DAWN confirms the return instructions by email." },
      { heading: "Cancellations", body: "You may request cancellation within 24 hours of placing an order or before dispatch, whichever is earlier, by emailing dawncares@dawnclothing.in with your order number. Cancellation is unavailable after dispatch. A request is confirmed only when DAWN replies in writing." },
    ],
  },
  shipping: {
    title: "Shipping policy",
    intro: "This policy explains how DAWN prepares and delivers orders within India.",
    sections: [
      { heading: "Processing & delivery", body: "Orders are typically processed and shipped within 2–3 business days. Delivery typically takes 3–5 business days after dispatch. These timelines are estimates and can vary by delivery location or courier conditions." },
      { heading: "Shipping charges", body: "Standard shipping within India is free on every order. Checkout will show shipping as free. International delivery is not available." },
      { heading: "Tracking & delivery", body: "Tracking is sent when available. Please provide a complete, accurate delivery address and be available to receive the shipment. Carrier delays, public holidays, weather and address issues can affect delivery timing." },
      { heading: "Delivery area", body: "We currently deliver within India. International delivery is not available at this time." },
      { heading: "Help with an order", body: "For delivery help, email dawncares@dawnclothing.in with your order number and the email used at checkout." },
    ],
  },
} as const;
