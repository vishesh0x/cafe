import bites from "@/assets/bites.webp";
import brew from "@/assets/brew.webp";
import coldcoffee from "@/assets/coldcoffee.webp";
import corner from "@/assets/corner.webp";
import matcha from "@/assets/matcha.webp";
import pasta from "@/assets/pasta.webp";
import pizza from "@/assets/pizza.webp";
import ramen from "@/assets/ramen.webp";
import rooftop from "@/assets/rooftop.webp";

// Pesto & Pine is a fictional cafe. Every fact here is invented for this
// Virek Studio sample, so nothing points at a real business.
export const cafe = {
  name: "Pesto & Pine",
  tagline: "A wooden cafe for coffee, pesto and slow evenings",
  area: "Vijay Nagar, Indore",
  addressLines: ["14 Pine Lane, Scheme No. 54", "Vijay Nagar", "Indore, Madhya Pradesh"],
  shortAddress: "Scheme No. 54, Vijay Nagar",
  email: "hello@virek.in",
  hoursLabel: "10 AM to 11 PM",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=Vijay+Nagar+Indore+Madhya+Pradesh",
  mapsEmbedUrl:
    "https://www.google.com/maps/embed?origin=mfe&pb=!1m2!2m1!1sVijay+Nagar,+Indore,+Madhya+Pradesh",
} as const;

export const sampleNote =
  "Concept sample by Virek Studio. Pesto & Pine is fictional, and orders and bookings here are simulated.";

export const navLinks = [
  { label: "Menu", href: "/menu" },
  { label: "Our story", href: "/story" },
  { label: "Gallery", href: "/gallery" },
  { label: "Visit", href: "/visit" },
] as const;

export const goodToKnow = [
  "Books and board games",
  "Wi-Fi, good for work",
  "Indoor and rooftop seating",
  "Free parking nearby",
  "Pickup orders in about 20 minutes",
] as const;

/** Category photo lookup for menu data coming from D1 (image_key column). */
export const categoryImages: Record<string, string> = {
  ramen,
  pizza,
  pasta,
  bites,
  brew,
  coldcoffee,
  matcha,
};

export const reviews = [
  {
    quote:
      "The pesto pasta tastes like someone actually cares. We came for coffee and stayed three hours.",
    name: "Meera J.",
  },
  {
    quote: "Rooftop at dusk, fairy lights, ramen. This is our default date plan now.",
    name: "Kabir S.",
  },
  {
    quote:
      "I work from the window corner twice a week. Quiet, warm, and the pour-over is excellent.",
    name: "Ananya R.",
  },
  {
    quote: "Booked a table for six in a minute. The matcha and the garlic bread did the rest.",
    name: "Rohan V.",
  },
] as const;

export const galleryTiles = [
  { image: coldcoffee, alt: "Iced latte on a wooden table" },
  { image: corner, alt: "A window seat with books and a board game" },
  { image: pasta, alt: "Pesto pasta with basil leaves" },
  { image: brew, alt: "Pour-over coffee being brewed by hand" },
  { image: rooftop, alt: "Rooftop seating at dusk" },
  { image: matcha, alt: "An iced matcha latte and a berry cooler" },
  { image: ramen, alt: "A bowl of ramen with paneer and mushrooms" },
  { image: pizza, alt: "Pesto pizza with broccoli and olives" },
  { image: bites, alt: "Garlic cheese bread and peri peri fries" },
] as const;
