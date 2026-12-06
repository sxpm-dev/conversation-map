window.branchExamplesRevision = "814f303b777c";
window.branchExamples = {
  "simple": {
    "title": "A weekend away",
    "story": "Choose a destination, then plan the train journey. Compare guesthouses while you explore activities and prepare a rainy-day backup.",
    "count": 10,
    "terminal": "Conversation map · 10 topics\n\n🔵 Plan a weekend away [In progress]\n├─ ✅ Choose a destination [Done]\n│  └─ ✅ Work out the journey [Done]\n│     └─ ✅ Book the morning train [Done]\n├─ 🔵 Find a place to stay [In progress] ← current\n│  └─ ✅ Compare two guesthouses [Done]\n│     └─ 🟡 Confirm room availability [Pending]\n└─ ✅ Plan Saturday activities [Done]\n   └─ 🟡 Check the weather [Pending]\n      └─ 🟡 Plan a rainy-day backup [Pending]\n\nRecent changes:\n  - Find a place to stay (decision)",
    "messages": [
      {
        "role": "You",
        "text": "Help me plan a relaxed weekend away without spending too much. Somewhere near the sea, if possible."
      },
      {
        "role": "Assistant",
        "text": "A small seaside town would suit a two-day trip better than a busy city. We can keep travel simple and leave Saturday fairly open."
      },
      {
        "role": "You",
        "text": "Let’s go with the coast. What is the easiest way to get there?"
      },
      {
        "role": "Assistant",
        "text": "The morning train is the simplest option. It leaves enough time for lunch and a walk on arrival."
      },
      {
        "role": "You",
        "text": "Sounds good. Let’s settle on the morning departure. Can you compare two guesthouses within the budget?"
      },
      {
        "role": "Assistant",
        "text": "Both guesthouses fit your budget. One is closer to the beach but slightly more expensive. We still need to confirm whether it has a room available."
      },
      {
        "role": "You",
        "text": "While we wait for the guesthouse, let’s plan Saturday. I’d love a coastal walk and somewhere nice for coffee."
      },
      {
        "role": "Assistant",
        "text": "I’ve shortlisted a coastal walk and a café. We should check the forecast before committing to the walk."
      },
      {
        "role": "You",
        "text": "If it rains, could we visit a museum instead?"
      },
      {
        "role": "Assistant",
        "text": "Yes. Let’s keep the museum as the rainy-day option until the forecast is available."
      },
      {
        "role": "You",
        "text": "Great. Back to the guesthouses: I prefer the one near the beach, if there’s a room."
      },
      {
        "role": "Assistant",
        "text": "The beachside guesthouse is the leading choice and is within budget. Room availability is still pending; the train and Saturday shortlist are settled."
      }
    ]
  },
  "large": {
    "title": "A community event",
    "story": "Start with the venue, go deeper into suitability and booking terms, then return once invitations, catering and attendance are clearer. Several decisions depend on the same headcount.",
    "count": 24,
    "terminal": "Conversation map · 24 topics\n\n🔵 Organize a community event [In progress]\n├─ 🔵 Choose a venue [In progress] ← current\n│  └─ ✅ Shortlist two venues [Done]\n│     └─ ✅ Check venue suitability [Done]\n│        ├─ ✅ Check accessibility [Done]\n│        └─ 🔵 Agree booking terms [In progress]\n│           └─ 🔴 Confirm the hall booking [Blocked]\n├─ 🔵 Plan food and drinks [In progress]\n│  └─ ✅ Collect dietary needs [Done]\n│     └─ ✅ Choose a suitable menu [Done]\n│        └─ 🔵 Compare catering quotes [In progress]\n│           └─ 🟡 Confirm catering supplier [Pending]\n├─ 🔵 Send invitations [In progress]\n│  └─ ✅ Write invitation [Done]\n│     └─ 🔵 Collect responses [In progress]\n│        └─ 🟡 Confirm final headcount [Pending]\n├─ 🔵 Design activities [In progress]\n│  ├─ ✅ Prepare activities [Done]\n│  └─ 🔵 Invite speakers [In progress]\n│     └─ ✅ Prepare speaker briefing [Done]\n│        └─ 🟡 Schedule a run-through [Pending]\n└─ 🔵 Set the budget [In progress]\n   └─ ✅ Estimate costs [Done]\n      └─ 🟡 Approve spending [Pending]\n\nConnections:\n  - Confirm the hall booking depends on Confirm final headcount\n  - Confirm catering supplier depends on Confirm final headcount\n\nRecent changes:\n  - Confirm the hall booking (relationship)\n  - Confirm catering supplier (relationship)\n  - Choose a venue (decision)",
    "messages": [
      {
        "role": "You",
        "text": "Help me organize a community event for around 60 people. Where should we start?"
      },
      {
        "role": "Assistant",
        "text": "Let’s shortlist the community hall and library, compare suitability, accessibility and booking terms, then tackle food, invitations, activities and budget in parallel."
      },
      {
        "role": "You",
        "text": "The hall sounds promising. Does it have step-free access?"
      },
      {
        "role": "Assistant",
        "text": "The hall meets the basic requirements, including step-free access. We still need to review cancellation terms and equipment before confirming a booking."
      },
      {
        "role": "You",
        "text": "Okay. For food, we need vegetarian and gluten-free options."
      },
      {
        "role": "Assistant",
        "text": "A clearly labelled buffet with alternatives fits those needs. Two catering quotes fit the budget, but the supplier needs the final headcount."
      },
      {
        "role": "You",
        "text": "Let’s send invitations now, and ask people to RSVP."
      },
      {
        "role": "Assistant",
        "text": "The invitation includes the date and venue. Invitations are out and responses are coming in. Close registration before confirming final numbers."
      },
      {
        "role": "You",
        "text": "Can we plan some activities and invite two speakers while we wait?"
      },
      {
        "role": "Assistant",
        "text": "We have icebreakers, group activities and a break planned. Two speakers have been invited; the briefing includes the audience and time limit. We can schedule a run-through once they confirm."
      },
      {
        "role": "You",
        "text": "How are we doing on costs?"
      },
      {
        "role": "Assistant",
        "text": "Venue, catering and equipment have been estimated. Final spending approval is waiting on the supplier quotes and attendance."
      },
      {
        "role": "You",
        "text": "Let’s return to the hall. Can we confirm the booking yet?"
      },
      {
        "role": "Assistant",
        "text": "Not quite. Accessibility is confirmed, but the hall booking still needs final attendance and a signed quote. Catering depends on those numbers too."
      }
    ]
  },
  "multi-topic": {
    "title": "A little bit of everything",
    "story": "Plan the week, choose a birthday gift, then prepare a presentation. The gift booking and rehearsal both depend on a shared Thursday-evening plan. Dashed lines connect the threads.",
    "count": 15,
    "terminal": "Conversation map · 15 topics\n\n🔵 Plan the week [In progress]\n├─ ✅ Make a weekly schedule [Done]\n│  └─ 🔵 Plan Thursday evening [In progress]\n│     └─ 🔵 Coordinate Thursday evening [In progress] ← current\n└─ ✅ Organize errands [Done]\n\n🔵 Choose a birthday gift [In progress]\n└─ ✅ Brainstorm gift ideas [Done]\n   └─ ✅ Choose an experience [Done]\n      └─ 🔴 Confirm the gift booking [Blocked]\n\n🔵 Prepare a presentation [In progress]\n├─ ✅ Create an outline [Done]\n│  └─ ✅ Draft slides [Done]\n└─ 🔵 Practice delivery [In progress]\n   └─ ✅ Plan a rehearsal [Done]\n      └─ 🟡 Reserve rehearsal time [Pending]\n\nConnections:\n  - Confirm the gift booking depends on Coordinate Thursday evening\n  - Reserve rehearsal time depends on Coordinate Thursday evening\n\nRecent changes:\n  - Confirm the gift booking (relationship)\n  - Reserve rehearsal time (relationship)\n  - Coordinate Thursday evening (decision)",
    "messages": [
      {
        "role": "You",
        "text": "Help me plan this week. I have errands to do and Thursday evening is pretty busy."
      },
      {
        "role": "Assistant",
        "text": "I’ve mapped your work and personal commitments. Let’s move ordinary errands to Wednesday to free up some time on Thursday."
      },
      {
        "role": "You",
        "text": "Also, I need a birthday gift. What about something handmade or an experience?"
      },
      {
        "role": "Assistant",
        "text": "An experience sounds more memorable. A pottery workshop is the leading idea."
      },
      {
        "role": "You",
        "text": "I like the pottery workshop. Could we book it or pick up the gift on Thursday?"
      },
      {
        "role": "Assistant",
        "text": "Thursday might work, but confirm the time before booking so it doesn’t clash with your schedule."
      },
      {
        "role": "You",
        "text": "Switching topics: I need to prepare a presentation for Friday. Can you help structure it?"
      },
      {
        "role": "Assistant",
        "text": "Use three main points and a short closing. I’ve drafted a slide outline, ready for your practice session."
      },
      {
        "role": "You",
        "text": "The slide draft looks good. I need an hour to practice delivery."
      },
      {
        "role": "Assistant",
        "text": "One hour at home should be enough. Thursday evening is a candidate, but we haven’t reserved it yet."
      },
      {
        "role": "You",
        "text": "Wait, Thursday is also when we wanted to book the pottery workshop. Can we fit both in?"
      },
      {
        "role": "Assistant",
        "text": "That’s the overlap: the weekly plan, gift booking and rehearsal share one Thursday evening. Let’s finalize the order and timing before booking or reserving either."
      }
    ]
  },
  "software": {
    "title": "A software release",
    "story": "Work through preview fixes and readable errors while a database check is still blocked. Return to the publishing decision with its verification history.",
    "count": 6,
    "terminal": "Conversation map · 6 topics\n\n🔵 Ship the new workspace [In progress]\n├─ 🔴 Keep published links stable [Blocked] ← current\n├─ ✅ Improve preview rendering [Done]\n│  └─ ✅ Expand the icon catalog [Done]\n├─ ✅ Make errors actionable [Done]\n└─ 🟡 Plan real-time collaboration [Pending]\n\nRecent changes:\n  - Keep published links stable (decision)\n  - Keep published links stable (status update)\n  - Keep published links stable (revisit)",
    "messages": [
      {
        "role": "You",
        "text": "Let’s ship the new workspace. First, make sure preview rendering is consistent across published revisions."
      },
      {
        "role": "Assistant",
        "text": "Published revisions now render consistently in previews, and the focused preview tests passed."
      },
      {
        "role": "You",
        "text": "While we’re here, support the full icon catalog and make errors easier for customers to understand."
      },
      {
        "role": "Assistant",
        "text": "The supported icon catalog is searchable. Errors now explain what to do next and include a trace reference."
      },
      {
        "role": "You",
        "text": "Next, we need to keep the first published link stable even if two requests arrive together."
      },
      {
        "role": "Assistant",
        "text": "The atomic publication transaction and regression test are implemented. The focused unit tests pass, but the test database is unavailable, so integration verification is blocked."
      },
      {
        "role": "You",
        "text": "We should plan real-time collaboration later, but not as part of this release. Back to publishing—what still needs to happen?"
      },
      {
        "role": "Assistant",
        "text": "Collaboration remains a separate pending item. For this release, the publication transaction and focused tests are done. The integration check still needs a working test database before we can call the link behavior verified."
      }
    ]
  }
};
