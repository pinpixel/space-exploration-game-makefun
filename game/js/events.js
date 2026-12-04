'use strict';
/* EMBERWAKE — events.js
 * Hazards and encounters. Each event offers three choices and every choice
 * moves resources, hull or position — none is a free pass. apply(fx) does
 * the work through the small fx facade main.js provides and returns the
 * sentence the log records. */

const EVENTS = [
  {
    id: 'squall',
    title: 'Micrometeor Squall',
    text: 'A shredded comet tail crosses your course — a sleet of gravel moving at orbital speed, straight through the lane ahead.',
    choices: [
      { label: 'Ride it out', hint: 'The hull takes the beating', apply(fx) { fx.damage(10); return 'Pellets drummed the hull like thrown gravel. Hull -10.'; } },
      { label: 'Burn hard to dodge', hint: 'Costs 4 fuel', apply(fx) { fx.lose('fuel', 4); return 'A long, thirsty burn walks the Lantern clear of the sleet. Fuel -4.'; } },
      { label: 'Tow a sensor through it', hint: 'Gain data, take some hits', apply(fx) { fx.gain('data', 3); fx.damage(5); return 'The towed sensor maps the whole swarm before a stone kills it. Data +3, hull -5.'; } },
    ],
  },
  {
    id: 'flare',
    title: 'Solar Flare Front',
    text: 'The star ahead throws off a flare front. Radiation is already ticking on the hull counters and the plasma wave is minutes out.',
    choices: [
      { label: 'Shelter in the ship\'s shadow', hint: 'Costs 2 fuel holding position', apply(fx) { fx.lose('fuel', 2); return 'You hold station in the one safe cone of shadow until the front passes. Fuel -2.'; } },
      { label: 'Ride the flare', hint: 'Hull damage, but rich readings', apply(fx) { fx.damage(7); fx.gain('data', 2); return 'The Lantern surfs the edge of the flare, instruments drinking deep. Data +2, hull -7.'; } },
      { label: 'Scoop the plasma', hint: 'Gain fuel, scorch the scoops', apply(fx) { fx.gain('fuel', 3); fx.damage(6); return 'Charged plasma fills the scoops — and pits them badly. Fuel +3, hull -6.'; } },
    ],
  },
  {
    id: 'echo',
    title: 'A Distress Echo',
    text: 'A freighter beacon repeats an old mayday two systems off your lane. It may be a wreck, a trap, or someone still waiting.',
    choices: [
      { label: 'Answer it', hint: 'Costs 2 fuel to divert', apply(fx) { fx.lose('fuel', 2); fx.gain('credits', 18); return 'A grateful ore-hauler, holed but alive, pays salvage rates for your spare sealant. Credits +18, fuel -2.'; } },
      { label: 'Log it and hold course', hint: 'No cost, no gain', apply(fx) { return 'You log the echo for the Port authorities and hold your course. The signal fades behind you.'; } },
      { label: 'Ping it with the deep scanner', hint: 'Gain data from a safe distance', apply(fx) { fx.gain('data', 3); return 'The deep ping maps the wreck field without entering it: a burnt freighter, long cold. Data +3.'; } },
    ],
  },
  {
    id: 'pod',
    title: 'Rogue Cargo Pod',
    text: 'An unmarked cargo pod tumbles across your bow, seals intact, manifest plate burned away. It masses about six tonnes.',
    choices: [
      { label: 'Haul it in', hint: 'Gain ore', apply(fx) { fx.gain('ore', 6); return 'Inside: unrefined ore bricks, stamped by a mine that closed a decade ago. Ore +6.'; } },
      { label: 'Scan and release it', hint: 'Gain data', apply(fx) { fx.gain('data', 3); return 'The scan reads its whole cargo history — a smuggler\'s ledger in isotope ratios. Data +3.'; } },
      { label: 'Nudge it toward the Port', hint: 'Gain credits', apply(fx) { fx.gain('credits', 14); return 'You tag the pod and nudge it portward; the harbourmaster pays the finder\'s fee at once. Credits +14.'; } },
    ],
  },
  {
    id: 'slingshot',
    title: 'A Clean Slingshot Line',
    text: 'Your plotter finds a perfect gravity slingshot around the system\'s giant — a free ride down your course, if your nerve and your hull both hold.',
    choices: [
      { label: 'Take the slingshot', hint: 'Next jump is free, hull strains', apply(fx) { fx.freeJump = true; fx.damage(4); return 'The Lantern groans around the giant and comes out fast and free. Your next jump costs no fuel. Hull -4.'; } },
      { label: 'Plot the safe course', hint: 'Costs 2 fuel', apply(fx) { fx.lose('fuel', 2); return 'You take the long, dull, safe way around. Fuel -2.'; } },
      { label: 'Study the line instead', hint: 'Gain data', apply(fx) { fx.gain('data', 4); return 'You fly the approach three times with instruments out, charting the gravity well. Data +4.'; } },
    ],
  },
  {
    id: 'barnacles',
    title: 'Crystal Hull Growth',
    text: 'Something crystalline is growing on the hull — beautiful, faintly musical, and quietly eating the plating\'s outer layer.',
    choices: [
      { label: 'Scrape it off by hand', hint: 'Gain ore from the crystals', apply(fx) { fx.gain('ore', 3); return 'An hour on the hull with a scraper. The crystals are a saleable silicate. Ore +3.'; } },
      { label: 'Burn it off with the drive', hint: 'Costs 3 fuel', apply(fx) { fx.lose('fuel', 3); return 'A short drive burn cooks the growth off clean. Fuel -3.'; } },
      { label: 'Leave it and sell samples', hint: 'Gain credits, growth keeps nibbling', apply(fx) { fx.gain('credits', 12); fx.damage(3); return 'A Port xenobotanist buys samples sight unseen. The rest keeps nibbling. Credits +12, hull -3.'; } },
    ],
  },
];
