# Interrogation bank

Sixty-six questions a judge could ask about Sahayatri, and the honest answer to each.
Compiled 17 September 2026, after the online round.

**Risk** marks a question that threatens the thesis. **Open** marks one we genuinely cannot
answer yet — saying so is better than bluffing in a room that contains one engineer.
**Checked** marks an answer verified against a source on the date above.

A browsable, searchable version of this document is published at
<https://claude.ai/artifact/5pfqtDtH2Ux859Bu5t1BiN>.

---

## Four things the research changed

**1. The mandate already landed, and it is far bigger than the deck assumes.**
GPS became mandatory on long-distance buses in January 2026. The finalised guideline adds
front and rear dashcams, cabin cameras, and an AI driver-monitoring system watching for
smoking, phone use and distraction. "Nothing sees it coming" is no longer true as written.

**2. A 1 Hz tracker can estimate lateral acceleration, so our sharpest line is overstated.**
The mandated VLTD reports every second. Doppler heading change times speed yields lateral
load. On a 39 m hairpin at 15 m/s that is 22° of heading per sample — plainly detectable.
The blindness argument has to move to gorge multipath, transients and tamper, which hold.

**3. Nepali motor insurance is tariff-priced, so the discount slide is not currently legal.**
Premiums follow the NIA Motor Insurance Tariff Directive 2073: engine capacity, vehicle age,
declared value. An insurer cannot price a careful fleet lower even if we prove it is careful.
Near-term insurer value is claims forensics and fraud, not pricing.

**4. A consumer safety app will not get installed, and we should stop implying it will.**
The realistic paths are institutional handsets first, an SDK inside a ticketing app second,
and a standalone consumer app never. This changes the go-to-market, not the physics.

---

## A · Sensing and capture

*What a handset actually does for six hours between Kathmandu and Pokhara.*

**A1. What exactly does a phone record, and at what rate?**
Three-axis accelerometer and gyroscope at 50 Hz while the vehicle is moving, magnetometer at
10 Hz, barometer at 1 Hz, GNSS position and Doppler velocity at 1 Hz. That matches what
commercial telematics SDKs run in the driving state, so it is a proven duty cycle rather than
a guess. 50 Hz is not arbitrary: body-roll and suspension modes on a heavy vehicle sit around
1–3 Hz, and the transients we care about — a steering correction, a wheel dropping off a
broken edge — carry energy to roughly 15 Hz.

**A2. Continuous recording, or only when something happens?**
Continuous capture, event-gated retention. The raw 50 Hz stream lands in a rolling on-device
buffer and is reduced immediately to 1 Hz features: lateral load, longitudinal load, yaw rate,
speed, heading, position, road grade, confidence. The raw buffer is then discarded. The
exception is threshold crossings: when lateral load passes 0.30 g the app keeps the full-rate
window from ten seconds before to ten seconds after. Event-only capture would be wrong here,
because the product needs to know which corners are taken safely as well as which are not — a
corner nobody ever loads up is evidence too.

**A3. Does the passenger have to press start and stop?**
No, and that is not a nice-to-have. Any design requiring a deliberate tap at the start of a
six-hour journey loses most of its data to forgetfulness. Detection runs off the operating
system's own activity recognition — iOS Core Motion, Android Activity Recognition — which is
near-zero power because the OS already computes it. State machine: idle (low-rate accelerometer,
motion energy only) → possible vehicle (OS says automotive) → confirmed (GNSS spun up, speed
sustained above 25 km/h for 90 s) → recording. Stop is symmetric, with a five-minute grace so a
tea stop at Malekhu does not split one journey into two.

**A4. How does it know it is a bus and not a car, a jeep or a motorbike?**
Four signals stacked. Route: the trajectory matches a known long-distance corridor. Stop
pattern: buses make long halts at known points, cars do not. Ride signature: a 12-tonne bus has
a far lower body-roll natural frequency and much slower yaw response than a car, visible in the
gyro spectrum. Co-location: six app users in one vehicle is a bus, one is a car.
*Open* — the ride-signature classifier is unbuilt and untested. Plausible from vehicle dynamics,
but we should not claim accuracy figures for it.

**A5. What if the phone is in a bag, face down, or in the passenger's hand?**
All three are fine and none are equivalent. A phone in a bag on the floor is the *best* case —
close to rigidly coupled. Face down on a seat is nearly as good. In a hand is worst, because the
arm is a mechanical low-pass filter with its own resonance. We do not fix the bad cases: each
device's coupling quality is scored continuously from how well its high-frequency content
correlates with the cohort median, and weighted accordingly. A phone being scrolled drops to
near-zero weight and rejoins when it is put down.

