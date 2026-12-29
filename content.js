/* ============================================================
   EDIT YOUR WEBSITE HERE

   Everything you are likely to change is in this file:
   wording, prices, photos and contact details.

   Three rules:
   1. Only change what is between the "quote marks".
      Prices are plain numbers, with no quote marks and no $ sign.
   2. Keep the comma at the end of each line.
   3. Don't type a " inside the wording. Use ' instead.

   Prices only need changing once. The page, the booking form
   and the total all read them from here.
   ============================================================ */

const SITE = {

  /* ---------- Contact ----------
     The booking button sends a text if there is a phone number,
     or an email if there isn't. To leave something out, use "" */
  contact: {
    phone: "",
    email: "Sniperdetailing4@gmail.com",
    instagram: "sniperdetailing",
  },

  /* ---------- Top of the page ----------
     {price} turns into your lowest package price. */
  headline: "We detail what others miss",
  intro: "Paint, glass, trim, vents, seams. Every package covers your car inside and out, starting at {price}.",
  topPhoto: { file: "images/challenger-hero.jpg", describe: "Deep blue widebody Dodge Challenger Hellcat with a satin black hood" },

  /* ---------- Packages (keep two) ----------
     To add or remove an item, add or remove a whole line. */
  packagesHeading: "Two packages, both inside and out",
  packages: [
    {
      name: "Basic",
      price: 100,
      note: "",
      exterior: [
        "Exterior detail",
        "Tire shine dressing",
        "Door jambs wiped down",
        "Streak-free exterior glass",
      ],
      interior: [
        "Full vacuum: seats, carpets, floor mats, and trunk",
        "Wipe-down of dashboard, center console, cup holders, and door panels",
        "Streak-free interior glass and mirrors",
      ],
    },
    {
      name: "Premium",
      price: 140,
      note: "Everything in Basic, plus:",
      exterior: [
        "Chemical decontamination and clay bar treatment",
        "High-gloss wax or spray ceramic sealant",
        "Exterior black trim restoration and dressing",
      ],
      interior: [
        "Deep steam cleaning and sanitization of vents, seams, and crevices",
        "Spot shampoo and agitation on carpets, mats, and fabric seats",
        "Leather deep clean and UV conditioning",
        "UV protectant matte dressing on all interior plastics",
      ],
    },
  ],

  /* ---------- Add-ons ---------- */
  addonsHeading: "Add to either package",
  addons: [
    { name: "Pet hair removal", price: 40 },
    { name: "Ozone odor removal", price: 20 },
  ],

  /* ---------- Recent work ----------
     To use a new photo, put it in the "images" folder and type its
     file name here exactly. "describe" is read aloud to blind visitors. */
  workHeading: "Recent work",
  sideBySideCaption: "Mercedes-AMG E 63 S",
  sideBySide: [
    { file: "images/amg-e63s-front.jpg", describe: "Satin blue Mercedes-AMG sedan from the front, soap suds on the driveway" },
    { file: "images/amg-e63s-rear.jpg", describe: "The same satin blue Mercedes-AMG from behind" },
  ],
  photos: [
    { file: "images/audi-rs3.jpg", caption: "Audi RS 3", describe: "Grey Audi with yellow headlight accents, foam on the ground beside it" },
    { file: "images/bmw-m4.jpg", caption: "BMW M4", describe: "Black BMW with the sun reflecting off its hood" },
    { file: "images/amg-seat.jpg", caption: "Mercedes-AMG leather", describe: "Clean black leather AMG driver's seat" },
    { file: "images/corvette-interior.jpg", caption: "Chevrolet Corvette cockpit", describe: "Corvette cockpit with clean dash, wheel and console" },
    { file: "images/mercedes-cls.jpg", caption: "Mercedes-AMG CLS", describe: "Black Mercedes-AMG CLS with trees reflected in its hood" },
    { file: "images/range-rover.jpg", caption: "Range Rover in satin black", describe: "Satin black Range Rover at night" },
  ],

  /* ---------- Booking ---------- */
  bookingHeading: "Book your detail",

};
