# Sahayatri

**Passenger-sourced bus safety scoring for Nepal's mountain highways.**

Built for MBMC IdeaX 2026, Madan Bhandari Memorial College, Kathmandu.
Track: Smart Urban Transport & Road Safety.

---

## The idea

A long-distance bus in Nepal carries no black box. It carries forty-two of them, in the
passengers' pockets.

Every passenger is holding a three-axis accelerometer, a gyroscope, a magnetometer, a
barometer and a GPS receiver. Those devices are powered, time-synchronised, and rigidly
coupled to the same vehicle. Sahayatri fuses them into a single instrument, measures what
the bus is actually doing, and produces two things: a driving score for the operator, and
a ranked list of the corners on that road most likely to kill somebody next.

No hardware. No installation. No operator's permission.

## Why lateral load and not speed

A bus does not roll over because it is fast. It rolls because of `v² / r`, offset by
whatever banking the road was built with. A bus at 40 km/h on a tight unbanked curve can
cross the rollover threshold; the same bus at 80 km/h on a straight cannot come close.

UNECE Regulation 111 requires a heavy passenger vehicle not to roll below **0.4 g** of
lateral acceleration, whatever its size or capacity.

GPS became mandatory on Nepal's long-distance public buses in January 2026, and the finalised
guideline on technology-equipped public transport goes considerably further: a Vehicle Location
Tracking Device accurate to about five metres reporting every second, front and rear dashcams,
cabin cameras, and an AI driver-monitoring system flagging smoking, phone use and distraction.

All of it looks inward at the cab. None of it produces a ranked list of which corners need a
barrier. A VLTD can approximate lateral acceleration from Doppler heading rate, but at 1 Hz it
resolves that a corner happened rather than the transient inside it, it degrades under the sky
occlusion and multipath of a deep gorge — precisely where the dangerous corners are — and it
remains one box, bolted to a vehicle whose owner would rather it did not work.

## The engineering problem

One phone on a bus is noise:

- **Unknown orientation.** A phone in a pocket has no fixed relationship to the vehicle's axes.
- **Non-rigid coupling.** A passenger shifting in their seat looks identical to the bus moving.
- **Human motion.** Standing, walking the aisle, handing the phone to a friend.
- Any single device may be flat, buried in a bag, or in use.

Forty phones is an instrument. The vehicle's true motion is the only component that appears
in every device at the same instant; passenger-specific motion appears in one. Cross-correlating
across the fleet separates them, on the same principle as a differential amplifier. Orientation
falls out of the same structure: gravity gives vertical, correlation against the GNSS speed
derivative gives longitudinal, and the rotations are solved jointly.

It degrades gracefully. One stably placed device already yields usable data, and the
consensus filter switches on the moment a second passenger boards.

## What's in here

| Path | What it is |
|---|---|
| `Sahayatri_pitch.pptx` | The online-round pitch deck. Eight slides, timed to three minutes. |
| `sahayatri-instrument.html` | A live 3D corner instrument. Standalone page, open it in a browser. |
| `deck/build.js` | Generator for the deck, so it stays reproducible. |
| `deck/media/` | Background art used by the deck. |
| `QUESTIONS.md` | Sixty-six questions a judge could ask, with honest answers and what the research changed. |

### The instrument

`sahayatri-instrument.html` runs a bus around a procedurally generated Trishuli-style gorge:
river on the valley floor, carriageway benched roughly 180 m above the water, side gullies
cut into the hillside that the hairpins wrap around. It needs no build step and no server.

The hillside is generated rather than modelled. Terrain colour is chosen from the real
surface normal, so bare rock appears where the ground is too steep to hold soil and cover
appears where it is not; the cut and fill either side of the carriageway carry their own
rubble noise so the drop does not read as a smooth ramp. About 35,000 trees, shrubs and
tufts of ground cover are placed against the finished surface — never in the channel, never
on the carriageway — with species following altitude the way the middle hills do: broadleaf
low where the valley holds water, chir pine up the slopes, scrub and cover on the ground too
steep for either. The river is a shader whose wave phases are integer multiples of the loop,
so the surface closes with no seam, and two drifting mist bands sit in the gorge below.

There are no cast shadows anywhere. Form comes from slope shading, aerial haze and the
vegetation itself, which costs nothing per frame and avoids the hard shadow edges a single
directional light throws across terrain this steep. Sky fill carries most of the light and
the hemisphere's ground term bounces green back up off the hillside, so nothing crushes to
black; the sun is a shaping light rather than the only one.

The surface is smooth-shaded over a jittered lattice. A regular grid split the same way in
every cell shows that diagonal as corduroy streaking once the facets are gone, so each
interior vertex is displaced by up to two thirds of a cell before the heights are sampled.
Colour and bump detail come from canvas textures generated at load, each blob stamped nine
times so the tile wraps seamlessly; three.js drives every map on a material from a single uv
transform, so the two share a repeat and differ in what is drawn inside them. Loose grit sits
along the carriageway edges where it actually collects.

Vegetation is split into angular sectors and culled by hand against a world-space sphere per
sector. That matters: this three.js build tests an `InstancedMesh` against its *geometry*
bounding sphere sitting at the world origin, which covers none of its instances, so a single
mesh per species would submit all 35,000 plants on every frame. Sectored, a typical frame
draws about 1.0M triangles instead of 1.6M.

Corner markers drop where 0.40 g is crossed, carrying radius, speed and the note that no
barrier exists there. Guardrail renders only where one actually exists, so the flagged
hairpins are visibly bare over the drop. The readout plate tracking the bus carries live
lateral load, speed, corner radius, phones fused and the running flag count.

The toggle at top right switches between **Sahayatri** and **Mandated GPS box**. In GPS mode
the corner flags and the lateral acceleration vector disappear, because a GPS unit cannot
measure either, and the plate falls back to speed and a position fix. The longitudinal
vector stays, because a GPS unit genuinely can differentiate speed.

The corner model is honest about what drivers do: corner speed is chosen from grip and
comfort at about 0.55 g, not from the 0.40 g at which a loaded high-centre-of-gravity bus
rolls. That gap is the product. Minimum radius on the circuit is 39 m, peak load 0.65 g,
twelve threshold crossings per lap.

Rebuilding the deck:

```bash
cd deck && npm install pptxgenjs && node build.js ../Sahayatri_pitch.pptx
```

## Sources

- Al Jazeera, 23 February 2026: bus crash on the Prithvi Highway near Benighat, 19 dead, 25 injured
- Nepal Police road casualty records, reported January 2025
- World Bank, *Delivering Road Safety in Nepal*: 0.3 to 3.0 fatalities per km on assessed sections; USD 879 million additional investment needed to halve the toll
- iRAP national assessment: 41% of 1,457 km rated 3-star or better for vehicle occupants
- UNECE Regulation 111, static rollover threshold
- DoTM guideline on technology-equipped public transport, finalised 2026: VLTD, dashcams, cabin cameras, AI driver monitoring
- NIA *Motor Insurance Tariff Directive 2073*: Nepali motor premiums are tariff-set, not risk-priced
- Nepal *Individual Privacy Act 2018 (2075)*: consent, purpose limitation, data minimisation

## Status

Pitch stage. The fusion pipeline described above is specified but not yet implemented, and
no field data has been collected. The next step is instrumented multi-handset runs on the
Kathmandu–Mugling–Pokhara corridor.

The name means *the one who travels with you*.
