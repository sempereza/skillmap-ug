# SkillMap Uganda — Portfolio Case Study

## The User Need

Young people in Uganda want to learn skills that can help them earn — coding, business, design, digital marketing. Many free workshops and bootcamps exist in Kampala, Wakiso, and Jinja, but they are hard to find.

They are shared in WhatsApp groups, on posters, or by word of mouth. If you miss the post, you miss the opportunity. There was no single place to search, compare, and see where these opportunities are.

SkillMap Uganda was built to solve that: one simple website where a young person can search for free opportunities, filter by category and location, see them on a map, and send an enquiry.

The target user is a student or youth aged 15-30 with a phone, limited data, and no time to waste. The site had to be simple, fast, and work on mobile.

## My Approach

I built SkillMap UG with HTML, CSS, and vanilla JavaScript — no framework, so the project stays easy to run and easy to hand over.

The site has four pages:
- Home: featured resources and categories
- Resources: search, filter, and map
- Enquire: 3-step form with validation and saved enquiries
- About: mission and what is complete vs what remains

For the map I used Google Maps Embed, not the Maps API. This was a deliberate choice: it needs no API key, no billing, and no credentials in the code. That makes the project safe to share and easy for a reviewer to run.

Enquiries are stored in localStorage for the demo. This keeps the project runnable without a backend, while still showing the full user flow from enquiry to saved list to CSV export.

I focused on reliability, not just features. The site handles four states: loading, empty results, missing fields, and failed data. For example, if you search for "xyz123" you see "No resources found" instead of a blank page. If a listing has no provider, it shows "Provider: Not listed" instead of breaking.

## Main Challenge

The biggest challenge was handover and reliability in Week 6.

I rebuilt the Enquire page with a new modern design, saved it, refreshed, and nothing changed. I rebuilt it again. Still the old page. I thought my code was broken.

The real problems were not in my code:
1. My browser was showing a cached old version. I needed a hard refresh (Ctrl + Shift + R)
2. My `git push` was failing because my WiFi could not reach github.com, not because my commit was wrong

This taught me the handover lesson: a project is not finished when it works on your laptop. It is finished when someone else can run it, understand it, and trust it.

My attempted solutions were: hard refresh to clear cache, checking `git status` to confirm the commit actually existed, reconnecting WiFi and retrying push, and adding a "V2 MODERN" badge to prove which version was loaded. I also added a README with setup steps tested from a fresh copy, and a clear list of what is complete vs what remains, so a reviewer is not misled.

## Evidence

I tested the site with six checks:
1. Search "coding" returns 2 results
2. Filter by Tech + Kampala updates the list
3. Search "xyz123" shows empty state
4. "Show on Map" moves the map, "Open in Google Maps" opens Google Maps
5. Enquiry form shows validation errors when empty, and on correct submit shows "Enquiry saved!" and appears in Saved Enquiries, with CSV export working
6. Keyboard navigation works — Tab through the form, Enter to submit

These were verified by screen recording in the walkthrough video, plus screenshots of search, empty state, and saved enquiry.

## My Contribution

I designed and built the full project: structure, styling, search and filter logic, map integration, enquiry form validation, localStorage saving, CSV export, error states, README, case study, and video walkthrough.

## AI Assistance Disclosure

I used Meta AI and Copilot as a learning assistant during this internship. AI helped me draft some code structure some i did myself, debug errors, write the README, case study and explain concepts like caching and git. I reviewed all code, tested it in my browser, fixed issues myself, and I can explain every part of the code I submitted. No code was submitted without testing. No real user data, credentials, or production services were used.

## Next Steps

If I continued this project, I would add a real backend and database, replace fictional listings with real verified providers, add email notifications for enquiries, and add an admin panel so providers can add their own workshops.
