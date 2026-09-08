const pptxgen = require("pptxgenjs");
const path = require("path");

const MEDIA = path.join(__dirname, "media");
const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE";
pres.author = "Sahayatri";
pres.title = "Sahayatri";

const C = {
  bg:"0B0B0C", cardA:"1E1C22", cardB:"282430", cardC:"35303C", line:"3F3948",
  sand:"D4C3A3", sandMute:"BCAD8E", cream:"E2DCD0", body:"B0A697",
  muted:"7C7468", hot:"C4735A",
};
const F = { head:"Cambria", body:"Calibri" };

const M = 0.78, W = 11.773, COL = 5.786, COLR = 6.766, FOOT_Y = 6.92;
const FOOTER = "Sahayatri  ·  MBMC IdeaX 2026  ·  Smart Urban Transport & Road Safety";

// Background art lifted from the source deck. Layer order is glow, flakes, scrim.
function slide(kind) {
  const s = pres.addSlide();
  s.background = { color: C.bg };
  const full = { x:0, y:0, w:13.333, h:7.5 };
  if (kind === "title") {
    s.addImage({ path: path.join(MEDIA,"glow_title.png"), ...full });
    s.addImage({ path: path.join(MEDIA,"flakes_title.png"), ...full });
    s.addImage({ path: path.join(MEDIA,"scrim_left.png"), ...full });
  } else if (kind === "statement") {
    s.addImage({ path: path.join(MEDIA,"flakes_close.png"), ...full });
    s.addImage({ path: path.join(MEDIA,"scrim_wide.png"), ...full });
  } else if (kind === "close") {
    // Text runs the full width on this one, so the edge scatter rather than the dense
    // field, with the section glow to mark it as the closer.
    s.addImage({ path: path.join(MEDIA,"glow_section.png"), ...full });
    s.addImage({ path: path.join(MEDIA,"flakes_edge.png"), ...full });
  } else {
    s.addImage({ path: path.join(MEDIA,"flakes_edge.png"), ...full });
  }
  return s;
}

function chrome(s, num, src) {
  s.addText(src || FOOTER, {
    x:M, y:FOOT_Y, w:8.4, h:0.3, isTextBox:true, margin:0,
    fontFace:F.body, fontSize:9.5, color:C.muted, valign:"middle",
  });
  s.addText(num, {
    x:11.553, y:FOOT_Y, w:1, h:0.3, isTextBox:true, margin:0,
    fontFace:F.body, fontSize:9.5, color:C.muted, align:"right", valign:"middle",
  });
}

function header(s, eyebrow, title) {
  s.addText(eyebrow, {
    x:M, y:0.28, w:W, h:0.26, isTextBox:true, margin:0,
    fontFace:F.body, fontSize:10.5, bold:true, charSpacing:2.6, color:C.sandMute, valign:"middle",
  });
  s.addText(title, {
    x:M, y:0.62, w:W, h:0.9, isTextBox:true, margin:0,
    fontFace:F.head, fontSize:32, color:C.sand, valign:"top",
  });
}

function card(s, x, y, w, h, fill) {
  s.addShape(pres.ShapeType.rect, {
    x, y, w, h,
    fill: { color: fill || C.cardA, transparency: 6 },
    line: { color: C.cardC, width: 0.75 },
  });
}

// ============================== 1  TITLE
{
  const s = slide("title");
  s.addText("MBMC IDEAX 2026  ·  SMART URBAN TRANSPORT & ROAD SAFETY", {
    x:M, y:1.46, w:8.6, h:0.26, isTextBox:true, margin:0,
    fontFace:F.body, fontSize:10.5, bold:true, charSpacing:2.6, color:C.sandMute,
  });
  s.addText("SAHAYATRI", {
    x:M, y:1.92, w:10.5, h:1.5, isTextBox:true, margin:0,
    fontFace:F.head, fontSize:72, charSpacing:12, color:C.sand,
  });
  s.addText("Every long-distance bus in Nepal is already full of black boxes", {
    x:M, y:3.44, w:9.4, h:0.58, isTextBox:true, margin:0,
    fontFace:F.head, fontSize:24, color:C.cream,
  });
  s.addText("They are in the passengers' pockets. We turn forty phones into one instrument, score the driving, and hand the road authority a ranked list of the corners most likely to kill somebody next.", {
    x:M, y:4.14, w:7.3, h:0.9, isTextBox:true, margin:0,
    fontFace:F.body, fontSize:14.5, color:C.body,
  });
  s.addShape(pres.ShapeType.line, { x:M, y:5.36, w:3.0, h:0, line:{ color:C.line, width:1 } });
  s.addText([
    { text:"Sahayatri: the one who travels with you.", options:{ breakLine:true } },
    { text:"No hardware. No installation. No operator's permission." },
  ], {
    x:M, y:5.56, w:7.5, h:1.1, isTextBox:true, margin:0,
    fontFace:F.body, fontSize:12.5, color:C.muted, lineSpacingMultiple:1.35,
  });
  s.addNotes("15 seconds. Say the name, say the one-liner, move.");
}