**A6. How much battery does this cost?** *Checked*
Industry figures for a well-optimised always-on telematics SDK are 3–5% per day. Ours should be
lower, because we only enter the expensive state on long-distance bus trips. The cost
concentrates in GNSS, not the IMU. Honest framing: on a six-hour Kathmandu–Pokhara run, expect
roughly 8–12% of a battery. That is real, and it is why the institutional deployment path
matters — a work phone accepts a cost a stranger's personal phone will not.

**A7. How much storage, and how much of it leaves the phone?**
Raw is large and never leaves: 50 Hz × 6 axes × 4 bytes is 1.2 kB/s, about 26 MB across a
six-hour run. Reduced 1 Hz features are roughly 40 B/s, about 0.9 MB for the same trip, plus
perhaps 240 kB of retained event windows. So the number to quote is about **1 MB per phone per
long-distance journey** — the difference between a product Nepali data plans tolerate and one
they do not.

**A8. What about cheap handsets with poor or absent gyroscopes?**
This matters more in Nepal than in a European pilot. Budget Android devices frequently ship
without a gyroscope, and their accelerometers have worse bias stability. The design degrades
rather than fails: a device with no gyro still contributes accelerometer data, weighted for
translation only. Per-device bias is estimated during stationary periods, of which a Nepali bus
journey supplies many.

**A9. Do we need the driver's own phone?**
No, and we should be careful about wanting it. The driver's handset is mechanically the best-placed
device in the vehicle, but sourcing data from it turns the product into driver surveillance —
exactly the fight we avoided by grading corners instead of drivers. If a driver opts in to receive
corner warnings, their device contributes like any other. It is never required.

**A10. Is 50 Hz actually necessary, or is this over-engineering?**
For steady-state lateral load through a corner, 10 Hz would do, and the road-roughness literature
typically uses it. 50 Hz buys two things: the transient at corner entry, where a late correction
shows up, and enough bandwidth to separate passenger movement from vehicle movement by spectral
character rather than amplitude alone. If battery testing forces a compromise, dropping to 25 Hz
costs less than dropping GNSS.

---

## B · Time, identity and grouping

*The part nobody asks about until an engineer is in the room, and then it is the only thing they ask about.*

**B1. How do phones know they are on the same bus?**
Version one does it server-side with no extra permissions: cluster trajectories by position and
speed over time. Two devices within 20 m holding the same speed profile for ten minutes on a
highway are in the same vehicle, and on a road with no overtaking opportunity that is near-certain.
Version two adds BLE — devices advertise and scan, and stable mutual RSSI over minutes is far
stronger evidence than GNSS, and works in a tunnel. BLE also opens a local sync path. We defer it
because it costs a permission prompt and a battery budget we have not measured.

**B2. How do you time-align devices with no shared clock?**
Two mechanisms, and the first is nearly free. Every phone with a GNSS fix already has GPS time,
disciplined to well under a millisecond — a common clock handed to us by the same constellation we
already use for position. Where the fix is lost, and in a gorge it will be, we fall back on the
road itself: a pothole or a deck joint hits every device within a few milliseconds, so
cross-correlating the vertical acceleration channel recovers relative offset. The rough surface
that makes Nepali roads dangerous is what makes them easy to synchronise on.

**B3. How do you know which physical vehicle it is?**
For the road product we mostly do not need to — a corner ranking aggregates across every vehicle
that passed. Where identity is needed, for an operator buying a fleet report, it comes from the
operator, who tells us their route and schedule and we match the cluster to it. We do not attempt
automatic number-plate identification: a camera problem, a privacy problem, and a fight we do not need.

**B4. What is the minimum number of phones for the method to work?** *Open*
We say it degrades gracefully from one, and that is true for the weak claim: a single well-coupled
device gives usable lateral load. The strong claim — that cross-correlation cleanly separates
vehicle from passenger motion — needs enough devices for a median to be meaningful, plausibly
three to five and definitely not forty. We do not know the real number. Establishing the curve of
accuracy against device count is arguably the most valuable result the first field trial can produce.

**B5. What happens on a bus where only one passenger has the app?**
It still contributes — noisier, with wider error bars. Because the road product aggregates over
many passes rather than trusting any single one, a hundred lone-device journeys over the same
corner still produce a confident ranking. This is the honest reframing of "forty phones": forty
phones makes one *journey* an instrument, but the product only needs many journeys, however thinly
instrumented each one is.

