# Johnny Mac's Rewards and Ordering App: design brief

Built by KeyTechnologies.si for its client, Johnny Mac's Sports Bar & Grill (Henderson, Nevada, since 1983, originally from Buffalo, New York).
Live demo (private, sample data): https://keytechnologies.si/johnny-macs-demo/rewards.html
Source file: `sites/key-technologies/johnny-macs-demo/rewards.html` (one self-contained HTML file: CSS and JavaScript inline, images in `johnny-macs-demo/img/`).

## What I want from you
Make this app look better: slicker, warmer and more appetizing, still fast and simple. Keep every rule in "Hard rules" below.
Reply with one finished `rewards.html` (HTML, CSS and JavaScript in one file, no libraries, no outside fonts or scripts, no trackers) plus a short list of what you changed and why.

## The app in one sentence
A guest signs in with an email link (no password), looks at the menu and specials, orders for pickup, and earns and spends loyalty points. Rewards and ordering live in one place.

## Exactly three screens
1. **Sign in** (a pop-up over the page; the page behind stays locked)
   - Fields: first name, email. Button: "Email me my sign-in link".
   - No username, no password, no phone number as a login (a phone number can be used by someone else to take points).
   - After the button: "Check your email, tap the link on this phone." In the demo a button stands in for the emailed link.
   - Text: "Everyone who signs up gets 20 points and a free slice of pizza or a free cheesecake."
   - A "See the menu first" link opens the printed menu picture full screen (zoom in / close).
2. **Menu and order**
   - Under a banner photo of the front of the original Boulder Highway restaurant, a gold band "44 Years of tradition, since 1983" and a header with a call button and Log out.
   - Two tabs: Menu & Order | My Rewards.
   - Strip: "You have N points", buttons "Printed menu" and "Specials by day", and a strip "Today: <special>".
   - "Popular" photo grid (6 items with real photos), then the full menu in collapsible categories (name and price on one line, description and Add button on the next; plus/minus counter after adding).
   - Printed menu card, "Specials by day" list (today highlighted), and the specials graphic.
   - A gold "View cart (n) $total" bar at the bottom opens the cart: items, total, **pickup location (all three locations as tappable cards)**, "Place my order", then a confirmation with an order number, about 20 minutes, and points earned.
   - Pay when you pick up. Tax is added at the register. No payment is taken in the app.
3. **My rewards**
   - Welcome back, points card with progress to the next reward, the welcome gift (one real photo, two buttons: pizza slice or cheesecake, pick one), rewards grid, all three locations, how it works, activity.
   - Redeeming a reward or the gift adds the item to the cart as free and shows a one-time counter code with the time.

## Rewards rules (sample numbers, the restaurant decides the real ones)
- 20 points for signing up. **1 point for every $10 spent, rounded up** (an order of $69.65 earns 7 points). Sample numbers, the restaurant decides.
- Points never expire (the restaurant can choose to expire them; the guest always sees which).
- Redeeming is one tap, one time: the button locks and cannot be pressed again (also after a reload).
- Rewards sample list (points): Garlic Bread 10, Signature Cannolis 15, Henderson Burger 25, Buffalo Wings 30, Roast Beef 35, Cheese Pizza 50.
- Rewards have no cash value and are a perk, never money.

## Brand and look
- Pub style: deep green and cream, gold call-to-action. Irish pub, Buffalo Bills, American flag. Fonts: Lato (self-hosted), headings bold and italic for ribbons.
- Colors now: page green `#0e4426` (deep `#06240f`), card cream `#f3e8cb`, tan edge `#d6c48c`, brand green `#0f5d34`, dark green `#0b3d1f`, gold `#ffd400`, ink `#1d1a12`, muted text `#6b6246`.
- The page background was red brick; the owner did not like red against green, so it is now green with a very faint shamrock pattern. Open to a better idea.
- Cards: cream with a tan edge, soft rounded rectangles (radius 12 to 14 px). Section titles are green ribbons (now cream ribbons with green text).
- Photos must look appetizing: real food photos only, consistent crop (4:3 or 3:2), no cartoons, no emoji, no stock illustrations. If there is no photo for an item, show no picture (or the shamrock logo), never a drawing.

