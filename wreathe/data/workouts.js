/* The practices, in order. One entry per YouTube video:
   { id, n, title, kind, section, youtube: "<video id>", seconds: <length>, by: "<channel>", alt?: true,
     cards: [ { t: <seconds into the video>, title, text, tip?, rows?: [[label, value], ...] } ] }
   section = the heading the practice is listed under on the home page.
   n = the number shown on the home page (a second video for the same practice has alt: true and shares the number).
   Each card is one part of the practice: it shows while the video is in that part, and tapping it jumps there.
   The cards are not graded: they only tell you what to do now and show how far you are.
   Cards for the danielmt videos are written from the video's own captions (YouTube auto-captions: data/source/).
   Videos by other channels have a single "follow along" card (their words are not copied; the video is embedded as published). */
const WORKOUTS = [
  {
    id: 'qigong-warmup',
    n: 1,
    title: 'Qigong Warmup',
    kind: 'Qigong',
    section: 'Movement and Breath',
    youtube: 'fqWdsWO3tDc',
    seconds: 339,
    by: 'danielmt',
    hosted: true, // our own video: a copy is in video/<id>.mp4 (plays from there, can be saved for offline) with YouTube as the fallback
    cards: [
      { t: 0, title: 'Shake out the arms', text: 'Shake your hands one at a time, then both together. Let it travel through the elbow into the shoulder until the arms feel floppy.' },
      { t: 27, title: 'Shake out the legs and body', text: 'Shake each leg, then your whole body, and jump up and down a couple of times.', tip: 'Not steady? Hold on to a chair or the wall.' },
      { t: 39, title: 'Clap over the head', text: 'Inhale. Rub your hands above your head and clap three times over it to start waking up the energy in the body.' },
      { t: 49, title: 'Tap the head and neck', text: 'Tap gently from the forehead over the head and down to the neck, then smooth your hands over the neck.' },
      { t: 59, title: 'Stretch and rotate the neck', text: 'Gently stretch the neck to one side and the other. Let the chin rest on your chest, then rotate to each side, looking over your shoulder as far as is comfortable.', tip: 'Very gently.' },
      { t: 85, title: 'Knead the neck', text: 'Work the muscle from the base of the neck up to the head, rotating it a little.' },
      { t: 96, title: 'Tap down the arms', text: 'Tap gently down the shoulder and all the way down the arm to wake up the energy meridians. Get the chi flowing.', tip: 'Do not tap too hard.' },
      { t: 112, title: 'Rotate and flick the fingers', text: 'Rotate each finger, gently, and flick it away at the end. This brings the energy to the end of the channels in the fingers.', tip: 'If there is ever any pain, do less or do not do it at all.' },
      { t: 136, title: 'Tap the back and rub the belly', text: 'Tap down either side of the spine (the bladder channel), then across the base of the back and into the glutes. Rub your stomach vigorously and flick it away.' },
      { t: 154, title: 'Tap the legs', text: 'Tap down the outside of the leg and up the inside. Repeat for each leg.' },
      { t: 168, title: 'Loosen the ankles', text: 'Lift a foot and rotate the ankle fully in each direction.', tip: 'Hold on to a wall or a chair if that makes it easier.' },
      { t: 184, title: 'Stretch the top of the foot', text: 'Tuck the toes under and lean gently forward into the tops of the toes. Rotate the ankle while you lean in.' },
      { t: 208, title: 'Sit and knead the soles', text: 'Come to a sitting position, however is comfortable. Knead the soles of the feet with knuckles or elbows, then rotate each toe like the fingers and flick it away. Repeat on the other foot.' },
      { t: 248, title: 'Stand and tap the arms and chest', text: 'Come back up to standing, relaxed. Tap down one arm, back up and across the chest, then the other side. Do this three times to each side.' },
      { t: 281, title: 'Swing the body', text: 'Swing and rotate side to side, bending one knee as you straighten the other. Pick up the pace a little: the front arm hits the chest at shoulder height and the back arm taps the back. Then relax the swing and come back to neutral.' },
      { t: 314, title: 'Activate the chi', text: 'Hands up to your waist and forward, fingers facing back and then forward. Rise onto your toes as you go, and punch it forward.' },
      { t: 327, title: 'Hold at the dantian', text: 'Bring your hands back to the dantian and hold the chi there to ground and root your energy.' }
    ]
  },
  {
    id: 'five-animals',
    n: 2,
    title: 'Five Animals Qigong',
    kind: 'Qigong',
    section: 'Movement and Breath',
    youtube: 'B0AltcKul_M',
    seconds: 437,
    by: 'danielmt',
    hosted: true, // our own video: a copy is in video/<id>.mp4 (plays from there, can be saved for offline) with YouTube as the fallback
    cards: [
      { t: 0, title: 'Open and gather the energy', text: 'Feet about hip width apart, body relaxed. Let out the tension, raise your arms out to the side as you come up and breathe in, then gather your hands together and bring the energy down your body: sinking the chi.' },
      { t: 35, title: 'Tiger', text: 'Make loose fists like tiger claws. Hands come up above you as you breathe in and reach up to stretch. Then the loose fists come down, pushing down as you look down and breathe out. Breathe in, lift up, breathe out.' },
      { t: 70, title: 'Sink the chi', text: 'Sink the chi once more and relax your body. Keep the knees soft, not locked.' },
      { t: 77, title: 'Deer', text: 'Make deer antlers with your hands out to the side. One foot steps forward onto the heel and you rotate that foot out as you turn and twist back, breathing out. Do it on the other side, then both sides again.' },
      { t: 138, title: 'Sink the chi again', text: 'Sink the chi, breathe in deep, and gather the energy into the center. Let it all out as you ground it down.' },
      { t: 157, title: 'Bear', text: 'Make loose fists with your hands on your belly and circle your belly in a clockwise direction. Feel the heat warming up your body.' },
      { t: 192, title: 'Monkey', text: 'The monkey grabs the peaches. Grab the peaches, turn around to the side and back, breathing out, and breathe in as you come to the center. Then the other side, and release it all.' },
      { t: 220, title: 'Crane', text: 'The crane spreads its wings. This time, as you come up, one foot stays on the ground and the other foot comes up. Go halfway up, then all the way up. Then balance on the other foot, lifting the other foot up, and repeat on that side.' },
      { t: 299, title: 'Hold a ball of energy', text: 'Bring your hands up in front into a ball of energy. Feel it as you rotate it: one hand on top, one on the bottom, palms facing each other.' },
      { t: 322, title: 'Repulse the monkey', text: 'The hand on the bottom brings it down and out to the side, back and forward, while the top hand pushes out in front. Do it again on the same side, then rotate the ball of energy back and do the other side.' },
      { t: 390, title: 'Alternate the hands', text: 'Go back to the first hand, push out, and alternate from hand to hand.' },
      { t: 405, title: 'Close', text: 'Relax your shoulders and arms and keep your elbows bent. Grab that ball of energy again, let your hands drop down, and sink the chi one last time.' }
    ]
  },
  {
    id: 'five-animals-wu-xin-qi',
    n: 2,
    title: 'Five Animals Qigong (Wu Xin Qi)',
    kind: 'Qigong',
    section: 'Movement and Breath',
    youtube: 'FOQQxtmVBIA',
    seconds: 840,
    by: 'Wu Xin Qi | QIGONG TAICHI CENTRE | Yogalily Studio',
    alt: true,
    cards: [{ t: 0, title: 'Follow along', text: 'Practice the Five Animal Frolics by following the video. A second video for the same practice.' }]
  },
  {
    id: 'eight-silken-movements',
    n: 3,
    title: '8 Silken Movements',
    kind: 'Qigong',
    section: 'Movement and Breath',
    youtube: 'qcL4eKFokAM',
    seconds: 633,
    by: 'danielmt',
    hosted: true, // our own video: a copy is in video/<id>.mp4 (plays from there, can be saved for offline) with YouTube as the fallback
    cards: [
      { t: 3, title: 'Begin: sink the chi', text: 'Feet about shoulder width apart, hands relaxed at your sides. Hands float up to the side, fold in and sink the chi all the way down.' },
      { t: 13, title: '1. Hold the heavens up', text: 'Hands turn palm up and reach up the front of the body, holding the heavens above you. Let the shoulders realign and relax all the way down, stretching out the muscles. Breathe in as you reach up and out as you come down.', tip: 'You can bend your knees. Keep your spine straight.' },
      { t: 35, title: '2. Shoot the bow', text: 'Take a wide step out to the side, cross the wrists and shoot the bow. Then the other side.' },
      { t: 55, title: '3. Penetrate heaven and earth', text: 'Feet come back to hip width. One hand comes up, the other comes down, stretching out both arms and the back. Back to the center and the other side.' },
      { t: 81, title: 'Sink the chi', text: 'Feet still hip width apart, sink the chi, hands into the heart. Relax all the way down. Breathe in as the hands float up and out as they go all the way down.' },
      { t: 96, title: '4. Wise owl looks behind', text: 'Turn the head first, then the shoulders, then the hips. Return with the hips first, then the shoulders, then the head. Do the other side the same way.' },
      { t: 141, title: 'Wise owl, continuous with the breath', text: 'Now do it continuously: head, shoulders and hips turn, look behind yourself, then hips, shoulders and head come back, and right away turn the other way. Coordinate with the breath: exhale as you turn, inhale as you come back.' },
      { t: 208, title: '5. Punch with angry eyes', text: 'Sink the chi, then take a wide step, about double shoulder width. Make fists, pull them to the sides of your hips and sink into a horse riding stance. The right fist punches out slowly, squeezing, and your eyes get big (the angry eyes). Release, relax the eyes and pull back; then the other hand.', tip: 'The breath comes in as the fist comes in and goes out as you punch.' },
      { t: 308, title: '6. Bounce on the toes', text: 'Straighten, bring your feet together and sink the chi. Lift up under the balls of your feet onto your toes and bounce one to six; on seven hold it up there and drop onto your heels. Do it three times in all.', tip: 'Keep good alignment. If you are out of alignment you might feel tension or pain.' },
      { t: 402, title: 'Reset with a sigh', text: 'Feet hip width apart again, sink the chi, hands float out and in and ease down the front of the body. Breathe in, and you can make a loud sighing noise as you come down. Take a wide step out to the side.' },
      { t: 428, title: '7. Wag the tail', text: 'Hands from the hips to the thighs. Lean over to the side with your head down in front, and your hips go side to side as your head shakes. Tip over to the other side, look down at the floor and wag the tail. Come back up to the center and sink back down.', tip: 'Lean only as far as is comfortable.' },
      { t: 496, title: 'Sink the chi', text: 'Feet back together. Sink the chi once more, get all the energy centered and grounded, floating into the heart and then down, breathing in as the hands come up and out as they come down.' },
      { t: 519, title: '8. Touch the sky and the earth', text: 'Hands reach up above you into space with a little bit of a bend as you look up to the sky. Come down in front of your body, tuck the hands behind your back and drag them down the back of your legs, brushing the top of your feet. Lift back up, brushing the sky. Bend your knees as you come down.', tip: 'You do not have to touch your feet if that is not comfortable.' },
      { t: 585, title: 'Finish', text: 'Hands float down to the side, nice and easy. Relax and sink the chi one last time.' }
    ]
  },
  {
    id: 'eight-brocades',
    n: 3,
    title: 'Eight Brocades Qigong (LuChin)',
    kind: 'Qigong',
    section: 'Movement and Breath',
    youtube: '41T7JQsTr3k',
    seconds: 1032,
    by: 'QiYoga With LuChin',
    alt: true,
    cards: [{ t: 0, title: 'Follow along', text: 'Practice the Eight Brocades by following the video. A second video for the same practice.' }]
  },
  {
    id: 'jin-shin-36-breaths',
    n: 4,
    title: 'Jin Shin 36 Breaths',
    kind: 'Breathing',
    section: 'Movement and Breath',
    youtube: 'h3E0qDoI6kM',
    seconds: 393,
    by: 'Rosemary Alden - Jin Shin self help',
    note: 'Cards are from the Health Is In Your Hands guide (Jin Shin Jyutsu: 36 Breaths on the Fingers and the finger chart). The times follow the video.',
    cards: [
      { t: 1, title: 'Begin with your physical breath', text: 'Focus on your breath, in and out of the lungs.', tip: 'Harmonizing attitudes (patterns of thinking and feeling) begins with awareness of your breathing and of your feelings and thoughts (needs, values and beliefs).' },
      { t: 27, title: 'Then the cosmic breath', text: 'Focus on the cosmic (nonphysical) breath: as you exhale, imagine your energy going down the front of your body, and on the inhale bring your energy up the back of your body, aware of your sacred definition as an Energy Being.' },
      { t: 66, title: 'Thumb: worry', text: 'Hold either thumb as in the picture and count 3 deliberate exhales and inhales on it. In all: 3 breaths on each finger and 3 in the palm, 18 breaths on one hand.', rows: [['Harmonizes', 'The attitude of WORRY'], ['Am I feeling', 'worried, confused, scattered, uncertain'], ['Because I need', 'grounding, boundaries, order, structure'], ['Values', 'centered, grounded (the word on the hand is GROUNDED)'], ['Element, color', 'Earth, yellow'], ['Organ functions', 'stomach, spleen'], ['Safety Energy Locks', '1 to 4']], tip: 'A Safety Energy Lock is a site on the body that acts like a circuit breaker for blocked energy.' },
      { t: 118, title: 'Index finger: fear', text: 'Hold the index finger and count 3 deliberate exhales and inhales.', rows: [['Harmonizes', 'The attitude of FEAR'], ['Am I feeling', 'scared, insecure, restless, impatient, indifferent, vulnerable'], ['Because I need', 'reassurance, comfort, security, understanding'], ['Values', 'wisdom, courage (TRANQUIL)'], ['Element, color', 'Water, blue'], ['Organ functions', 'bladder, kidney'], ['Safety Energy Lock', '23']] },
      { t: 157, title: 'Middle finger: anger', text: 'Continue with the middle finger, 3 deliberate exhales and inhales.', rows: [['Harmonizes', 'The attitude of ANGER'], ['Am I feeling', 'angry, frustrated, rigid, ambivalent, cranky'], ['Because I need', 'acknowledgment, flexibility, support, to be seen'], ['Values', 'flexibility, support (ADAPTABLE)'], ['Element, color', 'Ether, green'], ['Organ functions', 'gallbladder, liver'], ['Safety Energy Locks', '16 to 22']] },
      { t: 185, title: 'Ring finger: sadness and grief', text: 'Continue with the ring finger, 3 deliberate exhales and inhales.', rows: [['Harmonizes', 'The attitude of SADNESS, GRIEF and ATTACHMENT'], ['Am I feeling', 'sad, disconnected, gloomy, depressed, bored'], ['Because I need', 'comfort, communication, belonging, simplicity, to let go, to allow'], ['Values', 'connection, letting go (COMMUNICATIVE)'], ['Element, color', 'Air, white'], ['Organ functions', 'lung, large intestine'], ['Safety Energy Locks', '5 to 15']] },
      { t: 210, title: 'Little finger: pretense and "shoulds"', text: 'Continue with the little finger, 3 deliberate exhales and inhales.', rows: [['Harmonizes', 'The attitude of PRETENSE and "SHOULDS"'], ['Am I feeling', 'anxious, exhausted, ashamed, hurt, nervous, uneasy'], ['Because I need', 'integrity, authenticity, clarity, fairness, acknowledgment'], ['Values', 'integrity, fairness (JOYFUL)'], ['Element, color', 'Fire, red'], ['Organ functions', 'heart, small intestine'], ['Safety Energy Locks', '24 to 26']] },
      { t: 234, title: 'Palm: stress', text: 'Hold the palm for 3 breaths. That makes 18 breaths so far.', rows: [['Harmonizes', 'The attitude of STRESS'], ['Am I feeling', 'hopeless, helpless, purposeless'], ['Because I need', 'meaning, purpose, inspiration, peace of heart and mind'], ['Values', 'nourishment, inspiration'], ['Element, color, locks', 'All'], ['Organ functions', 'diaphragm, umbilicus']] },
      { t: 254, title: 'Halfway: 18 breaths', text: 'Each part of a finger works on a different part of the system: the base on the physical (skin, blood, muscles and bones), the middle on mental activity, and the tip on emotions and spirituality.' },
      { t: 286, title: 'Repeat on the other hand', text: 'Repeat on the other hand for 36 harmonizing breaths in all, inhaling and exhaling within the sacred energy definition of your cosmic breath. Start with the thumb and move through each finger. You do not need to count; only the palm needs attention to the count.' },
      { t: 352, title: 'Finish with the palm', text: 'Hold the palm for 3 breaths to complete the 36 breaths. Notice whether your breath is becoming deeper and more rhythmic.', tip: 'The guide also shows another version: 8 mudras, with 2 full breaths for each finger pose, plus 10 full breaths with the hands folded.' }
    ]
  },
  {
    id: 'taijifit-first-2-combos',
    n: 5,
    title: 'TaijiFit First Two Combos',
    kind: 'Taiji',
    section: 'Movement and Breath',
    youtube: 'HA6ylQ-rIA0',
    seconds: 439,
    by: 'danielmt',
    hosted: true, // our own video: a copy is in video/<id>.mp4 (plays from there, can be saved for offline) with YouTube as the fallback
    cards: [
      { t: 0, title: 'Sink the chi', text: 'Release the tension in your shoulders and neck. Take a deep breath in, arms come up, hands in toward your body and down: sink the chi. Breathe in, breathe out, and do it one more time.' },
      { t: 29, title: 'Open the door', text: 'One foot steps out (it does not matter which). Arms come up as you breathe in, then come down as you breathe out.' },
      { t: 59, title: 'Embrace the moon', text: 'One hand comes up above and one underneath, holding the giant moon in your arms. Breathe in as your hands come out, and out as your hands come in.' },
      { t: 89, title: 'Hug a tree and sink the chi', text: 'Embrace the moon in, then hug a tree: arms come out and back in. Sink the chi.' },
      { t: 112, title: 'Drift like a gentle breeze', text: 'Breathe in as your arms go up and out as your hands go down. Then the hands drift from side to side like a gentle breeze. As your hands go to one side, the heel of the opposite foot comes out and then back in.' },
      { t: 170, title: 'Play the pipa', text: 'The heel comes out, one hand comes out above the foot and the other hand comes down. Then a big circle, a little circle, and play the pipa. Sway back to the other side.' },
      { t: 212, title: 'Throw the frisbee', text: 'Embrace the moon. The hand that is on top comes back behind and throws the frisbee. The hand behind the back then comes up on top for the next embrace.' },
      { t: 228, title: 'Part the horse\'s mane', text: 'Embrace the moon, then part the horse\'s mane: the back hand drops down by the hip and the front hand tosses out. Come back, then a big circle, a little circle and play the pipa.' },
      { t: 296, title: 'Play the pipa, three times', text: 'Come back and do a big circle, a little circle and play the pipa three times.' },
      { t: 311, title: 'Add a step', text: 'Embrace the moon, step in with the front foot and step out into the corner, with the top hand going behind the back. Throw the frisbee three times, then part the horse\'s mane, then both hands come back out and do the big circle, little circle and play the pipa.' },
      { t: 403, title: 'Close', text: 'Three of those, then both hands come up for the big circle, little circle and play the pipa. After three, step in, hug a tree, and sink the chi.' }
    ]
  },
  {
    id: 'reiki-self-treatment',
    n: 6,
    title: 'Reiki Self-Treatment',
    kind: 'Reiki',
    section: 'Movement and Breath',
    youtube: 'eMWn3o0F2Ws',
    seconds: 1224,
    by: 'International School of Reiki',
    cards: [{ t: 0, title: 'Follow along', text: 'Practice along with this guided energy work. Notice any shifts between before and after.' }]
  },
  {
    id: 'reiki-self-healing',
    n: 6,
    title: 'Self Energy Healing Reiki',
    kind: 'Reiki',
    section: 'Movement and Breath',
    youtube: 'sp4eWk2fkbg',
    seconds: 755,
    by: 'danielmt',
    hosted: true, // our own video: a copy is in video/<id>.mp4 (plays from there, can be saved for offline) with YouTube as the fallback
    alt: true,
    note: 'The video is mostly quiet between the spoken cues. The times follow the video.',
    cards: [
      { t: 0, title: 'Begin', text: 'Place your hands together in front of you and settle in. The video is quiet between cues: stay with each position for as long as it feels right.' },
      { t: 42, title: 'Eyes', text: 'Place the palms of your hands over your eyes.' },
      { t: 97, title: 'Temples', text: 'Move your hands to your temples.' },
      { t: 168, title: 'Back of the head', text: 'Move your hands to the back of your head.' },
      { t: 215, title: 'Throat', text: 'Move your hands to your throat.' },
      { t: 273, title: 'Heart', text: 'Move your hands to your heart.' },
      { t: 334, title: 'Solar plexus', text: 'Move your hands to your solar plexus.' },
      { t: 398, title: 'Abdomen', text: 'Move your hands to your abdomen.' },
      { t: 457, title: 'Groin', text: 'Move your hands to the groin area.', tip: 'Skip a position, or rest your hands nearby, if it does not feel comfortable.' },
      { t: 528, title: 'Shoulders', text: 'Move your hands to your shoulders.' },
      { t: 588, title: 'Shoulder blades', text: 'Reach your hands toward your shoulder blades.' },
      { t: 647, title: 'Kidney area', text: 'Move your hands to the kidney area at the low back.' },
      { t: 712, title: 'Tailbone', text: 'Move your hands to your tailbone.' },
      { t: 740, title: 'Seal the practice', text: 'Repeat three times: I seal this process with divine love and wisdom.' }
    ]
  },
  {
    id: 'taiji-flow-foundations',
    n: 7,
    title: 'Taiji Flow Foundations',
    kind: 'Taiji',
    section: 'Movement and Breath',
    youtube: '1zMt5daZwec',
    seconds: 1550,
    by: 'danielmt',
    hosted: true, // our own video: a copy is in video/<id>.mp4 (plays from there, can be saved for offline) with YouTube as the fallback
    cards: [
      { t: 0, title: 'Release and sink the chi', text: 'Release all the tension in your body and shake out. Knees slightly bent. Breathe throughout. Hands come out to the side as you breathe in, gently toward the middle and down as you breathe out: this is sinking the chi. Do it again, and let out a big sigh.', tip: 'If you notice tension in your arms or shoulders, breathe and relax.' },
      { t: 46, title: 'Step out and open the door', text: 'Step out with either foot. There is nothing to learn here and nothing to get right: all you need to do is relax and let the tension release. Hands come up in front of you as you breathe in, then sink down. This is opening the door.' },
      { t: 80, title: 'Embrace the moon', text: 'Hands come up, knees slightly bent, hands come out as you breathe in, and you embrace the moon as you breathe out. Relax your arms and keep your elbows bent. Then the other side.' },
      { t: 131, title: 'Hug a tree', text: 'Arms do not need to go all the way out to the side. Breathe in, arms to the middle, breathe out. Arms go up to the side, not too high (chest level), bring the energy into the middle and ground it to the ground.' },
      { t: 156, title: 'Drift side to side', text: 'Hands come up in front of your chest and drift side to side very gently, feet about hip width apart, weight shifting from foot to foot. When your hands come to one side, the heel of the opposite foot comes out. Then the same on the other side.' },
      { t: 215, title: 'Play the pipa', text: 'The heel comes out, one hand goes over the foot and the other over the knee. This time the hands go palm up and do a little circle as you step back in and switch to the other side. This is called play the pipa.' },
      { t: 238, title: 'Throw the frisbee', text: 'Embrace the moon, then the top hand goes behind the back. Twist a little, gently, and throw a frisbee.' },
      { t: 262, title: 'Part the horse\'s mane', text: 'As you come in, the hand from behind the back comes on top and you embrace the moon again. Throw the frisbee; as the top hand comes down, you part the horse\'s mane. Then the hands come back in front for the big circle and the pipa. Do it three times.' },
      { t: 290, title: 'Same on the other side', text: 'Back to the other side: embrace the moon, throw the frisbee, part the horse\'s mane, and play the pipa with the big circle.' },
      { t: 350, title: 'Add a step', text: 'Embrace the moon again, but this time the foot steps in and you step out, with the top hand going behind the back as before. This is the last one before you come back, with the hand from behind the back coming on top.' },
      { t: 384, title: 'Third round', text: 'Hands come out for the pipa, breathing. Embrace the moon on this side with a step in and a step out, throw the frisbee, and part the horse\'s mane. Let out a big sigh. Play the pipa one more time on each side.' },
      { t: 445, title: 'Hug a big giant tree', text: 'Hands come out to the side, back to the center and down. Sink the chi.' },
      { t: 470, title: 'Hold a ball of energy', text: 'Hold a ball of energy between your hands and feel it, almost like two magnets. Rotate the ball: maybe it is a crystal ball where you can see the future.' },
      { t: 494, title: 'Repulse the monkey', text: 'The hand on the bottom comes down to the side, out to the side and forward (not too high) and pushes past the other hand. Rotate down gently, not too far to the back. Then switch hands and alternate. It is a metaphor for the monkey mind: push away the thoughts that no longer serve you, and release them. Breathe in, and breathe out as you push it away.', tip: 'Nothing should cause pain. If you notice tension in your shoulders, do less and move your hands even less.' },
      { t: 592, title: 'Brush knee and twist', text: 'One hand goes to the side and the other comes into the chest. Step the foot in and go up and down, all the weight on one foot. Both hands go down as you step out for brush knee and twist, and come all the way around. Brush knee and twist, three times, then hands come over for a big rainbow to the other side.' },
      { t: 651, title: 'Brush knee and twist, other side', text: 'Step in and crouch down on this side with your hands comfortable. Imagine a to-do list on your hand: what is next? Both hands together, then step out with this foot for brush knee and twist, all the way around. Repeat, and the hand comes over for a big rainbow over the top.' },
      { t: 731, title: 'Third round', text: 'Onto the other side, both hands together, and on the third one step out for brush knee and twist.' },
      { t: 758, title: 'Hug a tree', text: 'Hug a tree before the next flow.' },
      { t: 778, title: 'Cloud hands', text: 'Hands come up to the middle and go out to the side. One hand comes down, scoops around and comes up, and the hands change position. Then the other side. The clouds are gently drifting in the breeze from side to side on a nice sunny day. Looking up at the sky.' },
      { t: 819, title: 'Single whip', text: 'Make a little hook with one hand, and the other hand goes out. Release the hook and go back into cloud hands, the breeze blowing again. On the next side, make a hook with the other hand and do the single whip on that side. One more on each side.' },
      { t: 901, title: 'Snake creeps through the grass', text: 'After the single whip, come back down and around: the snake creeps through the grass, down and out. Release the hook and go back to cloud hands, the clouds blowing in the wind again. Single whip on the other side, then the snake again.', tip: 'If your arms get tired, take a little break: pause the video and come back to it later.' },
      { t: 972, title: 'Hug a tree and sink the chi', text: 'Hug a tree in the front, sink the chi, and let out a big sigh on this one. Then back to it, with hands coming up and out.' },
      { t: 990, title: 'Cloud hands again', text: 'Do the cloud hands again, something floating past us. Birds are chirping, a beautiful day. This time the hand comes over, you make the hook, and then step in and step out into a comfortable lunge.', tip: 'How low you go is up to you: as low as is comfortable for your body.' },
      { t: 1020, title: 'Single whip with a step', text: 'Do the single whip with a step this time. Slow it down: breathe in, breathe out, and then release the hook.' },
      { t: 1039, title: 'Other side with a step', text: 'Cloud hands again, then make a hook on the other side as you step in and step out into a comfortable distance. Get down as low as is comfortable for you for the single whip. Release the hook and cloud hands. One more on this side.' },
      { t: 1080, title: 'Go low, then snake', text: 'A little stretch here: this time as you come back, come down as low as feels good and your hips go back into the single whip. One more time, back down, as low as comfortable, and come out: snake creeps through the grass. One more of those.' },
      { t: 1115, title: 'Single whip, other side', text: 'Hook on the other side, step in, step out for the single whip, and come back down as low as is comfortable. Back up for one more single whip, come back down and around, and the snake.' },
      { t: 1162, title: 'Cloud hands, then hug a tree', text: 'As you come out, release the hook and do the cloud hands one more time. Get your feet closer together and come to the center, hug a big tree, hands out to the side and back, and sink the chi.' },
      { t: 1190, title: 'Grasp the bird\'s tail: push away', text: 'Embrace the moon, step in with this foot and step out, and push outward with the back of your hand. The other hand comes under with a little spiral, and you come to the other side. Embrace the moon, step out, push away what no longer serves us and let go.' },
      { t: 1246, title: 'Stroke it around', text: 'Step out and push that away; the hand comes forward and you stroke it around. A couple more times: the hand goes underneath and spirals to the other side, step out, push with the back of your hand, and stroke.' },
      { t: 1295, title: 'Put it into the cupboard', text: 'Stroke it around, and put it away into the cupboard. One more, then do it on the other side: embrace the moon.' },
      { t: 1344, title: 'Cross the hands and push', text: 'This time push it into the cupboard, then the hands cross over each other and push, a couple more times. The hands come around and open up. Step out and do all of it on the other side.' },
      { t: 1399, title: 'Put it away', text: 'Put it all around and into the cupboard. The hands cross over each other and then push it away. This is called grasp the bird\'s tail. Open up, other side.' },
      { t: 1418, title: 'Hug a tree and sink the chi', text: 'Put it away, hands cross over each other and push: grasping the bird\'s tail. Open up, hug a tree and sink the chi.' },
      { t: 1435, title: 'Open the heart', text: 'The very last thing is opening the heart. Sink the chi once more, and as you come up go a little higher, to the top of your head. Come down, the hand comes up over the belly and up to your heart space. Push that energy up to the heart space, come down and around, and make a diamond shape with your hands in front of your heart. Push out and beam that heart energy out toward the world, then release.' },
      { t: 1518, title: 'Beam it out and sink the chi', text: 'Release the belly, lift that heart energy into your heart and release it down. Come around, come up with the diamond in front of your heart space, and beam the heart energy out a little further this time, and a little further. Release and sink the chi.' }
    ]
  }
,
  {
    id: 'taiji-flow-foundations-silent',
    n: 7,
    title: 'Taiji Flow Foundations (silent cueing)',
    kind: 'Taiji',
    section: 'Movement and Breath',
    youtube: 'DBKvCAbQhmk',
    seconds: 1205,
    by: 'danielmt',
    hosted: true, // our own video: a copy is in video/<id>.mp4 (plays from there, can be saved for offline) with YouTube as the fallback
    alt: true,
    cards: [{ t: 0, title: 'Follow along', text: 'The same Taiji flow as the guided video, with only silent cues. Once you know the sequence, move with your breath and let the flow carry you.', tip: 'New to it? Do the guided Taiji Flow Foundations first.' }]
  }
,
  {
    id: 'head-neck-self-massage',
    n: 8,
    title: 'Head and Neck Self-Massage',
    kind: 'Self massage',
    section: 'Self-Massage',
    youtube: 'x4W4VhU8BMY',
    seconds: 386,
    by: 'Rachel Richards Massage',
    cards: [{ t: 0, title: 'Follow along', text: 'Follow the video and practice the self-massage for the head and neck. Notice how your head and neck feel when you finish.' }]
  },
  {
    id: 'self-reflexology',
    n: 9,
    title: 'Reflexology',
    kind: 'Reflexology',
    section: 'Self-Massage',
    youtube: '1ZMJxQjZpHk',
    seconds: 823,
    by: 'danielmt',
    hosted: true, // our own video: a copy is in video/<id>.mp4 (plays from there, can be saved for offline) with YouTube as the fallback
    cards: [
      { t: 0, title: 'Right foot: diaphragm line', text: 'Just under the ball of the foot. Spread outward as you inhale and come back to the center as you exhale. This line divides the body above and below the diaphragm.', tip: 'Start with the right foot, then the left. Pause on any point where you notice tightness, and spend extra time there.' },
      { t: 16, title: 'Spine', text: 'The spinal reflexes run along the inside arch: seven cervical at the top (C7 at the head of the first metatarsal), twelve thoracic (use your knuckles), then the lumbar spine, and the sacrum at the very bottom.' },
      { t: 40, title: 'Thyroid, pituitary and pineal', text: 'Thyroid and parathyroid are at the base of the big toe: use a back and forth friction. The pituitary is at the widest part of the big toe: press straight in, a little toward the medial side. The pineal is at the tip of the toe: come down at about 45 degrees. It can help with sleep issues (the pineal gland controls melatonin).' },
      { t: 83, title: 'Sinus points', text: 'At the base and in the center of each of toes 2 to 5, just like the points on the big toe. Work back and forth.' },
      { t: 91, title: 'Shoulder, elbow, hip and knee', text: 'On the outside of the foot. The shoulder is on the fifth metatarsal: work the top, the bottom and the side to reach the front, back and side of the shoulder. The elbow is just under the tuberosity of the fifth metatarsal. The hip and the knee are in little grooves closer to the heel.' },
      { t: 119, title: 'Ears and eyes', text: 'Between the toes, still on the sole. The two outer points are the ears and the two inner points are the eyes.' },
      { t: 148, title: 'Esophagus and thymus', text: 'The esophagus is in the groove between the first and second toe: work down from the toe (helpful for heartburn). The thymus is on the ball of the foot in line with the big toe and supports the immune system.' },
      { t: 171, title: 'Lungs', text: 'On the ball of the foot in line with toes 2 to 5. Massage back and forth across the lung area.' },
      { t: 183, title: 'Liver and gallbladder', text: 'Right foot only (they are on the right side of the body). The liver is on the outside of the foot just below the ball. The gallbladder is in line with the fourth toe, in the small hollow right next to the liver: press in firmly and move the foot around a little. The heart and spleen are on the left foot.' },
      { t: 225, title: 'Stomach and pancreas', text: 'The stomach is on the inside of the foot: massage in a downward motion, top to bottom. The pancreas is deep to the stomach, so press a little deeper. It controls insulin and digestive enzymes, so these are good places for digestion issues.' },
      { t: 264, title: 'Adrenal, kidney and bladder', text: 'The adrenal gland is in line with the second toe, just below the diaphragm line. The kidney is just below it. Come down at an angle toward the first toe (the ureter) to the bladder, just above the heel, and go down that line many times.' },
      { t: 302, title: 'Colon and small intestines', text: 'On the right foot the colon starts on the outside just above the heel: go up and then over, several times. The small intestines are worked back and forth. Switch to your knuckles or a tool when your thumbs tire.' },
      { t: 349, title: 'Sciatic nerve', text: 'The whole heel. Work it back and forth, with your knuckles or a loose fist.', tip: 'With a tool, be careful not to go too deep: it is easy to go too far when you work on yourself.' },
      { t: 372, title: 'Ankle points', text: 'Just in front of the ankle bones, from the outside to the inside: the uterus or prostate and the ovary or testicle, with the fallopian tube path between them.' },
      { t: 408, title: 'Lymph drainage and chest', text: 'Massage the back of the ankle and between the toes (the main one is between the big toe and the second toe) toward the heart. Then the chest, on the top of the foot, from medial to lateral.' },
      { t: 437, title: 'Now the left foot', text: 'Repeat all of the points on the left foot, starting again at the diaphragm: spread out as you inhale, back to the center as you exhale.' },
      { t: 462, title: 'Left foot: spine', text: 'The seven cervical vertebrae are especially good to work if you have neck tension on the left side. Then the twelve thoracic (knuckles), the five lumbar and the sacrum. Going down feels best.' },
      { t: 501, title: 'Left foot: thyroid, pituitary, pineal', text: 'Thyroid and parathyroid with back and forth friction at the base of the big toe. The pituitary at the widest part of the big toe: press straight in and a little medial, and go around in circles. The pineal at a 45 degree angle.' },
      { t: 535, title: 'Left foot: sinus and shoulder', text: 'The sinus points at the base and the center of toes 2 to 5. Then the shoulder on the fifth metatarsal (top and bottom), the elbow just under its tuberosity, and the hip and knee in the grooves near the heel on the outside, where there is usually a little sensitivity.' },
      { t: 576, title: 'Left foot: ears, eyes, esophagus, thymus', text: 'Ears are the two outside points between the toes (you can also work between the toes). The eye points are between toes 1 and 2 and 2 and 3. Then the esophagus down the groove between the first and second toe, and the thymus on the ball of the foot in line with the big toe.' },
      { t: 620, title: 'Left foot: lungs, heart, gallbladder', text: 'On the left foot the lungs are in line with toes 3 to 5, because more of the lungs is on the right side and the heart is on the left. The heart is in line with the second toe on the ball of the foot. The gallbladder point on this side is in the small hollow in line with the fourth or fifth toe.' },
      { t: 652, title: 'Left foot: stomach, pancreas, adrenal, kidney, bladder', text: 'Stomach: downward on the inside of the foot, with the pancreas deep to it near the top middle. Adrenal in line with the second toe near the diaphragm line, the kidney just below, then down at an angle to the bladder above the heel. You can pull the foot back as you go down.' },
      { t: 701, title: 'Left foot: colon and small intestines', text: 'The colon on the left foot starts in line with the first toe, goes over to the outside, up a little, then down and back, so you always work the colon in a clockwise direction. The small intestines are worked up and down on this foot.' },
      { t: 753, title: 'Left foot: sciatic nerve and ankle', text: 'Work the whole heel back and forth for the sciatic nerve, then the ankle points in front of the ankle bones from the outside toward the inside, several times.' },
      { t: 786, title: 'Left foot: lymph drainage and chest', text: 'The back of the ankle (Achilles tendon) and between the toes, moving toward the heart. Then the chest, from medial to lateral.' },
      { t: 807, title: 'All the points together', text: 'The video ends with a map of all the points on the sole, and the remaining points on the top of the foot and the ankle.' }
    ]
  }
];