---

## C · Connectivity and transport

*Nepal has 86% 4G population coverage and almost none of it in the places we care most about.*

**C1. Real-time upload, or after the ride?**
Store and forward. Corner ranking is a longitudinal statistical product; nothing about it needs
data within the hour, let alone the second. The phone holds reduced features until it has cheap
connectivity, then uploads. This is the architectural decision that makes everything else
tractable, and worth stating plainly because judges expect a live-dashboard answer.

**C2. Then how can you possibly warn a driver in real time?**
Because warnings do not need the network either. The corner database is small — a few thousand
ranked corners with position, radius and severity is well under a megabyte — and is downloaded in
advance and evaluated on-device. So the system has two independent halves that each work offline:
measurement is store-and-forward, warning is a local lookup against a pre-downloaded map. Neither
requires a signal in the gorge. This is the cleanest single idea in the architecture.

**C3. What does it cost the passenger in mobile data?**
About 1 MB per long journey, uploaded on Wi-Fi by default, with a visible setting to allow mobile
data. At Nepali prepaid rates that is a rounding error even if allowed — but defaulting to Wi-Fi
removes the objection entirely rather than arguing about how small it is.

**C4. What if the passenger never opens the app again after the trip?**
Upload is a background task, so it does not depend on the app being opened. It does depend on the
OS continuing to schedule it, which iOS will stop doing for an app the user never touches. Data
older than thirty days with no upload opportunity is discarded rather than kept indefinitely.

**C5. What if the passenger force-quits mid-journey?**
On Android, a foreground service with a persistent notification survives most of what a user does.
On iOS, a force-quit genuinely ends background execution until the next significant location
change, and there is no way around that. We treat partial journeys as valid data: a journey
covering forty of sixty corners still ranks forty corners.

---

## D · Processing and inference

*Where the claim either holds or does not.*

**D1. Where does fusion happen — phone, edge or cloud?**
Split by what each place is good at. On-device: orientation solve, bias estimation, coupling
quality, feature reduction — everything that must happen before data is thrown away, and
everything that must work offline. Cloud: cross-device consensus, corner aggregation, ranking —
everything needing more than one phone or more than one journey. There is no edge tier; roadside
hardware would reintroduce the installation problem the idea exists to avoid.

**D2. How do you actually separate bus motion from passenger motion?**
The vehicle's motion is the component present in every device at the same instant; a passenger
shifting appears in one. Take the per-axis median across coupling-weighted devices after alignment
to a common frame, and the common-mode term survives while individual motion is rejected — the
differential-amplifier analogy in the deck.
*Risk* — the failure case is **correlated** passenger motion. Everyone leans the same way in a hard
corner; everyone lurches forward under heavy braking. That motion is common-mode too, and a median
will not reject it. It biases exactly the events we most want to measure. Mitigation is that body
lean and vehicle roll have different frequency content and different phase relative to yaw, but
this is unproven and a sharp judge may find it.

**D3. How do you solve orientation for a phone in an unknown pose?**
Three constraints, jointly. Gravity gives vertical whenever the device is quasi-static. The
longitudinal axis comes from correlating the accelerometer against the derivative of GNSS Doppler
speed — under braking and acceleration, the axis that agrees with the speed change is forward. The
third axis follows from the cross product, and the rotation is refined over the journey rather than
solved once. Orientation is re-solved on any detected pose change, itself visible as a step in the
gravity direction.

**D4. How do you handle wildly different phone models?**
Per-device scale and bias are estimated from stationary periods against the known magnitude of
gravity, a strong and always-available reference. Sample timing jitter is worse on cheap Android
devices and is handled by resampling to a uniform grid against GPS time rather than trusting
reported timestamps. Devices whose residual against the cohort stays high are down-weighted and
eventually excluded. We never need every phone to be good; we need to know which ones are.

**D5. How do you get corner radius and banking out of accelerometers?**
Radius comes from `r = v² / a_lat` once speed and lateral load are known, cross-checked against the
geometric curvature of the GNSS trace. Banking is the interesting one: effective superelevation is
inferable from the ratio of lateral to vertical acceleration in the vehicle frame, because a banked
curve rotates part of the lateral demand into the vertical channel. Aggregating that ratio across
many vehicles at many speeds separates the road's geometry from any one driver's choices, since the
banking is constant and the speeds are not.