// ============================== 2  THE CRASH
{
  const s = slide("statement");
  s.addText("23 FEBRUARY 2026  ·  PRITHVI HIGHWAY", {
    x:M, y:1.43, w:W, h:0.26, isTextBox:true, margin:0,
    fontFace:F.body, fontSize:11.5, bold:true, charSpacing:3.6, color:C.sandMute,
  });
  s.addText("Pokhara to Kathmandu. After midnight.", {
    x:M, y:1.81, w:8.4, h:0.5, isTextBox:true, margin:0,
    fontFace:F.body, fontSize:15, charSpacing:0.6, color:C.cream,
  });
  s.addText([
    { text:"The bus left the road", options:{ breakLine:true } },
    { text:"and rolled to the river." },
  ], {
    x:M, y:2.3, w:10.0, h:1.9, isTextBox:true, margin:0,
    fontFace:F.head, fontSize:46, color:C.sand, lineSpacingMultiple:1.06,
  });
  s.addText("Nineteen people died on the bank of the Trishuli, eighty kilometres west of this room. Twenty five more were injured. Nepal loses about seven people a day this way, and every investigation into it begins after the bus is already in the water.", {
    x:M, y:4.3, w:7.6, h:1.0, isTextBox:true, margin:0,
    fontFace:F.body, fontSize:14.5, color:C.body,
  });
  s.addShape(pres.ShapeType.line, { x:M, y:5.5, w:2.6, h:0, line:{ color:C.line, width:1 } });
  s.addText("Everyone in this room has been on that bus.", {
    x:M, y:5.68, w:9.0, h:0.5, isTextBox:true, margin:0,
    fontFace:F.body, fontSize:13.5, color:C.cream,
  });
  chrome(s, "02", "Al Jazeera, 23 February 2026  ·  Nepal Police road casualty records");
  s.addNotes("30 seconds. Do not rush. Let the number sit before you speak again.");
}

// ============================== 3  THE PHYSICS
{
  const s = slide();
  header(s, "WHY NOTHING SEES IT COMING", "Speed is a scalar. Rollover is a vector.");

  card(s, M, 1.72, COL, 2.3, C.cardA);
  s.addText("0.4 g", {
    x:1.1, y:1.98, w:5.15, h:0.83, isTextBox:true, margin:0,
    fontFace:F.head, fontSize:46, color:C.sand,
  });
  s.addText("The lateral acceleration below which UNECE R111 requires a heavy passenger vehicle not to roll, whatever its size or capacity.", {
    x:1.1, y:2.84, w:5.15, h:0.8, isTextBox:true, margin:0,
    fontFace:F.body, fontSize:11.5, color:C.body,
  });

  s.addText("A bus does not roll because it is fast. It rolls because of v squared over r.", {
    x:COLR, y:1.72, w:COL, h:0.9, isTextBox:true, margin:0,
    fontFace:F.body, fontSize:14.5, color:C.cream,
  });
  s.addText("Lateral load is speed squared over corner radius, offset by whatever banking the road was built with. A bus at forty on a tight unbanked curve can cross the threshold. The same bus at eighty on a straight cannot come close.", {
    x:COLR, y:2.5, w:COL, h:1.2, isTextBox:true, margin:0,
    fontFace:F.body, fontSize:13, color:C.body,
  });
  s.addText("The number that kills is not on the speedometer.", {
    x:COLR, y:3.66, w:COL, h:0.36, isTextBox:true, margin:0,
    fontFace:F.body, fontSize:13, color:C.hot,
  });

  card(s, M, 4.3, W, 1.86, C.cardB);
  s.addText("NEPAL IS ALREADY MANDATING THE WRONG INSTRUMENT", {
    x:1.14, y:4.52, w:11.05, h:0.28, isTextBox:true, margin:0,
    fontFace:F.body, fontSize:10.5, bold:true, charSpacing:2.6, color:C.sandMute,
  });
  s.addText("The draft Vehicle Technology, Safety and Passenger-Friendly Guideline 2025 requires long route buses to carry GPS with geo-fencing and over speed warning. A GPS unit reports position and speed. It cannot resolve lateral acceleration, so it cannot see the quantity that actually rolls a bus. It is also bolted to a vehicle whose owner would rather it did not work. The state has already conceded the premise. It picked the wrong instrument.", {
    x:1.14, y:4.84, w:11.05, h:1.1, isTextBox:true, margin:0,
    fontFace:F.body, fontSize:12.5, color:C.cream,
  });
  chrome(s, "03", "UNECE Regulation 111  ·  draft DoTM guideline, provisions reported April 2026");
  s.addNotes("30 seconds. This is the technical heart. Slow down on the 0.4 g.");
}