## Hard rules
- Fit every screen: iPhone (320 to 430 px wide), Android, iPad, laptop and wide desktop. No sideways scrolling, nothing cut off, nothing overlapping (check images especially). Respect iPhone safe areas and the Android address bar (use 100dvh, env(safe-area-inset-*)).
- No word alone on a line: the last line of any wrapped text must have at least three words (join the last three words with non-breaking spaces).
- No pill shapes. Chips, tags, tabs and buttons are soft rectangles (radius about 8 to 12 px). Only true circles (radio dots) are round.
- Buttons are not huge: about 36 to 46 px high. People of every age use it, but it should not look oversized.
- Phone numbers are always tap-to-call (`tel:` links).
- Bottom of the app says: "Built by KeyTechnologies.si" (linked).
- Plain, friendly words: "points" and "rewards" (not "Key Rewards", that is a different network). Say what a thing is or does; no sales talk and no talk of difficulties.
- No outside hosts at all (fonts, scripts, images, analytics). Everything is inline or in `img/`.
- Treat all guest text as text, never as HTML (use `textContent`).
- No card number fields. Payment is at the restaurant.
- Accessibility: real buttons, visible focus, labels on inputs, alt text on photos, readable contrast.

## Locations (from the restaurant's own website, November 2026; Cedar City needs confirming)
| Name | Address | Phone | Hours |
|---|---|---|---|
| Boulder Highway, Henderson, the original | 842 S Boulder Hwy, Henderson, NV 89015 | 702-564-2121 | Mon to Thu 11 AM to 10 PM, Fri 11 AM to 11 PM, Sat 11 AM to 10 PM, Sun 11 AM to 9 PM. Happy hour Mon to Fri 3 to 6 PM. |
| Water Street Tavern, Henderson | 117 S Water Street, Henderson, NV 89015 | 702-234-0907 | Mon to Thu 10 AM to 10 PM, Fri and Sat 9 AM to 12 AM, Sun 9 AM to 10 PM. Live band Fri and Sat 8 PM to 12 AM. |
| Cedar City, Utah (newest) | 2605 N Main St #130, Cedar City, UT 84721 (confirmed on the restaurant's own website) | 435-708-0220 | Same as Boulder Highway. Call to order for pickup or delivery; delivery 11 AM to 8 PM daily. |

Each location card shows address, a tap-to-call button, a Directions link (Google Maps link only), an "Open now / Closed now" badge computed in that location's time zone (Pacific for Nevada, Mountain for Utah), and hours that fold open.
Say "Henderson" for the two Nevada locations. The photos still say Las Vegas because that is in the restaurant's own artwork.

