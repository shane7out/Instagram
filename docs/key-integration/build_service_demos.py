#!/usr/bin/env python3
"""Builds one demo page per Key Technologies service into sites/key-technologies/key-platform/demos/.
Run from the repo root: python3 docs/key-integration/build_service_demos.py
Uses the shared site shell (same header, menu, footer and styles as the homepage) and demo-widgets.js."""
import re, os, sys
SITE = 'sites/key-technologies/'
OUT = SITE + 'key-platform/demos/'
idx = open(SITE + 'index.html', encoding='utf-8').read()

def grab(start, end_marker):
    a = idx.index(start); b = idx.index(end_marker, a) + len(end_marker); return idx[a:b]
HEADER = grab('<header>', '</header>')
MENU = grab('<div class="mobile-menu" id="mobileMenu">', '\n</div>\n')
FOOTER = grab('<footer>', '</footer>')

def fix(h, root):
    h = re.sub(r'href="#"', 'href="%sindex.html"' % root, h)
    h = re.sub(r'href="#([a-z-]+)"', lambda m: 'href="%sindex.html#%s"' % (root, m.group(1)), h)
    h = re.sub(r'href="(rewards|my-account|privacy|terms)\.html"', lambda m: 'href="%s%s.html"' % (root, m.group(1)), h)
    # any other root-relative link in the shared header/menu/footer (guides/, las-vegas.html, ...) must also climb to the site root
    h = re.sub(r'href="(?!https?:|mailto:|tel:|#|/|\.\./|%s)([A-Za-z0-9_-][^"]*)"' % re.escape(root), lambda m: 'href="%s%s"' % (root, m.group(1)), h)
    h = h.replace('href="key-platform/', 'href="%skey-platform/' % root)
    h = h.replace('href="book.html"', 'href="%sbook.html"' % root)
    return h.replace('<span id="year"></span>', '<span id="kpYear"></span>')

# reuse the menu/toast script already present in the hub page (key-platform/index.html)
_hub = open(SITE + 'key-platform/index.html', encoding='utf-8').read()
_a = _hub.index('<script>(function(){var b=document.getElementById("burgerBtn")')
BURGER = _hub[_a:_hub.index('</script>', _a) + 9]