**D6. How many passes over a corner before it can be ranked?** *Open*
Depends on the claim. Estimating radius needs few passes because geometry does not vary. Estimating
the *distribution* of driver behaviour — what fraction of buses exceed 0.4 g here — needs enough
passes for a tail estimate, plausibly dozens to low hundreds. We should quote no number until the
field trial gives us one.

**D7. How do you separate a dangerous road from a dangerous driver?**
By counting drivers. One driver loading 0.6 g through a bend is a driver problem. Forty independent
drivers all loading up at the same bend is a road problem — the alignment is failing to telegraph
its severity, which is a design fault rather than driver error. This is also the commercial answer:
it is what lets us grade corners instead of people, which stops every operator in Nepal from
becoming our adversary.

**D8. What about rain, monsoon and night?**
Covariates, not contaminants, and among the more valuable outputs. A corner whose load distribution
barely shifts between dry and wet is well-drained and well-surfaced; one that changes sharply has a
surface or drainage problem the ranking should reflect. Time of day separates fatigue effects from
geometry. It does mean any ranking needs a season's data before it can be called stable.

**D9. What happens when a road is repaired or realigned?**
The ranking has to decay, or it becomes a monument to a road that no longer exists. Corner
statistics are windowed, recent passes weighted far above old ones, and a sharp step change in a
corner's load distribution is itself a detection: something changed here, flag it. That change
detection is quietly one of the more sellable features, because a roads authority currently has no
cheap way to confirm a completed intervention actually changed driver behaviour.

**D10. How do you express uncertainty in the ranking?**
Every ranked corner carries pass count, device count, date range and a confidence interval on its
load distribution — and the deliverable sorts on the lower bound, not the point estimate. A corner
with four passes and a terrifying mean should not outrank one with four hundred passes and a
consistently bad tail. This matters for liability as much as statistics; see K1.

---

## E · Proof and validation

*Nothing here has been measured yet. That is the honest position and it should be stated before a judge extracts it.*

**E1. What is ground truth, and where do you get it?**
A reference IMU rigidly bolted to the vehicle, logging at 200 Hz, for the duration of instrumented
runs. That is the only way to say what the bus actually did rather than what a pocket thought it
did. Reference-grade units are cheap enough that this is a hundreds-of-dollars problem. Corner
geometry truth comes from survey or high-quality RTK traces on a few corners.

**E2. What is the smallest experiment that proves the core claim?**
One bus, one Kathmandu–Mugling–Pokhara round trip, eight handsets of deliberately mixed quality in
deliberately varied poses — pocket, bag, seat, hand — plus one bolted reference IMU. Perhaps
**USD 400 and two days**. The output is a single chart: error in estimated lateral load against
number of fused devices, with the reference as truth. If that curve falls the way we claim, the idea
holds. If it is flat, the entire multi-device premise is wrong and we would want to know before
building anything.

**E3. How do you prove multi-device beats a single device?**
Same run, same truth, ablation. Compute the estimate from each device alone, then every pair,
triple, and so on, and plot error against count. Because it is one journey, road and driver are held
constant and the only thing varying is the fusion.

**E4. What result would tell you the idea is wrong?**
Three candidates, and naming them is a strength in a pitch. If fusing eight phones is no better than
the single best-placed phone, the differential-amplifier story is decoration. If correlated passenger
lean biases the estimate at exactly the high-load events we care about, the measurement fails where
it matters most. If inferred corner radii disagree with survey by more than about 15%, the road
product has no foundation.

---

## F · Passenger adoption

*The weakest part of the original pitch, and the one most worth rewriting.*

**F1. Why would any passenger install this?** *Risk*
On the current pitch, they would not. A safety app that benefits a roads authority in three years is
not a reason for a stranger to spend battery. Three real paths instead. One: institutional handsets —
school, INGO and tour-operator staff phones, where the organisation deploys and the individual does
not choose. Two: an SDK inside an app the passenger already wanted, most obviously bus ticketing.
Three: a standalone consumer app, which is never the answer and should be dropped from the deck.

**F2. Standalone app or SDK inside someone else's?**
SDK, wherever possible. It inherits an install base instead of building one, inherits the trust
relationship, and sidesteps the fact that our own app has nothing a passenger wants daily. Online bus
ticketing is a real and growing category in Nepal, and a ticketing app already knows the route and
the operator — which solves vehicle identification from B3 for free.

