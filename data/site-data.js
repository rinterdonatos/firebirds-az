/*
  FIREBIRDS AZ — SITE CONTENT
  ---------------------------------------------------------------
  This is the one file to edit for day-to-day updates:
  tryout dates, the schedule, coaches, contact info and the banner.

  Times: write every date/time with the Arizona offset -07:00
  (Arizona stays on MST all year — no daylight saving), e.g.
      "2027-01-16T09:00:00-07:00"

  Anything marked  sample: true  shows a "Sample" tag on the site.
  Delete those entries (or set sample: false) once real info is in.
*/
window.FIREBIRDS = {
  club: {
    name: "Scottsdale Firebirds Baseball",
    shortName: "Firebirds AZ",
    tagline: "Elite youth travel baseball in Scottsdale, Arizona",
    phone: "(480) 600-0419",
    phoneHref: "+14806000419",
    email: "", // add a public club email, e.g. "info@firebirdsaz.org"
    address: "Scottsdale Airpark Center, Scottsdale, AZ 85260",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Scottsdale+Airpark+Scottsdale+AZ+85260",
    instagram: "https://www.instagram.com/scottsdalefirebirds",
    facebook: "https://www.facebook.com/330017824490831",
    teamStoreUrl: "", // add the team store link when there is one
    affiliation: { name: "USA Prime Arizona", url: "https://usaprimearizona.com" }
  },

  // Banner at the top of the home page. Set show: false to hide it.
  announcement: {
    show: true,
    text: "Firebirds are having tryouts! 10U-18U. New dates coming soon.",
    linkText: "Click to Tryout",
    link: "tryouts.html"
  },

  tryouts: {
    ages: "10U – 18U",
    // Add real sessions here. Leave the list empty to show "dates coming soon".
    sessions: [
      { start: "2027-01-16T09:00:00-07:00", ages: "10U – 14U", location: "Scottsdale", sample: true },
      { start: "2027-01-16T12:00:00-07:00", ages: "15U – 18U", location: "Scottsdale", sample: true }
    ],
    bring: [
      "Glove, bat and helmet",
      "Baseball pants and cleats (turf shoes OK)",
      "Water bottle and sunscreen",
      "Catchers: full gear",
      "Arrive 20 minutes early to check in"
    ]
  },

  // kind: "Game", "Tournament", "Practice", "Clinic" or "Tryout"
  // team: "Youth" (10U–14U), "High School", "Development" or "All"
  schedule: [
    { start: "2027-01-16T09:00:00-07:00", title: "10U–14U Tryouts", kind: "Tryout", team: "Youth", location: "Scottsdale", sample: true },
    { start: "2027-01-16T12:00:00-07:00", title: "15U–18U Tryouts", kind: "Tryout", team: "High School", location: "Scottsdale", sample: true },
    { start: "2027-01-23T10:00:00-07:00", title: "Winter Hitting Clinic", kind: "Clinic", team: "Development", location: "Scottsdale Airpark", sample: true },
    { start: "2027-02-06T08:00:00-07:00", title: "Season Opener Tournament", kind: "Tournament", team: "Youth", location: "Phoenix", sample: true },
    { start: "2027-02-13T08:00:00-07:00", title: "Desert Showcase", kind: "Tournament", team: "High School", location: "Mesa", sample: true }
  ],

  // photo: path to an image in /img (optional). Leave blank to show the logo.
  // groups: any of "Youth" (10U–14U), "High School", "Development" — the pages the coach appears on.
  // lessons: true if they give private lessons (shows on the Development page with their specialties).
  coaches: [
    { name: "Coach name", role: "Head Coach / Director", groups: ["Youth", "High School"], lessons: true, specialties: "Hitting, infield defense", bio: "Bio coming soon — playing and coaching background, teams and specialties.", photo: "", sample: true },
    { name: "Coach name", role: "Pitching Coach", groups: ["High School", "Development"], lessons: true, specialties: "Pitching mechanics, velocity, arm care", bio: "Bio coming soon.", photo: "", sample: true },
    { name: "Coach name", role: "Hitting Coach", groups: ["Youth", "Development"], lessons: false, specialties: "", bio: "Bio coming soon.", photo: "", sample: true }
  ]
};