# slug, number, title, tagline, widget, heading, how-to, bullets, section anchor on main page
S = [
 ('post-quantum', '00', 'Post-Quantum Security', 'Protect today\'s secrets from tomorrow\'s computers: find where your business relies on encryption that future quantum computers could break, and plan the move to the new standards.', 'quantum', 'Which of your data needs protecting first?', 'Tick what your business keeps and how many years it must stay private. The table shows what to start on now, plan this year, or keep an eye on. Every item is an example.', ['A readiness review: where your business uses encryption today, in your website, VPN, email, devices, backups and signed documents', 'A priority list that puts long-lived secrets first, because data can be recorded now and read later', 'Questions to put to your vendors about their post-quantum plans', 'A step-by-step plan for moving to the new NIST standards, with the old and new methods side by side where tools allow', 'No promise that any system is quantum-proof: we reduce avoidable risk and keep the plan current']),
 ('business-dashboards', '00', 'Business Dashboards & Suites', 'Your sales, customers, busiest hours, reviews and follow-ups on one screen, built around the systems you already use.', 'dashboards', 'Pick a business and explore its dashboard', 'Choose a type of business, then a time range. Every business and number here is made up.', ['A dashboard built around your business: sales or visits, busiest times, what is popular, and what needs attention', 'Built around the systems you already use, with real connections set up with you', 'Restaurants, dental and medical offices, law firms, chiropractors, specialists and more', 'Start with one dashboard or a full suite, and add more as you grow']),
 ('key-rewards-events', '00', 'Key Rewards: Guest Events & Loyalty', 'Share a pool of rewards equally among the guests who are really there, with check-in, approval and a dashboard.', 'krevents', 'Share a pool of rewards at a fictional restaurant', 'Move the sliders, then close the event to see what each guest receives. Every restaurant and number here is made up.', ['Guests check in with a QR code; staff approve who is really there', 'The pool is split equally, with a per-person cap, and the leftover is never issued', 'Rewards have no cash value, never expire, and are used at Key Rewards events and participating restaurants', 'Each venue agrees its pool in advance; a dashboard shows events, rewards issued and what is outstanding', 'Set up with your attorney\'s review of the terms before it goes live']),
 ('content-creators', '01', 'Digital Content Creators', 'AI creators with a consistent brand voice that make posts around the clock.', 'content', 'Make a post for a fictional bakery', 'Pick a voice and a post type, then decide how much freedom the creator has.', ['A creator built around your brand, products and tone', 'Posts, captions, graphics and short video on a schedule, including a steady stream of videos for YouTube and other channels', 'You choose: publish on its own, or wait for your approval', 'AI-made content is labeled wherever a platform or the law asks']),
 ('ai-strategy', '02', 'AI Strategy', 'Find where AI pays off, and where it can not yet.', 'fit', 'Where would AI help most?', 'Tick the tasks your business does and set the hours. The table sorts them into good fit, pilot first, or keep with a person.', ['A plain-language review of how your business actually works', 'A ranked list of where AI helps and where it does not', 'Effort goes where it pays off, not where it sounds exciting']),
 ('business-automation', '03', 'Business Automation', 'Connect steps that run by hand today so they run on their own.', 'workflow', 'Build and run a workflow', 'Choose a trigger and the steps that should follow. Try making a step fail to see how it is handled.', ['Workflows that run on their own schedule and triggers', 'Failed steps are retried, then handed to a person with the details', 'Built to work in the background, not when someone remembers']),
 ('ai-agents', '04', 'AI Agents', 'Assistants that do defined tasks, with limits you set.', 'agent', 'Watch an agent do a task', 'Pick a role. See what it is allowed to do, then approve or reject its work.', ['Built around a specific job, not a generic chatbot', 'Clear permissions: what it may and may not do', 'A person approves anything that goes out']),
 ('custom-crm', '05', 'Custom CRM & Lead Management', 'A CRM built around your business, not stretched to fit.', 'crm', 'Try a small pipeline', 'Move leads through stages, filter them, and add your own.', ['Capture, qualify, organize and follow up with leads', 'Your own stages, fields and reports', 'Connects to your website forms and your phone and email tools']),
 ('sales-call-coach', '30', 'Live Sales Call Coach', 'Live help for sales reps and insurance agents: scripts for each kind of call, suggested next questions, answers to concerns, and AI that picks up your inbound calls.', 'callcoach', 'Pick a call type and get the words, one step at a time', 'Open Easy call mode, pick a kind of call (including final expense and life insurance), and tap or type what the person said to see a suggested next question. Nothing is sent or saved.', ['Easy call mode for sales reps and licensed agents: one step at a time, the words to say and what to listen for', 'Scripts for sales calls, restaurant owners, referrals, final expense and life insurance, written to ask for a decision once and to respect a clear no', 'A helper that suggests the next question from what the person just said. The demo matches the words you type; a live version that listens is built with you after a consent and compliance review', 'An AI call agent for your inbound calls: it answers, asks the same questions, books a time and hands the call to a person. We do not build AI that cold-calls people', 'Starts only after everyone on the call is told and agrees, and can be turned off at any moment', 'Ends with a scorecard that quotes the words behind every score, so coaching is about what was said']),
 ('customer-experience', '06', 'Customer Experience', 'Faster replies that still sound like a person wrote them.', 'cx', 'Reply to a customer', 'Use the samples or type a message. Compare a generic automated reply with a personal one. Angry messages go straight to a person.', ['Quick, personal replies using the customer\'s details', 'Upset customers are escalated to a human right away', 'A person can review before anything is sent']),
 ('operations', '07', 'Operations', 'Find the slow steps and what automating them would give back.', 'ops', 'Where does the time go?', 'Edit the minutes per step and how many quotes you handle a week. Mark what could be automated.', ['A look at the real workflow, step by step', 'The biggest time drain, in numbers', 'Automation only where it moves the needle']),
 ('data-knowledge', '08', 'Data & Knowledge Systems', 'Make what your business knows easy to find and use.', 'knowledge', 'Ask your own documents', 'Ask a question. The answer comes only from the sample documents, with its source. If it is not there, it says so.', ['Search across the tools and files you already have', 'Answers show their source', 'No guessing when the information is missing']),
 ('marketing', '09', 'Marketing', 'Segments, research and content, with a person approving the message.', 'segments', 'Find a customer segment', 'Move the sliders to find lapsed or loyal customers and see a campaign idea.', ['Customer segments from your own data', 'Campaign ideas and content production', 'AI-made images and short video are labeled as such']),
 ('security-technology', '10', 'Security & Technology', 'Check access before an AI tool touches your systems.', 'permissions', 'Review who can reach what', 'Change who has access, two-step sign-in and shared passwords. See which systems are ready for an AI tool.', ['A review of networks, databases and permissions', 'Fix access first, then connect an AI tool', 'Every automated action is logged and limited']),
 ('custom-ai-systems', '11', 'Custom AI Systems', 'Systems built around how your business operates.', 'brief', 'Describe the business, see a proposed system', 'Pick what costs you the most and where your information lives.', ['Built for your workflow, not a one-size-fits-all package', 'A clear plan in phases', 'We also say what we would not automate']),
 ('website-development', '12', 'Website Development', 'Websites with chat, personalization and lead capture built in.', 'site', 'A site with a built-in assistant', 'Ask the florist site a question and toggle personalization.', ['Websites built and maintained with AI-assisted development', 'On-site chat, personalization and smart lead capture', 'Your hosting, domain and data stay in your name']),
 ('free-website-audit', '35', 'Free Website Audit', 'Send us your website address and a person looks it over: speed, accessibility, search visibility and known security weaknesses, then tells you what they find.', 'webaudit', 'See what an audit looks like', 'Press the button to read an example audit of a fictional bakery website. Every finding here is made up.', ['A person looks over your website: speed, accessibility, search visibility and known security weaknesses', 'You get a short list of what we found and what to fix first, in plain words', 'Nothing is scanned automatically, so there is no instant grade', 'Free, with no commitment, and your site stays exactly as it is']),
 ('mobile-apps', '25', 'Mobile Apps', 'Your own app on your customers\' phones: rewards, ordering, booking or a tool for your crew.', 'mobileapp', 'Design a sample app', 'Pick a type of app and tick the features. The phone changes as you go; tap its tabs to see each screen.', ['Apps for iPhone and Android, in your branding', 'Rewards, ordering, booking, notifications, photo upload and more', 'Connected to your website, bookings or rewards so nothing is typed twice']),
 ('installable-apps', '29', 'Installable Business Apps', 'Your dashboards, rewards and crew tools on your customers\' and team\'s home screens, with your icon and name.', 'installapp', 'Put a tool on the home screen', 'Pick a tool, add it to the phone\'s home screen, and open it. The phone shows each step.', ['Your own tool as an icon on the home screen, with your name and logo', 'Opens full screen; sign in once, with Face ID or a PIN where the phone supports it', 'Installs from the browser in a few taps: no app store account and no waiting for a review', 'We say plainly what a home-screen app can and cannot do, and when a store app is the better choice']),
 ('social-media', '14', 'Content Approval Services', 'A real presence on a schedule. Every photo and video is checked against your brand rules before it goes live, and we monitor everything.', 'social', 'Content approval dashboard', 'Upload, check, green light, post, then compare.', ['Every photo and video checked against your brand rules before it goes live', 'A green check when it is ready to post, and a person on anything the system is unsure about', 'We compare what was posted with what was approved, and flag any difference']),
 ('text-marketing', '28', 'Text Message Marketing', 'Texts your customers asked for, sent at the right time, with opt-in, opt-out and quiet-hour rules built in.', 'sms', 'Text campaign dashboard', 'Write a text, pick who gets it, and see the checks before it goes out.', ['Texts go only to people who opted in, with the date and wording of their consent kept on file', 'STOP, HELP, quiet hours and a limit on how often one person is texted are handled for you', 'Campaigns, reminders and win-back texts, with replies sent to the right person']),
 ('reviews-reputation', '15', 'Review & Reputation Management', 'Answer reviews quickly and flag negative ones early.', 'reviews', 'Handle new reviews', 'Draft a reply, edit it, and approve. Negative reviews are flagged for the owner first.', ['Google, Yelp and other reviews watched in one place', 'Drafted replies in your voice', 'Negative reviews flagged before they sit unanswered']),
 ('booking-scheduling', '17', 'Booking & Scheduling Automation', 'Booking, confirmations and reminders without staff time.', 'booking', 'Book a sample appointment', 'Pick a day and time, then book. See the reminders that would go out.', ['Online booking and reservations', 'Confirmations and reminders sent for you', 'Times confirmed against your calendar before a customer is told']),
 ('ai-training', '18', 'Training & Custom Training Software', 'We build your company\'s training videos. Your team logs in, stays up to date, takes the test online and earns certificates. We handle it for you.', 'training', 'Take a short course', 'Read each lesson and answer the check question.', ['Training built around how your business already works', 'Your own portal with progress and completion', 'Not a generic off-the-shelf course']),
 ('custom-programming', '19', 'Custom Website Programming', 'Full custom-coded sites and web applications.', 'webapp', 'A custom quote tool', 'Change the inputs and watch the price follow your rules.', ['Custom logic a template can not do', 'Built and maintained by someone with 42+ years of experience with computers and software', 'Your pricing rules, forms and workflows']),
 ('accessibility-ada', '20', 'ADA & Accessibility Compliance', 'Make a site usable for everyone and reduce legal risk.', 'a11y', 'Fix a sample page', 'Turn on each fix and watch the sample page and score change.', ['Websites built and audited to ADA and WCAG standards', 'A source of legal exposure reduced', 'Usable for every visitor, not just some']),
 ('php-wordpress-migration', '21', 'PHP & WordPress Migration', 'Move off PHP and WordPress to a modern custom stack.', 'migration', 'Plan a migration', 'Describe the current site to see a plan and an example redirect map.', ['For sites flagged by our free audit, or anyone who wants out', 'Redirects so search rankings are kept', 'Tested, with a rollback ready']),
 ('private-llm', '22', 'Private LLM Computer', 'We build a Key Technologies computer with a private LLM already installed and ship it to you anywhere in the world.', 'privatellm', 'Ask the private assistant', 'Sign in as staff or as the owner and ask about a document.', ['Loaded with your own documents and records', 'Isolated, never used to train anyone else\'s model', 'Managed by us with login access, or handed to you']),
 ('cybersecurity', '23', 'Agentic Security & Network Hardening', 'AI works for the bad guys too. We put it to work for you: agents that watch for threats, with a person in charge.', 'hardening', 'Run an example security check', 'Run the check on a fictional office and read the fix plan. In a real setup, an AI agent watches for the same kinds of weaknesses and a person approves any change.', ['AI is a tool: good people use it to protect, bad people use it to attack. We use it to protect you',  'AI agents that watch for suspicious activity and flag it, inside limits you set', 'A person approves anything that changes your systems', 'Passwords, access, networks, backups and exposed systems', 'Findings explained in plain language', 'Backed by a decade of hands-on security experience']),
 ('payment-recovery', '31', 'Payment Recovery & Collections', 'A team of agents follows up on overdue invoices by email, text and phone, offers payment plans, and hands anything sensitive to a person.', 'recovery', 'Build a follow-up plan for an overdue account', 'Pick an overdue account, set your rules, and see what each agent would do and when. Then try what the customer might say. Nothing is sent or called.', ['A team of agents: reminders by email and text, calls where the rules and the customer\'s consent allow, and a plan agent that offers payment plans inside limits you set', 'Rules built in: allowed hours, contact limits, consent, opt-outs, and a full stop on any dispute or request to stop', 'A person decides disputes, hardship and anything unusual; the agents never threaten or pressure', 'Every contact, reply and decision written down, so you can see exactly what happened', 'Set up with your attorney: collecting money is regulated, and we say plainly what we will not automate']),
 ('guest-journey', '33', 'Restaurant Guest Experience', 'One QR scan starts a welcome offer, a menu that answers questions, a review request, birthday and anniversary greetings, reminders and a bring-a-friend offer, with permission built in.', '', 'Walk one guest through a visit', 'Step through a guest\'s visit, from the code on the table to the reminder texts. Claim the welcome offer, ask the menu helper a question and rate the visit. Nothing is sent or saved.', ['One QR code on the table starts the whole journey: no app to install', 'A welcome offer that ends in 14 days, with a plain permission box before any phone number is kept', 'A menu helper that answers from your own kitchen sheet and always says to tell the server about an allergy', 'A review request that goes to every guest, not only the happy ones, plus a private note to a person', 'Reminder, birthday, anniversary and bring-a-friend texts with STOP, quiet hours and a cap on how often one guest is texted', 'We make no promise about how many guests come back']),
 ('ai-security-checkup', '34', 'AI Security Check-Up', 'We use AI tools, with your permission, to look at your online presence and key systems for known weaknesses, then hand you a ranked fix list and a plan a person walks through with you.', 'hardening', 'Run an example security check', 'Run the check on a fictional office and read the fix plan. In a real check-up, AI tools look at what you own and what is public about your business, a person reviews every finding, and nothing is changed without your approval.', ['AI tools scan your online presence and key systems, only the ones you own and approve', 'Looks for known weaknesses, old software, exposed systems and recently reported weaknesses', 'A ranked fix list: what to do first, and why', 'A person checks every finding, because AI can miss things and can raise false alarms', 'A plain-language plan, and we can help you work through it', 'No promise that anything is perfectly secure: a check-up lowers risk, it does not remove it']),
 ('rewards', 'P', 'Key Rewards', 'One universal rewards balance. Earn at any participating restaurant and use it at any of them.', 'points', 'Try the rewards program', 'Earn from a receipt and use rewards for food.', ['Earn 1 reward per $1 on checked receipts', 'Rewards used only for food at participating restaurants']),
]
EXISTING = {'13': ('Email Automation', '../email/index.html', 'Sorts the inbox and drafts replies that a person approves.'), '16': ('Phone & Text Answering', '../voice/index.html', 'An AI receptionist that answers calls and captures leads.')}  # '24' Sales Partner Network demo taken down at Shane's request (2026-11-05)