**F3. Is there a gamified layer, points, badges, a leaderboard?**
No, and we should resist it. Gamifying a passenger's exposure to rollover risk is tonally wrong —
there is no good version of a leaderboard for surviving the Prithvi Highway — and gamification
generally fails to retain users whose underlying motivation is absent. What works is passive utility
with a safety by-product: live position of your bus, honest arrival estimates, an offline route map.

**F4. What does the passenger actually see during the ride?**
Ideally nothing at all, because a passenger staring at a live g-meter while a bus corners hard is a
product that manufactures anxiety without offering agency. Afterwards, a short trip summary is
defensible and may drive retention: which corners this journey passed that are on the flagged list,
and how this journey compared with the corridor's norm.

**F5. Will passengers accept being sensed at all?** *Checked*
Only with real consent, and Nepal's Individual Privacy Act 2018 requires it explicitly: informed
consent, a disclosed purpose, collection limited to what that purpose needs. Motion data is not in
the Act's enumerated categories but location is plainly personal. The design answer is that we do not
need to know who anyone is: no account, no phone number, no contact list, a rotating device
identifier, and trajectories truncated at both ends so a journey never reveals a home or a workplace.
Being able to say "we could not identify you if we wanted to" is stronger than any consent dialogue.

**F6. How many installs do you need before the product works?** *Open*
Depends entirely on D6, which is unanswered. A rough shape: the Kathmandu–Pokhara corridor carries on
the order of hundreds of long-distance departures daily, so even single-digit-percent penetration
produces many passes per corner per week. Present that as an order-of-magnitude argument, not a forecast.

---

## G · Drivers and operators

*The people with the most power to kill this quietly.*

**G1. Why would an operator allow this on their buses?**
Strictly they cannot prevent it, because we never touch the vehicle and passengers own their phones.
But building a product that depends on an adversary's inattention is a bad plan, which is why the
corner-grading pivot matters commercially and not just ethically. The positive pitch: this moves blame
off your drivers and onto the alignment, and gives you evidence when a crash is not your fault.
Operators are currently defenceless in exactly that argument.

**G2. Would drivers sabotage it the way they disable mandated trackers?**
They cannot, and this is the strongest structural advantage we have. A VLTD is one box, bolted to the
vehicle, owned by someone with an incentive for it to stop working, and it fails by a fuse being
pulled. There is no equivalent move against forty passenger-owned phones that board and leave with
strangers. Tamper-resistance by architecture rather than enforcement is worth saying out loud — it is
the part a regulator will find most interesting.

**G3. What is in it for the driver personally?**
Advance warning, delivered offline, with no scoring attached. "Tight left in 400 metres — most buses
arrive too fast here" is genuinely useful to a professional driver, particularly at night, in rain, or
on an unfamiliar route. The rule that makes it acceptable: the app **never tells the driver they did
badly**. The moment it scores them it becomes a management tool they will disable, and we are back to
fighting the same fight as the tracker.

**G4. Does warning a driver mid-corner create a new hazard?**
It could, and we should design as though it will. A visual alert demanding a glance at a screen on a
hairpin is worse than nothing. Warnings are audio only, delivered at a fixed distance before the corner
rather than during it, rate-limited so a driver is never given several in quick succession, and silent
on corners the corridor handles safely.

**G5. What if an operators' association demands you stop?**
Transport syndicates in Nepal hold real organising power, so this is plausible rather than hypothetical.
The defence is that we publish road findings, not operator league tables, so there is no named party to
be aggrieved. If we ever publish operator-level scores, we hand them a target and a grievance on the
same day.

---

## H · Buyers and partners

**H1. Who writes the first cheque, realistically?**
An organisation with duty of care and no way to discharge it: an international school running buses, an
INGO moving staff on mountain corridors, a trekking or tour operator whose clients are foreign and whose
liability is real. The contract is small, closeable without a government relationship, and critically it
puts handsets on buses — the only way to get the first dataset.

**H2. Why would an insurer in Nepal care?** *Risk, Checked*
Not for the reason the deck claims. Nepali motor premiums are set by the NIA's Motor Insurance Tariff
Directive 2073 on engine capacity, vehicle age and declared value. **An insurer cannot legally give a
careful fleet a discount**, so "risk differentiation earns the operator a discount" is not available and
a judge who knows the market will say so. What survives: claims forensics — independent evidence of what
a vehicle was doing at the moment of a crash — and fraud detection, both of which reduce loss ratios
without touching the tariff. The NIA has signalled movement toward non-tariff, risk-based pricing more
broadly, so the original story becomes available later. A roadmap item, not a today item.

