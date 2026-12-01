/**
 * Site-wide config. `url` is the deploy switch (no trailing slash).
 * Affiliate `url` stays empty until a program issues a tracked link or
 * promo code; templates then fall back to `publicUrl` as a plain link.
 */
const url = "https://truekao1.github.io/truckparktonight";

export default {
  name: "TruckParkTonight",
  logoMark: "TP",
  url,
  pathPrefix: "/truckparktonight/",
  updated: "2026-12-01",
  email: "azb31pt9@mail.grokbot.com",
  tagline: "Where a big rig can actually park tonight near the big metros.",
  eyebrow: "Overnight truck parking · official truck-stop data",
  homeHeading: "Find overnight truck parking before the lots fill",
  description:
    "Truck stops and reservable truck parking around major metros, with space counts, highway exits, and reservation options copied from each operator's own location page and dated.",
  listingNoun: "Overnight truck parking",
  schemaType: "LocalBusiness",
  listingCaveat:
    "Space counts and reservation options are copied from each operator's own location page on the date shown. They are not live availability; lots near metros often fill by early evening.",
  homeHow: [
    "Drivers say the same thing in every forum: near a big city, if you are not parked by late afternoon, the truck stops are full and the shoulder or a ramp becomes the only option. This site lists the official truck stops around each metro with the facts that matter at 6 PM: how many truck spaces the operator says it has, which interstate exit, whether part of the lot can be reserved, and whether the store is open 24 hours.",
    "We copy those facts from the operator's own location page (Pilot Flying J, Love's, TravelCenters of America / Petro) and date every listing. We do not show live space counts.",
    "If the public lots are full, reservable private lots (for example, Truck Parking Club, or paid reserved spaces at the big chains) are the backup."
  ],
  about: [
    "TruckParkTonight is an independent directory of overnight truck parking around large metro areas. It is not a truck-stop operator and does not take reservations.",
    "Listings are built from the operators' own public location pages and dated. Reservable-space prices shown on those pages change during the day, so any price is labeled with the date it was listed."
  ],
  listYourBusiness:
    "Run a truck stop, a secured truck lot, or a yard with overnight truck parking near one of our metros? We list locations that publish their truck-parking details on a public page.",
  footerNote:
    "Independent directory. Not affiliated with the truck-stop chains listed. Space counts come from operator pages on the date shown and are not live availability. Obey posted parking rules and hours-of-service requirements.",
  ctaHeading: "Lot full? Reserve a spot",
  ctaText:
    "Reservable private truck parking can save a late-evening search. These networks let you book a space before you arrive:",
  disclosure:
    "TruckParkTonight may earn a commission or referral fee if you book through an approved affiliate link or promo code, at no extra cost to you. Until a program approves us, the links below go to the company's public website and are not affiliate links.",
  affiliates: {
    truckParkingClub: {
      name: "Truck Parking Club",
      url: "",
      publicUrl: "https://truckparkingclub.com/",
      programUrl: "https://property.truckparkingclub.com/partner-programsdf",
      blurb: "reservable private truck and trailer parking lots, booked by the night, week, or month.",
    },
  },
  guide: {
    url: "/guides/where-to-park-a-semi-overnight-near-a-big-city/",
    title: "Where to park a semi overnight near a big city",
    navLabel: "Overnight parking guide",
  },
};