def switch():
    items = [('Overview', '../index.html'), ('Voice Services', '../voice/index.html'), ('Email Intelligence', '../email/index.html'), ('All demos', '../index.html#library')]
    return '<nav class="kp-switch" aria-label="KEY Platform demos"><span class="lbl">KEY Platform</span>' + ''.join('<a href="%s">%s</a>' % (h, t) for t, h in items) + '</nav>'

# Optional video per service (slug -> (embed URL, plain link, heading, one honest line)). The video itself is a third-party Instagram reel Shane picked.
VIDEOS = {
 'cybersecurity': ('https://www.instagram.com/reel/Df40DmNSiZK/embed/', 'https://www.instagram.com/reel/Df40DmNSiZK/', 'Watch: AI agents and hackers', 'A short video about AI agents and hackers.'),
 'ai-agents': ('https://www.instagram.com/reel/Df40DmNSiZK/embed/', 'https://www.instagram.com/reel/Df40DmNSiZK/', 'Watch: AI agents and hackers', 'A short video about AI agents and hackers.'),
}
# Latest briefing card on the security services (the video briefing page, credit first). slug -> shown on that service page.
BRIEFING_SLUGS = ('cybersecurity', 'security-technology')
def briefing_block(slug, margin='margin-top:22px'):
    if slug not in BRIEFING_SLUGS: return ''
    return ('<div class="panel" style="%s"><h3>Watch: Patches are now a map for hackers</h3>'
            '<p>Four security headlines and what they mean for a small business. Based on a video by <a href="https://www.instagram.com/mattmurphyai/" target="_blank" rel="noopener">Matt Murphy (@mattmurphyai)</a>, shared with his permission.</p>'
            '<div style="max-width:400px;margin:14px auto 0"><video controls playsinline data-autoplay preload="none" poster="../../video/ai-and-patching-matt-murphy-poster.jpg" aria-label="Video by Matt Murphy: patches are now a map for hackers" '
            'style="display:block;width:100%%;height:auto;aspect-ratio:9/16;background:#05080c;border-radius:16px;border:1px solid var(--key-blue,#00a8e1)">'
            '<source src="../../video/ai-and-patching-matt-murphy.mp4" type="video/mp4">Your browser cannot play this video.</video></div><script src="../../video-autoplay.js" defer></script>'
            '<p style="text-align:center;margin:12px 0 0"><a class="btn btn-primary" href="../../guides/ai-and-patching-why-fast-updates-matter.html">Read the full briefing, listen, or see the fact check</a></p></div>') % margin