// ============================== 4  THE REFRAME
{
  const s = slide("statement");
  s.addText("THE REFRAME", {
    x:M, y:1.56, w:W, h:0.26, isTextBox:true, margin:0,
    fontFace:F.body, fontSize:11.5, bold:true, charSpacing:3.6, color:C.sandMute,
  });
  s.addText("How many black boxes are on a Nepali long-distance bus?", {
    x:M, y:1.98, w:9.0, h:0.5, isTextBox:true, margin:0,
    fontFace:F.body, fontSize:15, charSpacing:0.6, color:C.cream,
  });
  s.addText("Forty-two.", {
    x:M, y:2.52, w:10.0, h:1.15, isTextBox:true, margin:0,
    fontFace:F.head, fontSize:56, color:C.sand,
  });
  s.addText("Every passenger is carrying a three axis accelerometer, a gyroscope, a magnetometer, a barometer and a GPS receiver. They are powered, they are time synchronised, and they are all rigidly coupled to the same vehicle. The most heavily instrumented object on the Prithvi Highway is the only one nobody is measuring.", {
    x:M, y:3.86, w:8.3, h:1.3, isTextBox:true, margin:0,
    fontFace:F.body, fontSize:14.5, color:C.body,
  });
  s.addShape(pres.ShapeType.line, { x:M, y:5.36, w:2.6, h:0, line:{ color:C.line, width:1 } });
  s.addText("We do not install a sensor network. We read the one that already boarded.", {
    x:M, y:5.54, w:9.4, h:0.5, isTextBox:true, margin:0,
    fontFace:F.body, fontSize:13.5, color:C.cream,
  });
  chrome(s, "04");
  s.addNotes("25 seconds. Hold up your own phone on 'forty-two'.");
}

// ============================== 5  THE ENGINEERING
{
  const s = slide();
  header(s, "HOW IT WORKS", "One phone is noise. Forty phones is an instrument.");

  card(s, M, 1.72, COL, 2.72, C.cardA);
  s.addText("WHY A SINGLE PHONE FAILS", {
    x:1.1, y:1.96, w:5.15, h:0.28, isTextBox:true, margin:0,
    fontFace:F.body, fontSize:10.5, bold:true, charSpacing:2.6, color:C.sandMute,
  });
  s.addText([
    { text:"Unknown orientation. A phone in a pocket has no fixed relationship to the vehicle's axes.", options:{ bullet:true, breakLine:true } },
    { text:"Non-rigid coupling. A passenger shifting in their seat looks identical to the bus moving.", options:{ bullet:true, breakLine:true } },
    { text:"Human motion. Standing, walking the aisle, handing the phone to a friend.", options:{ bullet:true, breakLine:true } },
    { text:"Any one device may be flat, buried in a bag, or in use.", options:{ bullet:true } },
  ], {
    x:1.1, y:2.34, w:5.15, h:1.9, isTextBox:true, margin:0,
    fontFace:F.body, fontSize:12, color:C.body, paraSpaceAfter:7,
  });

  s.addText("The bus is the common-mode signal.", {
    x:COLR, y:1.72, w:COL, h:0.45, isTextBox:true, margin:0,
    fontFace:F.body, fontSize:14.5, color:C.cream,
  });
  s.addText("The vehicle's true motion is the only component that appears in every device at the same instant. Passenger-specific motion appears in one. Cross-correlating across the fleet separates them, on the same principle as a differential amplifier, applied to a bus full of strangers.", {
    x:COLR, y:2.2, w:COL, h:1.35, isTextBox:true, margin:0,
    fontFace:F.body, fontSize:13, color:C.body,
  });
  s.addText("Orientation falls out of the same structure. Gravity gives vertical, correlation against the GNSS speed derivative gives longitudinal, and the rotations are solved jointly.", {
    x:COLR, y:3.5, w:COL, h:0.95, isTextBox:true, margin:0,
    fontFace:F.body, fontSize:13, color:C.body,
  });

  card(s, M, 4.62, W, 1.34, C.cardB);
  s.addText("IT DEGRADES GRACEFULLY, AND THE SENSING IS NOT THE RISK", {
    x:1.14, y:4.84, w:11.05, h:0.28, isTextBox:true, margin:0,
    fontFace:F.body, fontSize:10.5, bold:true, charSpacing:2.6, color:C.sandMute,
  });
  s.addText("We do not need forty phones. One stably placed device already yields usable data, and the consensus filter switches on the moment a second passenger boards. Smartphone inertial sensing has been validated against professional inertial profilers at an R squared of about 0.79 in the published literature.", {
    x:1.14, y:5.16, w:11.05, h:0.7, isTextBox:true, margin:0,
    fontFace:F.body, fontSize:12.5, color:C.cream,
  });
  chrome(s, "05");
  s.addNotes("30 seconds. If a technical judge is present, this is the slide they will question.");
}