## Menu with prices (from the printed menu; wing prices and pizza sizes are NOT on it, so the two wing lines are sample prices and the pizza sizes are a guess)
- **Daily deals**: Henderson Special 9.95 (8 oz. cheeseburger, fries and a drink); Small Henderson Special 8.95 (2 slices of pizza, fries and a drink); Family Night Special 49.95 (six 16" pizzas with 1 topping, house salad and a pitcher of soda); Johnny Mac's Famous Ribs Rack 26.95 (half rack with fries); Boneless Wings on Wednesdays 12.95 (your choice of sauce).
- **Famous wings** (sample prices): Buffalo Wings 2 lb 22.95, 5 lb 49.95. Sauces: Hot, Medium, Mild, Suicide, Garlic BBQ, Teriyaki, Spicy Parmesan, Lemon Pepper, Mango Habanero, Mesquite BBQ.
- **Appetizers**: Homemade Mozzarella Sticks 9.95; Panko Breaded Mushrooms 9.95; Panko Breaded Caps 9.95; Panko Breaded Zucchini Sticks 9.95; Panko Breaded Pickle Spears 8.95; Homemade Garlic Bread 8.95; Open Faced Roast Beef with garlic butter, toasted slices and mozzarella 8.95.
- **Chicken fingers** (plain or tossed in a signature sauce): (5) Finger Basket 15.95; (10) Fingers 21.95.
- **House specialty pizzas**: Traditional NY Cheese 14.95 / 17.95; Classic Pepperoni 16.95 / 19.95; Johnny Mac Special 17.95 (pepperoni, sausage, mushrooms, onions, sliced green peppers, extra cheese); Meat Lovers 17.95; Hawaiian 16.95; California White 17.95; Tomato, Basil, Garlic 16.95; 3 Cheese 16.95; Meatball Marinara 17.95; Vegetarian 17.95; Build Your Own 16.95 (each extra topping 1.50; add chicken 3.50, extra cheese 2.75).
- **Salads**: Johnny Mac's House Salad 10.95; Caesar 12.95; Antipasto 13.95.
- **Sides**: Garlic Bread (6) 8.95; Basket of Onion Rings 9.95; Basket of French Fries 4.95; Homemade Creamy Coleslaw 5.95; Kettle Cooked Bag of Chips 1.95; Bread Sticks with Marinara 8.95; Ranch or Bleu Cheese 0.70.

## Specials by day
- Every day: Buffalo, New York famous BBQ wings.
- Sunday: Buffalo's Famous Roast Beef on a Kimmelweck roll with au jus, horseradish and fries; also a 16" 1-item pizza.
- Monday: Homemade Meatloaf with mashed potatoes, gravy and mixed veggies.
- Tuesday: Corned Beef and Cabbage ("Best in town").
- Wednesday: Half-price pizza (dine in only); boneless wings.
- Thursday: 2 for 1 Spaghetti and Meatballs.
- Friday: Pub Style Fish Fry with coleslaw, fries and tartar sauce; also a beer battered jumbo shrimp basket and the famous roast beef.
- Saturday: Buffalo's Famous Roast Beef.
The top of the menu screen shows today's special (Las Vegas time).

## Photos that exist today
Real photos from the restaurant's own Instagram (@johnnymacssportsbar, sent by the owner of the project as screenshots, so they are small, about 430 px wide; originals wanted): cheeseburger in paper, buffalo wings with celery and dip, lemon pepper wings, wings in orange sauce, cheese pizza slice with a cheese pull, white pizza with jalapenos. Also from the restaurant's own website and print artwork: storefront with flags (banner), printed menu picture, weekly specials graphic, garlic bread, cannolis, roast beef sandwich, corned beef and cabbage, spaghetti and meatballs.
No photo of cheesecake and none for most menu items. More real photos are coming; every item should end up with its own real photo.

## Technical notes
- State (cart, points, signed-in flag) is kept in the browser's `localStorage` in the demo only. Real version: server accounts, emailed one-time links, staff screen to confirm orders and redeem codes, payment service. None of that exists yet.
- Real sign-in plan: first name and email, we email a long random one-time link (single use, short life); the phone stays signed in; optional Face ID or passkey later. The phone number is never a way in. Redeem codes are single use, expire in a couple of minutes and are confirmed by staff.
- Test sizes used so far: 320, 360, 390, 412, 430, 768, 1024, 1280, 1440 and 1920 px wide, and a phone turned sideways (844 by 390).

## Open questions for the restaurant
Real wing prices, pizza sizes, the correct Cedar City address and phone, whether Cedar City takes online orders, who pays for the welcome gifts, one welcome gift per email, and real food photos for every menu item.

## UPDATE 2026-12-15: real prices from their online ordering menu (Toast)
Shane sent screenshots of the Toast online menu. The app's menu, prices and categories now follow it (Specials and deals, Famous wings, Pizzas, Ciabatta bread, Pasta dinners, Sandwiches and subs, Chicken fingers and ribs, Appetizers, Salads, Kids menu, Desserts and shakes, Sides and dips, Wing sauce on the side, Dressing sides).
Henderson Special 16" is $59.95 (5 lb wings plus a large pizza); small 12" is $48.95; Family Night Special $65.95. Wings, Burgers and Appetizers added 2026-12-15 (second set of screenshots).
Water Street phone: 702-234-0907 (from Toast, chosen by Shane 2026-12-15; their website shows 725-214-7317).

## UPDATE 2026-12-15 (later): sign-up and welcome gift
- Join screen (default): first name, email, birthday (month and day, optional), anniversary (month and day, optional). "Already a member? Sign in" switches to an email-only sign-in. Dates show on My Rewards under "Your special days".
- Welcome gift is now a free appetizer (garlic bread or mozzarella sticks), not a dessert or a pizza slice (Shane 2026-12-15; Johnny Mac's still to confirm which appetizers).
- Email sign-in link: built on Firebase Auth, off until the console step (docs/key-integration/johnny-macs-email-signin.md).