# Hosted explainer videos (our own copy of the file, shared by Shane). slug -> (mp4, poster, heading, one honest line, credit note)
HOSTED_VIDEOS = {
 'guest-journey': ('../../video/restaurant-guest-journey-v27.mp4', '../../video/restaurant-guest-journey-poster-v9.jpg', 'Watch: one guest\'s visit, start to finish',
                   'A five-minute animated walk-through of one guest\'s visit, from the code on the table to rewards, events and giveaways, birthday and anniversary greetings, the counter, the owner\'s settings, many languages, and what it looks like for any business. No username or password to remember, just the QR code.',
                   'This animation was made by KeyTechnologies.si for this page.'),
}
# Transcript of the ON-SCREEN WORDS of each hosted video (no speech-to-text here; read frame by frame every 3 s; the seconds between lines are not listed). slug -> list of (time, text)
HOSTED_TRANSCRIPTS = {
 'guest-journey': [
  ('0:00', 'Introducing Restaurant Guest Experience: "One scan starts a welcome offer, rewards, a menu that answers questions, and follow-up that runs on its own." A QR code on the table, no app to install, permission first. "Shown at a restaurant. Built for any business."'),
  ('0:09', 'What it does: a welcome offer (with a plain permission box); a menu that answers (from the kitchen\'s own list); a review request (for every guest); birthday surprises (a note and a treat, when they say yes); anniversary greetings (a reason to celebrate with you); a bring-a-friend offer (new guests, same simple steps). "Texts only go to guests who said yes."'),
  ('0:21', 'The gap: "Most guests visit once." A counter shows 0 follow-up messages sent. "They eat, they leave, and nobody ever follows up."'),
  ('0:32', 'How it starts: "One scan at the table." A QR code on every table. No app to install. Works with the phone camera.'),
  ('0:42', 'No username, no password: a login form (username, password) is crossed out and a QR code takes its place. "Just scan. That\'s it." "Nothing to create. Nothing to remember. Nothing to forget."'),
  ('0:49', 'Step 1, a welcome offer before they order: "A gift before you order. Would you like a FREE APPETIZER on your next visit?" Yes, please! or Maybe later. "A thank-you for coming in. The guest chooses whether to accept."'),
  ('0:59', 'Step 2, capture the dates that matter: "Claim your reward." Name (Mary Johnson), phone, email, birthday (optional) and anniversary (optional). A box is ticked: "Yes, text me offers and greetings from Bella Casa. Reply STOP any time." "Everything beyond a name is the guest\'s choice. Texts need a yes first."'),
  ('1:14', 'Step 3, their reward is ready: FREE APPETIZER for Mary, next visit. Unique code MJ-7K29. 14 days to use it.'),
  ('1:22', 'Step 4, redeemed with one tap: Mary\'s wallet shows her reward, FREE APPETIZER, code MJ-7K29, 11 days left, and a Redeem now button. She taps it, the reward bursts into fireworks, and a REDEEMED card shows the date (Dec 3, 2026), the time to the millisecond (7:42:18.307 PM), and a QR code and number (RX-4821) for the restaurant\'s own system. "One tap. Used instantly, stamped, with a code or QR for your system." The cashier just watches. "Set up to fit your system." Sample screen.'),
  ('1:31', 'Step 5, every visit earns rewards: Mary\'s wallet at Bella Casa. Visits 1 to 4 each add 10 rewards and the balance grows to 40. "No cash value." "Every scan adds rewards to the guest\'s balance."'),
  ('1:40', 'Or snap the receipt (a sample receipt, Bella Casa): a phone camera frames the receipt, there is a flash, and the screen shows "Total found: 42.80", then "Receipt checked" and 43 rewards added. "Take a photo. The total is read for you, and the rewards follow."'),
  ('1:44', 'Step 6, spend them your way (examples): free drink, 15 rewards; free dessert, 25; giveaway entry, 30; special event invitation, 60. "The more they visit, the more they unlock": 3 visits, a free drink; 5 visits, dessert on us; 10 visits, a special event. "You choose what rewards are worth. Examples shown."'),
  ('1:55', 'Step 7, events and giveaways, too (sample numbers): a Saturday party with 200 guests there and a pool of 2,000 rewards shared equally, 10 rewards each; a Friday drawing for dinner for four, every visit earning an entry. "No cash value." "Rewards can power parties, events and giveaways."'),
  ('2:04', 'Better together, two programs and one scan: the Guest Experience (welcome offers, menu answers, reviews, birthdays, anniversaries) and Key Rewards (earn every visit, spend on what you choose, events, giveaways, one wallet) come together. "One welcome, one wallet, one connection to every guest." "The whole guest journey, connected."'),
  ('2:13', 'Step 8, a menu that answers. Guest: "Do you have any chicken dishes?" The menu helper: "Yes! We have 4 chicken dishes": Grilled Lemon Chicken $18, Chicken Parmigiana $20, Chicken Alfredo $19, Crispy Chicken Wings $12. Guest: "Is the chicken gluten-free?" Helper: "Some of it. Chicken Parmigiana and Alfredo contain gluten, but our Grilled Lemon Chicken is naturally gluten-free. Please tell your server about any allergies." "Answers come from the kitchen\'s own list. Allergies: always tell the server."'),
  ('2:37', 'Step 9, every guest is asked: "Thanks for dining, Mary! How was your experience?" Five stars, then "Share it your way: Help others find us": a Leave a Google review button and a Leave a Yelp review button, or send a private note to the manager. "Everyone gets the same links. Anyone can send a private note."'),
  ('2:48', 'Step 10, birthdays are special: a birthday cake and a countdown of 7 days until her birthday. Text: "Happy birthday week, Mary! Your birthday dessert is waiting at Bella Casa." "Just show this text when you come in. We\'d love to celebrate with you." Guest: "We\'ll be there Saturday!" "A note and a treat in birthday week, only for guests who said yes."'),
  ('3:11', 'Step 11, so are anniversaries: two rings, "September 8, 5 years together." Text: "Happy anniversary, Mary and Tom! Celebrate with us this week: a dessert for two is on the house." "Want a quiet corner table? Just reply and we\'ll save one." Guest: "Yes please! Thank you." "A greeting and a reason to celebrate with you, if the guest shared the date."'),
  ('3:31', 'Step 12, the guest stays in control: Text: "Happy birthday week, Mary! A dessert is waiting for you." Guest: "STOP". Reply: "You are unsubscribed from Bella Casa texts. No more messages will be sent." Mary J.: texts off, right away. "STOP works at any time, and it is honored right away."'),
  ('3:40', 'Step 13, guests bring friends: "A treat for you both. Share the offer. Your friend scans the same code." Share with a friend. Same simple steps, same permission rules. "A friend starts their own visit with their own yes or no."'),
  ('3:50', 'For the owner, remember every special day (sample data): 3 birthdays and 2 anniversaries this week. Mary J., birthday, Thursday. Dan and Priya, anniversary, Saturday. Alex T., birthday, Sunday. Sam and Lee, anniversary, Tuesday. Each marked "Greeting ready." Only guests who said yes. "Your week at a glance, so no birthday or anniversary slips by."'),
  ('4:03', 'For the owner, you choose the offers (sample settings for Bella Casa): welcome offer, free appetizer; birthday treat, dessert on the house; anniversary treat, dessert for two; reward good for 14 days. "You decide what to offer. Every reward has an end date."'),
  ('4:12', 'Every language: "In your guests\' language." The welcome offer (a free appetizer on the next visit) shown in Spanish, Chinese, Korean, Vietnamese, Filipino and Arabic, with chips for Spanish, Chinese, Japanese, Korean, Vietnamese, Filipino, Russian, Arabic, Hindi, Portuguese, French, Italian, German, Turkish, Greek and "many more". Sample translations. "Virtually any language, in writing and by voice. A person should check the important wording."'),
  ('4:25', 'Any size: from one small business (a few hundred guests), to a company with many locations (hundreds of thousands), to millions of guests, "the same simple scan." Built on a strong cloud database: secure by design, each business sees only its own guests, no passwords for guests to lose. "Built on a cloud platform designed for millions of guests."'),
  ('4:35', 'Any business, not just restaurants: restaurants, any other business that could need it, and small to big, "we handle it all." Same permission rules, set up for you. "Ask us how it would fit your business."'),
  ('4:46', 'The close: "One scan. Many reasons to come back." Welcome offers, menu answers, reviews, rewards, birthdays, anniversaries, friends, any business. "Texts only go to guests who said yes."'),
  ('4:54', 'The voice: "If you would like to have this for your business, fill out the form, and we\'ll get right back to you." A contact card follows with a Fill out the form button.'),
 ],
}
# Narration for the click-to-play video (read aloud by the visitor's own device voice, step by step with the picture): slug -> [(seconds, text)]
# Times are each scene's start plus 0.8 s (scenes run 20%% slower than the first cut). Keep claims honest: no promises of results.
# Videos whose narration is recorded INTO the mp4 (AI-generated voice, see docs/key-integration/video-sources/narrate_video.py): the page then shows a short note instead of the phone-voice controls.
HOSTED_VOICE_IN_VIDEO = {'guest-journey'}
# Shane, 2026-12-02: point restaurants from the QR walkthrough to Key Rewards (a separate tool; both can give free food; to be linked up later). Plain markup, no promises, no pricing.
# End card over the last seconds of the click-to-play video (video-autoplay.js data-end-card): slug -> dict
HOSTED_ENDCARD = {'guest-journey': {'at': 294.8, 'title': 'Want this for your business?', 'text': "Fill out the form and we'll get right back to you.", 'label': 'Fill out the form', 'href': '../../index.html?from=guest-video#lead-short', 'logo': '../../brand/key-gold.svg', 'site': 'KeyTechnologies.si'}}
HOSTED_NEXT = {'guest-journey': '<div class="next-level" style="margin:0 0 16px;padding:14px 16px;border:1px solid var(--line,#2b3a48);border-radius:14px;background:rgba(0,168,225,.06)"><span class="eyebrow">Next level</span><h2 style="font-size:1.2em;margin:6px 0 8px">Want to go further? Key Rewards is a good upgrade</h2><p style="margin:0 0 10px">The walkthrough above is your own QR program. It welcomes each guest, answers menu questions and keeps in touch under your restaurant\'s name.</p><p style="margin:0 0 10px"><strong>Key Rewards</strong> is a separate service we offer: one rewards balance that guests earn and use across participating restaurants. Both can give out free food, and we plan to have the two work side by side.</p><p style="margin:0 0 12px">Every restaurant is different, and each setup takes time and is unique to you, so we send you a custom quote after a short conversation.</p><div class="action-row"><a class="btn btn-primary" href="../../index.html#contact">Ask for a custom quote</a><a class="btn btn-ghost" href="rewards.html">See Key Rewards &rarr;</a></div></div>'}
HOSTED_NARRATION = {
 'guest-journey': [
  (0.3, "Hi there, and welcome! Let me show you how one scan at the table starts a friendly connection with every guest."),
  (9.2, "Here's what it does. A welcome offer. A menu that answers questions. A review request for every guest. Birthday surprises. Anniversary greetings. And a bring-a-friend offer."),
  (22.4, "Most guests visit once, and then you never hear from them again. No follow-up, ever."),
  (33.2, "It starts with a QR code on the table. The guest scans it with their phone camera. No app to install."),
  (44.0, "Before they even order, they're offered a welcome gift, like a free appetizer. It's their choice to accept."),
  (54.8, "Then they share a few details. A name is enough. Their birthday and anniversary are optional, and they tick a box to say yes to text messages."),
  (70.4, "Their reward comes with a one-of-a-kind code, good for fourteen days."),
  (78.8, "Next, a menu helper answers questions from the kitchen's own list. Ask about chicken, and it shows every chicken dish. Ask about gluten, and it answers honestly, and always reminds the guest to tell the server about any allergy."),
  (105.2, "After the meal, every guest is asked how it went, with the same link to share a review, or a way to send a private note."),
  (117.2, "Birthdays are special. A few days before, your guest gets a warm note and a birthday treat waiting at your restaurant. Only guests who said yes receive these. It's the kind of attention people remember."),
  (141.2, "So are anniversaries. If a guest shared their date, they get a warm greeting and a reason to celebrate with you, like a dessert for two, or a quiet corner table."),
  (162.8, "Reminders are gentle, never spammy. Stop works instantly, quiet hours are respected, and there's a limit on how often anyone is texted."),
  (174.8, "Happy guests bring friends. One tap shares the offer, and the friend decides for themselves."),
  (185.6, "And for you, a simple view of the week: every birthday and anniversary coming up, so no special day slips by. This is sample data."),
  (200.0, "One scan. Many reasons to come back. Restaurant Guest Experience."),
 ],
}
# What needs care in a hosted video (honest wording): slug -> text shown under it
HOSTED_CARE = {
 'guest-journey': 'What needs care: the people, restaurant, prices and codes in this video are made up. The gluten-free answer is an example only. A real menu helper answers only from the kitchen\'s own written list and says so when it does not know, and a guest with an allergy should always tell the server. Birthdays and anniversaries are optional for the guest, and greetings and reminders go only to guests who agreed, with STOP honored. The translations in the language scene are samples; AI translation is strong for everyday wording, and anything important should be checked by a person who speaks the language. The rewards, events, giveaways, numbers and examples in this video are samples: rewards have no cash value, and the terms are reviewed by an attorney before anything like this goes live. Reviews: guests can leave a review on Google or Yelp. Yelp asks businesses not to ask customers for reviews, so check Yelp\'s current rules before you use it. Nobody can promise how many guests come back, and we do not.',
}
HOSTED_META = {  # for the VideoObject markup
 'guest-journey': dict(name="Restaurant guest experience: one guest's visit, start to finish", dur='PT5M', date='2026-12-02', share_text="Watch one restaurant guest's visit, from a QR code on the table to birthday and anniversary greetings.", desc='An animated example of one restaurant guest: a QR code on the table, a welcome offer with a permission box, an AI menu helper, a review request, birthday and anniversary greetings, reminder texts, and a bring-a-friend offer. Made-up restaurant and guest.'),
}
def hosted_hero(slug, label, title, tag):
    """Hero for a service whose page IS a video: two columns on a computer (video left, words right), one column on a phone."""
    v = HOSTED_VIDEOS.get(slug)
    if not v: return None
    import json as _json
    care = HOSTED_CARE.get(slug); tr = HOSTED_TRANSCRIPTS.get(slug); m = HOSTED_META.get(slug)
    css = ('<style>.vhero{display:grid;grid-template-columns:minmax(0,1fr);gap:18px 40px;align-items:start}'
           '.vhero .vh-video{max-width:400px;min-width:240px;margin:0;width:100%}'
           '.vhero .vh-side>*:first-child{margin-top:0}'
           '@media(min-width:900px){.vhero{grid-template-columns:minmax(260px,400px) minmax(0,1fr)}'
           '.vhero .vh-video{grid-column:1;grid-row:1 / span 2;margin:0;position:sticky;top:16px;max-width:min(400px,max(260px,calc((100vh - 290px) * 0.5625)))}'
           '.vhero .vh-head{grid-column:2;grid-row:1;align-self:end}.vhero .vh-side{grid-column:2;grid-row:2}}</style>')
    head = '<div class="vh-head"><span class="eyebrow">%s &middot; Demo</span><h1 style="margin-top:10px">%s</h1></div>' % (label, esc(title))
    share_attrs = (' data-share data-share-title="%s" data-share-text="%s"' % (esc(title), esc(m['share_text']))) if m and m.get('share_text') else ''
    nar_list = None if slug in HOSTED_VOICE_IN_VIDEO else HOSTED_NARRATION.get(slug)   # voice already inside the video file: no phone-voice narration
    nar_attr = (' data-narration="%s"' % esc(_json.dumps([[t, x] for t, x in nar_list]))) if nar_list else ''
    voice_ui = ('<button type="button" class="btn btn-ghost" data-voice-toggle style="width:100%%;margin-top:10px;min-height:44px">Narration: on</button><p class="micro" style="margin:8px 0 0;text-align:center">Narrated by your device\'s built-in voice, so it sounds a little different on each phone.</p><button type="button" class="btn btn-ghost" data-voice-test style="width:100%%;margin-top:10px;min-height:44px">Sound check: tap to hear the voice</button><p class="micro" data-voice-status role="status" aria-live="polite" style="margin:8px 0 0;text-align:center;min-height:1.4em"></p>') if nar_list else ''
    if slug in HOSTED_VOICE_IN_VIDEO: voice_ui = '<p class="micro" style="margin:10px 0 0;text-align:center">Narrated by an AI-generated voice. Turn the sound up to hear it.</p>'
    share_btn = ('<button type="button" class="btn btn-primary" data-share-btn style="width:100%%;margin-top:12px;gap:10px;display:flex;align-items:center;justify-content:center"><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true" focusable="false"><path d="M14 4.5l7.5 7.2-7.5 7.3v-4.2c-5.2 0-8.6 1.4-11 5.2.7-6.2 4.1-10.8 11-11.5z"/></svg>Share with a friend</button>') if share_attrs else ''
    endcard_attr = (" data-end-card='%s'" % _json.dumps(HOSTED_ENDCARD[slug], separators=(',', ':')).replace("'", '&#39;').replace('%', '%%')) if slug in HOSTED_ENDCARD else ''
    video = ('<div class="vh-video"><video controls playsinline data-click-to-play data-autoplay data-wait-tap' + endcard_attr + ' preload="none" poster="%s" aria-label="%s"' + share_attrs + nar_attr + ' '
             'style="display:block;width:100%%;height:auto;aspect-ratio:9/16;background:#05080c;border-radius:16px;border:1px solid var(--key-blue,#00a8e1)">'
             '<source src="%s" type="video/mp4">Your browser cannot play this video.</video><script src="../../video-autoplay.js" defer></script>' + share_btn + voice_ui + '</div>') % (v[1], esc(v[2]), v[0])
    side = '<div class="vh-side"><p class="lead" style="margin:0 0 12px">%s</p><p style="margin:0 0 12px">%s</p>' % (esc(tag), esc(v[3]))
    if care:
        k, _, rest = care.partition(': ')
        side += '<p style="margin:0 0 16px;padding:12px 14px;border-left:3px solid var(--key-blue,#00a8e1);background:rgba(0,168,225,.08);border-radius:0 10px 10px 0;font-size:.95em"><strong>%s:</strong> %s</p>' % (esc(k), esc(rest))
    side += '<div class="action-row" style="margin:0 0 16px"><a class="btn btn-primary" href="../../index.html#contact">Talk to us about this</a><a class="btn btn-ghost" href="../index.html#library">See all demos</a></div>'
    if HOSTED_NEXT.get(slug): side += HOSTED_NEXT[slug]
    if tr:
        side += ('<details style="margin:0 0 12px;border:1px solid var(--line,#2b3a48);border-radius:12px;padding:0 14px"><summary style="cursor:pointer;min-height:44px;display:flex;align-items:center;font-weight:700">Read the transcript (tap a time to play from there)</summary>'
                 '<p class="micro" style="margin:0 0 8px">Written from the words shown on screen. Seconds between the lines are not listed.</p>'
                 '<ol style="list-style:none;margin:0 0 12px;padding:0">%s</ol></details>') % ''.join('<li style="margin:0 0 8px"><button type="button" data-seek="%d" data-nogesture="1" aria-label="Play from %s" style="font:inherit;font-weight:800;color:var(--key-blue,#00a8e1);background:none;border:0;padding:6px 8px 6px 0;min-height:44px;cursor:pointer;text-decoration:underline">%s</button> %s</li>' % (int(t.split(':')[0]) * 60 + int(t.split(':')[1]), t, t, esc(x)) for t, x in tr)
    side += '<p class="micro" style="margin:0">%s</p>' % esc(v[4])
    if m:
        ld = {"@context": "https://schema.org", "@type": "VideoObject", "name": m['name'], "description": m['desc'],
              "thumbnailUrl": "https://keytechnologies.si/" + v[1].replace('../../', ''), "uploadDate": m['date'], "duration": m['dur'],
              "contentUrl": "https://keytechnologies.si/" + v[0].replace('../../', ''), "inLanguage": "en",
              "publisher": {"@type": "Organization", "name": "KeyTechnologies.si", "url": "https://keytechnologies.si/"}}
        side += '<script type="application/ld+json">%s</script>' % _json.dumps(ld)
    side += '</div>'
    return '<div class="hero vhero">%s%s%s%s</div>' % (css, head, video, side)