// ============================== 6  THE ROAD PRODUCT
{
  const s = slide();
  header(s, "THE OUTPUT THAT SELLS", "We stopped blaming drivers and started grading corners");
  s.addText("Scoring operators makes every bus company in Nepal our adversary. Scoring roads makes nobody the villain, and it turns operators into allies, because it moves blame off their drivers and onto the alignment.", {
    x:M, y:1.66, w:9.9, h:0.65, isTextBox:true, margin:0,
    fontFace:F.body, fontSize:14.5, color:C.cream,
  });

  const diag = [
    ["Geometry", "Drivers arriving too fast at one corner means the approach fails to telegraph its severity. That is a design fault, not driver error."],
    ["Banking", "Effective superelevation is inferable from the ratio of lateral to vertical acceleration. A curve where everyone loads up is under-banked."],
    ["Surprise", "Where many drivers brake hard at the same point, something is surprising them. A blind entry, or an unmarked narrowing."],
    ["Consistency", "A road that runs fast for ten kilometres then throws one tight corner is deadlier than a uniformly tight road. Drivers calibrate to the average."],
  ];
  const cw = 2.868, gap = 0.2;
  diag.forEach(([t, d], i) => {
    const x = M + i * (cw + gap);
    card(s, x, 2.46, cw, 2.2, C.cardA);
    s.addText(t, {
      x:x+0.3, y:2.7, w:cw-0.6, h:0.42, isTextBox:true, margin:0,
      fontFace:F.head, fontSize:19, color:C.sand,
    });
    s.addText(d, {
      x:x+0.3, y:3.18, w:cw-0.6, h:1.34, isTextBox:true, margin:0,
      fontFace:F.body, fontSize:11.5, color:C.body,
    });
  });

  card(s, M, 4.86, W, 1.1, C.cardB);
  s.addText("Crashes are rare and countable. Near misses are constant and invisible. The deliverable is not a heat map, it is a ranked capital allocation list: this corner needs forty metres of barrier, this one needs chevrons, this one needs the limit lowered and a narrowing to enforce it.", {
    x:1.14, y:5.1, w:11.05, h:0.66, isTextBox:true, margin:0,
    fontFace:F.body, fontSize:12.5, color:C.cream,
  });
  chrome(s, "06");
  s.addNotes("25 seconds. This is the slide that makes it a business rather than a gadget.");
}