**H3. Why would DoTM or a roads authority buy this?**
Because they have the problem the deck names and no instrument for it: the budget is finite, the danger
is not evenly spread, and nobody can currently say which forty metres of barrier matter most. Road safety
audits already exist as a funded requirement on donor-financed corridors and are done by consultants
sampling sites by hand. We do continuously and nationally what they do occasionally and locally.

**H4. Why would a donor fund it?**
The World Bank's assessment puts USD 879 million as the additional investment needed to halve Nepal's
road toll, and iRAP rates only 41% of 1,457 assessed kilometres at three stars or better for vehicle
occupants. A donor deciding where that money goes has a direct interest in prioritisation evidence, and
the cost of the evidence is negligible against the cost of the concrete.

**H5. Should we partner with the VLTD vendors rather than compete?**
Probably, eventually. There is now a DoTM-approved vendor ecosystem with installed fleets, compliance
relationships and a data pipeline. They have vehicle identity and continuous coverage; we have lateral
dynamics and tamper resistance. A joint product is more plausible than displacing them. It is also the
most likely acquisition path, worth knowing even if it never goes in a deck.

**H6. Who else is already doing phone telematics, and why have they not done this?**
Cambridge Mobile Telematics, Damoov, Arity, DriveQuant and Sentiance all ship mature smartphone
telematics SDKs. None do this, for two structural reasons: their customer is a motor insurer pricing an
individual driver, which points the product at driver scoring rather than road grading; and their markets
price risk individually, which Nepal does not. Separately, there is a substantial academic literature on
smartphone road-surface monitoring — roughness, IRI estimation, pothole classification — overwhelmingly
single-device and vertical-axis. **Lateral load for rollover risk, fused across many devices in one
vehicle, is the genuinely uncrowded corner**, and we should be precise about that rather than claiming
the whole field is empty.

---

## I · Regulation and competition

*This section moved most between the online round and today. Read it before touching the deck.*

**I1. What does the mandate actually require now?** *Checked*
Considerably more than our deck assumes. GPS became mandatory on long-distance public buses in January
2026. The finalised guideline on technology-equipped public transport requires a Vehicle Location
Tracking Device giving roughly five-metre accuracy and transmitting every second, plus high-definition
front and rear dashcams, cabin cameras, and an AI driver-monitoring system flagging smoking, phone use
and distraction. DoTM is building a central control system to receive it.

**I2. Does that kill the pitch?** *Risk*
It kills two lines in it. "Nothing sees it coming" and "Nepal is mandating the wrong instrument" were
written against a world where the mandate was a draft GPS requirement. A cabin camera with distraction
detection is not the wrong instrument; it is a different instrument aimed at the driver. What survives
intact is the distinction between *watching the driver* and *measuring the road*. Every element of that
mandate looks inward at the cab. None of it produces a ranked list of which corners need barrier. The
reframing is not "they mandated the wrong thing" but "they mandated driver monitoring and still cannot
tell you where to spend the money".

**I3. Can the mandated tracker compute lateral acceleration by itself?** *Risk*
Partly, yes, and we should concede it before someone else does. GNSS Doppler velocity is accurate to a
few centimetres per second, so heading rate is recoverable, and lateral acceleration is speed times
heading rate. On a 39 m hairpin at 15 m/s that is 0.385 rad/s, about 22° of heading change per
one-second sample — unmissable. Three things still hold. At 1 Hz you get one sample per 22° of turn,
which characterises that a corner happened but not the transient inside it. GNSS in a deep Himalayan
gorge suffers sky occlusion and multipath precisely where the dangerous corners are, and heading rate
degrades exactly where it is needed. And it remains one operator-owned box that can be unplugged. The
revised claim is narrower and much harder to attack: *a second-rate estimate from one tamperable device
in the worst terrain for satellite geometry is not the same as a measurement.*

**I4. What stops a tracker vendor adding a two-dollar IMU?** *Risk*
Nothing. This is the most serious threat on the page and deserves a straight answer rather than a
deflection. An accelerometer costs almost nothing, bolts into an existing enclosure, is rigidly mounted
and needs none of our fusion machinery. Our honest position is that the sensing is not the moat. If every
VLTD grows an IMU tomorrow, the thing that still does not exist is the layer above it: corner-level
aggregation across operators, inferred geometry and banking, change detection after interventions, and a
prioritisation output a roads authority can spend against. **The defensible asset is the cross-fleet
corner database and the method, not the accelerometer.**