def video_block(slug):
    if slug in HOSTED_VIDEOS: return ''  # hosted videos sit at the top of the page (right under the title)
    v = VIDEOS.get(slug)
    if not v: return briefing_block(slug)
    reel = ('<div class="panel" style="margin-top:0"><h3>%s</h3><p>%s</p>'
            '<div style="max-width:400px;margin:14px auto 0;border-radius:16px;overflow:hidden;background:#000"><iframe src="%s" title="%s" loading="lazy" allowfullscreen scrolling="no" allow="encrypted-media; picture-in-picture; fullscreen" style="display:block;width:100%%;height:min(720px,150vw);border:0"></iframe></div>'
            '<p style="text-align:center;margin:12px 0 0"><a href="%s" target="_blank" rel="noopener">Watch it on Instagram</a></p></div>') % (esc(v[2]), esc(v[3]), v[0], esc(v[2]), v[1])
    if slug not in BRIEFING_SLUGS: return reel.replace('margin-top:0', 'margin-top:22px', 1)
    return '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%%,340px),1fr));gap:22px;margin-top:22px;align-items:start">%s%s</div>' % (reel, briefing_block(slug, 'margin-top:0'))

def page(i, s):
    slug, num, title, tag, widget, head, how, bullets = s
    prev = S[i - 1] if i > 0 else None
    nxt = S[i + 1] if i < len(S) - 1 else None
    nav = '<div class="demo-strip" style="margin-top:26px">'
    nav += ('<a href="%s.html">&larr; %s</a>' % (prev[0], prev[2])) if prev else '<span></span>'
    nav += ('<a href="%s.html">%s &rarr;</a>' % (nxt[0], nxt[2])) if nxt else '<a href="../index.html#library">All demos &rarr;</a>'
    nav += '</div>'
    label = ('New' if num == '00' else 'Service %s' % num) if num != 'P' else 'Key Rewards'
    cta = '<a class="btn btn-primary" href="../../index.html#contact">Talk to us about this</a>' if num != 'P' else '<a class="btn btn-primary" href="../../rewards.html">Join Key Rewards</a>'
    ghost = '<a class="btn btn-ghost" href="../../index.html#services">See all services</a>' if num != 'P' else '<a class="btn btn-ghost" href="../index.html#library">All demos</a>'
    if widget:
        tryit = '<div class="sectionhead"><div><span class="eyebrow">Try it</span><h2>%s</h2></div></div>\n<p class="lead">%s</p>\n<div id="widget"></div>' % (esc(head), esc(how))
        about = 'Everything here is fictional sample data that runs in your browser. Nothing is sent, posted, booked or charged, and nothing is connected to a real system.'
        tail = '<script src="../demo-widgets.js"></script><script>KPD.mount(%r,document.getElementById("widget"));</script>' % widget
    else:  # a video page: no interactive widget (Shane, 2026-12-02: the video is what people should see)
        tryit = ''
        about = 'Everything in this video is fictional sample data: a made-up restaurant and guest. Nothing is sent, posted, booked or charged, and nothing is connected to a real system.'
        tail = ''
    body = '''<section class="page active" style="display:block;padding-top:6px">
<a class="kp-back" href="../index.html#library">&larr; All demos</a>
%s
%s
%s
%s
<div class="two-columns" style="margin-top:22px"><div class="panel"><h3>What you get</h3><ul style="margin:10px 0 0;padding-left:18px">%s</ul></div>
<div class="panel"><h3>About this demo</h3><p>%s A real project starts with your own information and a review of what is safe to automate.</p><div class="action-row">%s%s</div></div></div>
%s</section>''' % (hosted_hero(slug, label, title, tag) or ('<div class="hero"><span class="eyebrow">%s &middot; Demo</span><h1 style="margin-top:10px">%s</h1><p>%s</p></div>' % (label, esc(title), esc(tag))), tryit, ('<div data-rr-where style="margin-top:26px"></div><script src="../rr-map.js"></script>' if num == 'P' else ''), video_block(slug), ''.join('<li>%s</li>' % esc(b) for b in bullets), about, cta, ghost, nav)
    # a video-only page carries its own plain disclosure (the "What needs care" box and the About panel), so no separate banner there (Shane, 2026-12-02)
    notice = ''   # 2026-12-03 (Shane): the DEMO banner is removed from every page; the About panel still says the data is made up
    root = '../../'
    return '''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>%s demo | KeyTechnologies.si</title><meta name="description" content="%s"><meta name="theme-color" content="#0f171e">
<link rel="icon" href="%sapple-touch-icon.png"><link rel="apple-touch-icon" href="%sapple-touch-icon.png">
<link rel="stylesheet" href="/fonts/lato.css">
<link rel="stylesheet" href="../site-base.css"><link rel="stylesheet" href="../kp.css"></head><body>
%s
%s
%s
<main id="main" class="wrap kp-main">
%s
%s
</main>
%s
<div id="toast" role="status" aria-live="polite"></div>
%s
<script src="../kp-sound.js" defer></script><script src="../kp-tour.js"></script><script src="../lead-send.js"></script><script src="../kp-followup.js"></script>%s
</body></html>''' % (esc(title), esc(tag), '../../', '../../', fix(HEADER, root), fix(MENU, root), notice, switch(), body, fix(FOOTER, root), BURGER, tail)