// ============================== 7  WHO PAYS
{
  const s = slide();
  header(s, "WHO PAYS", "The passenger will never pay. We never ask them to.");
  s.addText("The pain and the money sit with different people, so here is the model rather than a claim that everyone benefits.", {
    x:M, y:1.66, w:9.9, h:0.4, isTextBox:true, margin:0,
    fontFace:F.body, fontSize:13, color:C.body,
  });

  const bm = [
    ["NOW", "Duty of care", "Tour operators, schools and INGOs who put people on buses and carry the liability. Small contracts, closeable today, and they produce our first real data."],
    ["NEXT", "Roads and donors", "Road safety audits are already a funded requirement on donor financed corridors, done today by consultants sampling sites by hand. We do it continuously and nationally."],
    ["SCALE", "Insurance", "Insurers price every operator identically because they cannot tell a careful fleet from a reckless one. Give them risk differentiation and the careful operator gets a discount, which is the first financial reason a bus owner has ever had to want to be measured."],
  ];
  const cw3 = 3.724, gap3 = 0.2;
  bm.forEach(([tag, t, d], i) => {
    const x = M + i * (cw3 + gap3);
    card(s, x, 2.26, cw3, 2.9, i === 2 ? C.cardB : C.cardA);
    s.addText(tag, {
      x:x+0.32, y:2.5, w:cw3-0.64, h:0.28, isTextBox:true, margin:0,
      fontFace:F.body, fontSize:10.5, bold:true, charSpacing:2.6, color:C.sandMute,
    });
    s.addText(t, {
      x:x+0.32, y:2.82, w:cw3-0.64, h:0.46, isTextBox:true, margin:0,
      fontFace:F.head, fontSize:19, color:C.sand,
    });
    s.addText(d, {
      x:x+0.32, y:3.36, w:cw3-0.64, h:1.7, isTextBox:true, margin:0,
      fontFace:F.body, fontSize:11.5, color:C.body,
    });
  });

  s.addText("We badge operators who opt in and publish measured quantities with the method attached, never verdicts. Marginal cost of covering one more bus is zero, because there is nothing to install.", {
    x:M, y:5.42, w:W, h:0.5, isTextBox:true, margin:0,
    fontFace:F.body, fontSize:12.5, color:C.cream,
  });
  chrome(s, "07");
  s.addNotes("20 seconds. Say the zero marginal cost line clearly.");
}

// ============================== 8  WHERE THE MONEY GOES
{
  const s = slide("close");
  header(s, "WHERE THE MONEY SHOULD GO", "The budget is finite. The danger is not spread evenly.");

  card(s, M, 1.72, COL, 2.34, C.cardA);
  s.addText("0.3 to 3.0", {
    x:1.1, y:1.98, w:5.15, h:0.83, isTextBox:true, margin:0,
    fontFace:F.head, fontSize:46, color:C.sand,
  });
  s.addText("Fatalities per kilometre across assessed sections of Nepal's highways. A tenfold difference along the same road, and nobody can say in advance which kilometre is which.", {
    x:1.1, y:2.86, w:5.15, h:1.0, isTextBox:true, margin:0,
    fontFace:F.body, fontSize:11.5, color:C.body,
  });

  s.addText("The Department of Roads does not need to treat the whole highway. It needs to know which two hundred metres to treat first.", {
    x:COLR, y:1.72, w:COL, h:0.9, isTextBox:true, margin:0,
    fontFace:F.body, fontSize:14.5, color:C.cream,
  });
  s.addText("The World Bank puts the extra investment needed just to halve Nepal's road deaths at 879 million dollars. That money is not going to arrive. Safety audits today are done by consultants inspecting sampled sites by hand, and a black spot is only confirmed by counting the crashes that have already happened there.", {
    x:COLR, y:2.66, w:COL, h:1.4, isTextBox:true, margin:0,
    fontFace:F.body, fontSize:13, color:C.body,
  });

  card(s, M, 4.26, W, 1.72, C.cardB);
  s.addText("WHAT WE HAND THEM", {
    x:1.14, y:4.48, w:11.05, h:0.28, isTextBox:true, margin:0,
    fontFace:F.body, fontSize:10.5, bold:true, charSpacing:2.6, color:C.sandMute,
  });
  s.addText("A ranked list of the corners where buses are crossing the rollover threshold right now, updated continuously and produced before anyone dies there. This one needs forty metres of barrier. This one needs chevrons and a rumble strip. This one needs the limit lowered and a narrowing to make the limit enforce itself. Ordered by how many lives each rupee buys.", {
    x:1.14, y:4.8, w:11.05, h:1.0, isTextBox:true, margin:0,
    fontFace:F.body, fontSize:12.5, color:C.cream,
  });

  s.addText("They already want safer roads. We tell them where to put the money.", {
    x:M, y:6.14, w:9.6, h:0.5, isTextBox:true, margin:0,
    fontFace:F.body, fontSize:13.5, color:C.sand,
  });
  chrome(s, "08", "World Bank, Delivering Road Safety in Nepal  ·  iRAP national assessment");
  s.addNotes("20 seconds. Close on the last line and stop talking.");
}

pres.writeFile({ fileName: process.argv[2] || "Sahayatri_pitch.pptx" }).then(f => console.log("WROTE", f));
