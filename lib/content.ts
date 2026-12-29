// All copy + commercial info. Source: https://www.codifyany.com/services/restaurant/
export const CONTACT_URL = "https://www.codifyany.com/contact/";
export const FAQ_URL = "https://www.codifyany.com/faq/";

// (Legacy) coffee scroll hero: 145 frames in /public/scroll/coffee (f_0001.webp ... f_0145.webp)
export const FRAME_COUNT = 145;
// Scroll progress (0..1) at which the last frame is reached; the rest of the section holds the final cup.
export const FRAMES_DONE_AT = 0.82;

export const chapters = [
  {
    eyebrow: "Velora by CodifyAny",
    title: "Your restaurant, online in days.",
    body: "A fully managed online platform: ordering, bookings and admin, all handled by CodifyAny.",
    cta: { label: "Explore Velora", href: "#pricing" },
  },
  {
    eyebrow: "Online ordering",
    title: "A better way to experience your restaurant.",
    body: "Your branded menu, cart and Stripe checkout, on any phone or laptop.",
    cta: { label: "See pricing", href: "#pricing" },
  },
  {
    eyebrow: "Table bookings",
    title: "Every table. Every booking. Organised.",
    body: "Slot-based reservations with capacity control. You approve each booking.",
    cta: { label: "See pricing", href: "#pricing" },
  },
  {
    eyebrow: "Admin dashboard",
    title: "You cook. Velora takes care of the rest.",
    body: "Orders move New, Preparing, Ready, Done. Real-time alerts on a pre-configured Android tablet.",
    cta: { label: "Get your restaurant online", href: CONTACT_URL },
  },
];
// Scroll progress (0..1) at which each chapter appears.
export const CHAPTER_THRESHOLDS = [0, 0.2, 0.45, 0.68];

export const pricing = [
  {
    name: "Setup & Onboarding",
    price: "NZD 1,450",
    note: "+ GST, one-time",
    items: [
      "Menu setup and pricing",
      "Branding and Stripe configuration",
      "Email notifications and admin access",
      "Go-live deployment",
      "Android tablet for order management",
      "1 year free domain and business email",
    ],
  },
  {
    name: "Monthly Service",
    price: "NZD 50",
    note: "+ GST per month, cancel anytime",
    items: [
      "Managed hosting and deployment",
      "Uptime monitoring",
      "Security patches",
      "Admin support",
      "Performance optimisation",
      "Backup and recovery",
    ],
  },
  {
    name: "Per Transaction",
    price: "8%",
    note: "service charge on successful online orders",
    items: [
      "Added to the customer's order total",
      "You keep your full menu price",
      "Full refund support",
    ],
  },
];

export const features = [
  "Online ordering with Stripe checkout",
  "Table bookings with admin approval",
  "One-click Stripe refunds",
  "Automated customer and staff emails",
  "White-labelled with your colours",
  "Delivery partner integration (coming soon)",
];

// Restaurant scroll hero: 362 frames at 12 fps in /public/scroll/restaurant (f_0001.webp ... f_0362.webp)
export const RESTAURANT_FRAME_COUNT = 362;
// Scroll progress at which the last frame is reached; the rest of the section holds the final frame.
export const RESTAURANT_FRAMES_DONE_AT = 0.93;
// Scroll progress (0..1) at which each chapter appears:
// 0 phone order, 0.15 burger built, 0.42 boxed, 0.6 ready and handed over.
export const RESTAURANT_THRESHOLDS = [0, 0.17, 0.48, 0.68];

export const restaurantChapters = [
  {
    eyebrow: "Velora by CodifyAny",
    title: "Your restaurant, online in days.",
    highlight: "online in days",
    points: ["Live within days of onboarding", "Fully managed by CodifyAny", "No technical knowledge needed"],
    body: "Take orders and bookings online. Velora is fully managed by CodifyAny, so you can focus on the food.",
    cta: { label: "Get your restaurant online", href: CONTACT_URL },
  },
  {
    eyebrow: "Stop missing orders",
    title: "Let customers order from their phone.",
    highlight: "order from their phone",
    points: ["Your own branded menu and cart", "Customers pay by Stripe", "Built mobile-first, white-labelled to your colours"],
    body: "Your own branded menu, cart and Stripe checkout. No agency retainers and no surprise tech bills.",
    cta: { label: "See pricing", href: "#pricing" },
  },
  {
    eyebrow: "Admin dashboard",
    title: "You cook. Velora takes care of the rest.",
    highlight: "Velora takes care of the rest",
    points: ["Real-time order alerts on your tablet", "One-tap status updates: New, Preparing, Ready, Done", "Approve or decline bookings, refund in one click"],
    body: "Orders move New, Preparing, Ready, Done. Real-time alerts on a pre-configured Android tablet.",
    cta: { label: "See pricing", href: "#pricing" },
  },
  {
    eyebrow: "Ready for pickup",
    title: "Ready. And your customer knows.",
    highlight: "your customer knows",
    points: ["Automated order and booking emails", "Refund receipts sent for you", "Pre-configured Android tablet included"],
    body: "Automated customer and staff emails keep everyone in the loop, with table bookings and Stripe refunds handled in the same dashboard.",
    cta: { label: "Get your restaurant online", href: CONTACT_URL },
  },
];

// How it works (the plan, 3 to 4 steps) and proof. Source: codifyany.com/services/restaurant
export const steps = [
  { n: "01", title: "Onboard and configure", body: "Share your menu, logo, colours and booking preferences. We set up branding, Stripe, email and your dashboard." },
  { n: "02", title: "Go live in days", body: "We deploy and test your site, then it goes live." },
  { n: "03", title: "Customers order, you cook", body: "Orders arrive, emails send and your dashboard updates in real time." },
  { n: "04", title: "We handle the tech", body: "Hosting, maintenance, updates and support are all covered." },
];
export const CLIENT = { name: "Lamissi", href: "https://www.lamissi.co.nz/" };