def esc(t):
    return t.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;').replace('"', '&quot;')

os.makedirs(OUT, exist_ok=True)
for i, s in enumerate(S):
    open(OUT + s[0] + '.html', 'w', encoding='utf-8').write(page(i, s))
print('wrote', len(S), 'pages')

# machine-readable list for the hub and the homepage
import json
CAT = {'00': 'Dashboards & Rewards', '01': 'Marketing & Content', '09': 'Marketing & Content', '14': 'Marketing & Content',
       '13': 'Customers & Communication', '16': 'Customers & Communication', '06': 'Customers & Communication', '15': 'Customers & Communication', '17': 'Customers & Communication',
       '02': 'AI Systems & Strategy', '04': 'AI Systems & Strategy', '08': 'AI Systems & Strategy', '11': 'AI Systems & Strategy', '22': 'AI Systems & Strategy',
       '03': 'Operations & Sales', '05': 'Operations & Sales', '07': 'Operations & Sales',
       '10': 'Websites & Security', '12': 'Websites & Security', '25': 'Websites & Security', '28': 'Marketing & Content', '29': 'Websites & Security', '30': 'Operations & Sales', '31': 'Customers & Communication', '33': 'Customers & Communication', '35': 'Websites & Security', '19': 'Websites & Security', '20': 'Websites & Security', '21': 'Websites & Security', '23': 'Websites & Security', '34': 'Websites & Security',
       '18': 'Training & Rewards', 'P': 'Training & Rewards'}
lst = [{'slug': s[0], 'num': s[1], 'title': s[2], 'tag': s[3], 'cat': CAT[s[1]], 'thumb': 'demos/thumbs/%s.jpg' % s[0], 'href': 'demos/%s.html' % s[0]} for s in S]
for n, (t, h, tg) in EXISTING.items():
    lst.append({'slug': h, 'num': n, 'title': t, 'tag': tg, 'cat': CAT[n], 'thumb': 'demos/thumbs/%s.jpg' % h.replace('../', '').split('/')[0], 'href': h.replace('../', '')})
lst.sort(key=lambda x: (x['num'] == 'P', int(x['num']) if x['num'].isdigit() else 99))
json.dump(lst, open(SITE + 'key-platform/demos/list.json', 'w'), indent=1)

# keep the indexable demos indexable after a rebuild
import sys as _s, os as _o
_s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__)))
import apply_demo_seo
apply_demo_seo.run()

# the home-page service cards follow the same list (all services visible, grouped); run here so a new service always gets its card
import build_services_grid  # noqa: F401  (runs on import)