**I5. Are you complementary to the mandate, or competing with it?**
Complementary, and saying so is strategically better than positioning against a government programme. The
mandate produces vehicle identity, continuous coverage and regulatory reach. We produce road-level
dynamics from devices nobody can disable. The obvious combined product is DoTM's own control-system feed
enriched with corner rankings, which is also the least confrontational way into that building.

**I6. What does the Privacy Act require of us?** *Checked*
The Individual Privacy Act 2018 requires consent before collecting personal data, disclosure of purpose
and duration, and collection limited to that purpose. Enforcement is district-court complaint within three
months, with penalties up to three years and NPR 30,000 plus compensation. The fines are small enough that
compliance is a trust question rather than a financial one. Being able to demonstrate that the system is
architecturally incapable of identifying a passenger is worth more than a compliant consent screen.

**I7. Would the government ever mandate a passenger app?**
No, and we should not propose it. Compelling citizens to run sensing software on personal devices attracts
exactly the wrong coverage, and would taint a product whose entire consent story is voluntary. The
government relationship is as a customer for the ranking, not an enforcer of installs.

---

## J · Business and economics

**J1. What does it cost to run?**
Very little, which is the point. No hardware, no installation, no field maintenance. At roughly 1 MB per
phone-journey, a corridor carrying hundreds of daily departures at modest penetration generates
single-digit gigabytes a month. The real costs are engineering salaries and the field validation programme.

**J2. What do you charge, and for what?**
Three lines, in the order they become available. A per-corridor subscription to the ranked corner report
for roads authorities and donors. A fixed-fee route risk assessment for duty-of-care buyers, the one
closeable this year. A data or API arrangement with insurers for claims forensics, the slow one because of
H2. *Open* — we have no validated price points for any of these and should not invent them on a slide.

**J3. What is the moat?**
Not the sensing, per I4. Three things that do compound: the accumulated corner database, which gets better
with every journey and cannot be bought; the validated fusion method, once there is a field result behind
it; and distribution, if the SDK lands inside the ticketing apps people already use. A pitch that claims
the accelerometer is the moat invites the one question we cannot answer.

**J4. Why has nobody done this in Nepal already?**
Because the pieces only recently converged. Mobile phone access reached 78% of the population and 4G
reaches 86%, the regulatory conversation about bus safety technology only became concrete in 2026, and the
road safety funding case has only lately been quantified in donor terms. None of those were true five
years ago.

**J5. What happens if Cambridge Mobile Telematics decides to enter?**
They almost certainly will not, because Nepal's tariffed motor market removes their entire business model.
That is a genuine structural shelter rather than a lucky one. The threat is not a global telematics firm;
it is a local VLTD vendor with a compliance relationship adding an accelerometer, which is I4.

---

## K · Liability, ethics and failure

*A product that ranks where people will die carries obligations that a normal app does not.*

**K1. What happens if you rank a corner as safe and someone dies there?** *Risk*
This is the question that should worry us most and it has no clean answer. The mitigation is in how the
output is framed: we publish a ranking of relative risk with explicit confidence and coverage, never a
safety certification, and we never assert that an unranked or low-ranked corner is safe. Absence of
evidence is reported as absence of evidence. Contracts need an explicit disclaimer that the ranking
informs prioritisation and does not discharge any statutory duty of the road authority. We should take
actual legal advice before the first paid engagement rather than after.

**K2. Could this be turned into a tool for punishing drivers?**
Yes, trivially, by anyone with the raw data — which is the strongest argument for not holding
driver-attributable data at all. If journeys are not linked to a driver identity, the punitive product
cannot be built on top of ours even by a customer who wants it. That is a design constraint with a
commercial cost, since driver scoring is the easier thing to sell. We should take the cost deliberately
rather than drift into it.

**K3. Could an insurer use it to deny a claim?**
Claims forensics cuts both ways, and pretending otherwise would be dishonest. Evidence that a bus was
cornering at 0.6 g before a crash could as easily defeat a passenger's claim as support it. *Open* — we
have not decided where we stand. One defensible line is that data is released for incident investigation
only through a regulator or court, never directly to an insurer's claims department. We should settle this
before H2 becomes a live conversation.

**K4. Can someone inject fake data to get their road prioritised?**
A single actor faking a corner into the top ten would be a serious integrity failure, and it is not hard to
attempt — synthesised IMU traces are easy to generate. Defences are consistency-based rather than
cryptographic: a submission must be consistent with other devices on the same journey, with the physics of
a vehicle of that mass, and with the historical distribution for that corner. Device attestation raises the
cost further. The structural protection is that ranking aggregates over many independent journeys, so
influence requires sustained coordinated effort rather than one upload.

**K5. What if you produce a perfect ranking and nobody acts on it?**
The most likely failure mode of all, and not a technical one. The answer is to sell to a budget holder who
already has money to allocate rather than to an institution that would need to find it. A donor-financed
corridor with an audit requirement and an unspent safety line item is a customer; a ministry with no budget
is a letter of support.

**K6. Is this surveillance?**
It would be, if built carelessly. Continuous motion and location from a personal device is among the more
revealing data streams there is. What keeps it from being surveillance is that the product needs no
identity at all: we want to know what happened at a corner, not who was sitting at it. The test to hold
ourselves to is whether we could comply with a request to identify a specific passenger's journey. The
correct engineering answer is that we could not.

---

## L · Execution and the next round

**L1. What should exist before the next round?**
The E2 field trial, if there is any time at all. Nothing else moves the project as far for USD 400. A single
chart of estimation error against fused device count, measured on a real bus against a bolted reference,
converts the entire pitch from an assertion into a result. Second priority is a working phone capture app,
even an ugly one, because a judge asking "have you collected any data" should not hear no twice.

**L2. What is the biggest unknown you would spend money to resolve?**
Correlated passenger motion, from D2. Everything else on this page is engineering with a known shape. That
one is the single assumption that could invalidate the measurement at exactly the moments the product exists
to capture, and it cannot be resolved by argument — only by putting phones and a reference IMU on a bus and
looking.

**L3. What has to change in the deck?**
Four edits, in order of urgency. Rewrite the mandate slide for what was actually finalised in 2026, per I1.
Soften "GPS cannot see it" to the narrower and stronger claim in I3. Replace the insurer discount story with
claims forensics, per H2. Drop any implication of a consumer install funnel in favour of the institutional
path, per F1. None of these weaken the core. The physics, the tamper-resistance argument and the
corner-grading pivot all survive unchanged, and the pitch is harder to attack afterwards than it is now.

**L4. What is the honest one-sentence status?**
A physically grounded method with a clear first customer, a defensible reframing against a mandate that has
moved, and **no collected data whatsoever** — which is fixable in a weekend and should be fixed before
anyone asks.

---

## Sources checked 17 September 2026

- Kathmandu Post, *Draft guidelines propose tech overhaul of public transport* — <https://kathmandupost.com/national/2026/04/29/draft-guidelines-propose-tech-overhaul-of-public-transport>
- Clickmandu, *Government mandates AI monitoring and digital surveillance* — <https://english.clickmandu.com/2026/07/10309/>
- NepTrack, *DoTM GPS compliance in Nepal*, VLTD accuracy and one-second reporting — <https://neptrack.com/dotm-compliance>
- Insurance Act 2079 §64, insurance premium — <https://nepallaws.com/Laws/insurance-act-2079/chapter-7-operation-of-insurance-business/section-64-insurance-premium/>
- Nepal Database, *Vehicle insurance in Nepal 2026: premium benchmarks* (NIA Motor Insurance Tariff Directive 2073) — <https://www.nepaldatabase.com/vehicle-insurance-in-nepal-2026-premium-benchmarks-coverage-tiers-claims-process>
- Damoov, *How automatic trip detection works: sensor fusion, motion states, background processing* — <https://damoov.com/how-automatic-trip-detection-works>
- Cambridge Mobile Telematics, *The DriveWell platform* — <https://www.cmtelematics.com/safe-driving-technology/how-it-works/>
- DataReportal, *Digital 2026: Nepal* — <https://datareportal.com/reports/digital-2026-nepal>
- ITU ICT Development Index 2026 summary, mobile access and 4G coverage — <https://www.ranjitstha.com.np/2026/07/78-of-nepalis-have-their-own-mobile.html>
- *Crowdsourcing from the True Crowd: device, vehicle, road-surface and driving independent road profiling from smartphone sensors* — <https://www.sciencedirect.com/science/article/abs/pii/S1574119219304687>
- *Research on the evaluation and analysis of road surface roughness based on smartphone sensors and SVM*, Scientific Reports — <https://www.nature.com/articles/s41598-025-34396-3>
- Pioneer Law Associates, *Individual Privacy Act, 2018 (2075)* — <https://pioneerlaw.com/individual-privacy-act-2018-2075/>
