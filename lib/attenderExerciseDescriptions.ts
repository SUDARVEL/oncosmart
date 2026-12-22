/**
 * Attender-mode wording of the clinical exercise descriptions: the attender
 * reads these and guides the patient. The movement, side and limits must match
 * CLINICAL_EXERCISE_DESCRIPTIONS.
 *
 * Keys have no -left/-right. `{side}` is the side in the exercise id (left when
 * the id has none, as in the clinical copy) and `{other}` is the opposite side.
 */

type Copy = { en: string; ta: string };

const COPY: Record<string, Copy> = {
  'diaphragmatic-breathing': {
    en: 'Improves lung expansion and helps your patient breathe better. Ask them to sit upright on a chair, with one hand on their chest and the other on their abdomen. They should breathe in slowly through the nose, feel the abdomen rise, and breathe out gently through the mouth.',
    ta: 'நுரையீரல் விரிவை அதிகரித்து, நோயாளியின் சுவாசத்தை மேம்படுத்த உதவும். நோயாளி நாற்காலியில் நிமிர்ந்து அமர்ந்து, ஒரு கையை மார்பிலும் மற்றொரு கையை வயிற்றிலும் வைக்க வேண்டும். மூக்கில் மெதுவாக சுவாசித்து வயிறு உயர்வதை உணர்ந்து, வாயால் மெதுவாக வெளியே விட வேண்டும்.',
  },
  'ankle-pumps': {
    en: 'Improves blood circulation and prevents stiffness in the legs. Ask your patient to sit upright on the bed with their legs straight. They should slowly move their feet up and down.',
    ta: 'கால்களில் இரத்த ஓட்டத்தை மேம்படுத்தி, விறைப்பைத் தடுக்க உதவுகிறது. நோயாளி படுக்கையில் கால்களை நேராக வைத்து அமர வேண்டும். பாதங்களை மெதுவாக மேலும் கீழும் அசைக்க வேண்டும்.',
  },
  'thoracic-expansion': {
    en: 'Improves chest expansion and lung capacity. Ask your patient to take a deep breath while expanding their chest. They should hold for a few seconds and slowly breathe out.',
    ta: 'மார்பு விரிவை அதிகரித்து நுரையீரல் செயல்பாட்டை மேம்படுத்தும். நோயாளி ஆழமாக சுவாசிக்கும்போது மார்பை விரிவாக்க வேண்டும். சில விநாடிகள் தங்கி மெதுவாக சுவாசத்தை வெளியே விட வேண்டும்.',
  },
  'chest-stretch': {
    en: 'Improves flexibility of the chest muscles. Ask your patient to stand in a doorframe with their hands at shoulder height. They should gently lean forward until they feel a stretch across the front of the chest.',
    ta: 'மார்பு தசைகளின் நெகிழ்வுத்தன்மையை மேம்படுத்த உதவும். நோயாளி வாசல் கட்டத்தில் நின்று, தோள்பட்டை உயரத்தில் கைகளை வைக்க வேண்டும். மார்பின் முன்புறத்தில் இழுக்கும் உணர்வு ஏற்படும் வரை மெதுவாக உடலை முன்புறமாக சாய்க்க வேண்டும்.',
  },
  'arm-circles': {
    en: 'Improves shoulder mobility and circulation. Ask your patient to lift their arms and slowly rotate them in a circular motion.',
    ta: 'தோள்பட்டை இயக்கத்தை மேம்படுத்தும். நோயாளி கைகளை உயர்த்தி வட்டமாக மெதுவாக சுழற்ற வேண்டும்.',
  },
  'arm-rotation': {
    en: 'Improves shoulder mobility and circulation. Ask your patient to lift their arms and slowly rotate them in a circular motion.',
    ta: 'தோள்பட்டை இயக்கத்தை மேம்படுத்தும். நோயாளி கைகளை உயர்த்தி வட்டமாக மெதுவாக சுழற்ற வேண்டும்.',
  },
  'biceps-curls': {
    en: 'Strengthens arm muscles. Ask your patient to bend their elbows and bring their hands toward their shoulders, then slowly lower them.',
    ta: 'கை தசைகளை பலப்படுத்தும். நோயாளி முழங்கைகளை மடக்கி கைகளை தோள்களுக்கு அருகே கொண்டு வந்து மெதுவாக கீழிறக்க வேண்டும்.',
  },
  'shoulder-shrugging': {
    en: 'Relieves shoulder tension and improves mobility. Ask your patient to lift both shoulders towards their ears and slowly relax.',
    ta: 'தோள்பட்டை இறுக்கத்தை குறைக்க உதவும். நோயாளி தோள்களை காதுகளை நோக்கி உயர்த்தி மீண்டும் தளர்த்த வேண்டும்.',
  },
  'wall-climbing': {
    en: 'Improves shoulder mobility. Ask your patient to stand facing the wall with their {side} hand on the wall. They should slowly slide the hand upward along the wall to a comfortable height, then slowly return to the starting position.',
    ta: 'தோளின் இயக்கத்தை மேம்படுத்த உதவும். நோயாளி சுவரை நோக்கி நின்று, {side} கையை சுவரில் வைக்க வேண்டும். மெதுவாக கையை சுவரில் மேல்நோக்கி நகர்த்தி, வசதியாக இருக்கும் உயரம் வரை கொண்டு செல்ல வேண்டும். பின்னர் மெதுவாக கையை ஆரம்ப நிலைக்கு கொண்டு வர வேண்டும்.',
  },
  'wall-slides': {
    en: 'Improves shoulder mobility. Ask your patient to stand with their back against the wall and their arms raised to shoulder height. They should slowly slide their arms upward along the wall to a comfortable range, then slide them back to the starting position.',
    ta: 'தோள்பட்டை அசைவுத்திறனை மேம்படுத்த உதவும். நோயாளி முதுகை சுவரில் சாய்த்து நின்று, கைகளை தோள்பட்டை உயரத்தில் வைக்க வேண்டும். மெதுவாக கைகளை சுவரில் மேல்நோக்கி நகர்த்தி, வசதியான அளவு வரை உயர்த்த வேண்டும். பின்னர் கைகளை மெதுவாக ஆரம்ப நிலைக்கு கொண்டு வர வேண்டும்.',
  },
  'wall-pushup': {
    en: 'Improves upper-body strength. Ask your patient to stand facing the wall with their hands at shoulder height. They should slowly bend their elbows and lean toward the wall, then gently push back to the starting position.',
    ta: 'மேல் உடல் தசைகளின் வலிமையை மேம்படுத்த உதவும். நோயாளி சுவரை நோக்கி நின்று, கைகளை தோள்பட்டை உயரத்தில் சுவரில் வைக்க வேண்டும். மெதுவாக முழங்கைகளை மடக்கி, உடலை சுவரை நோக்கி சாய்க்க வேண்டும். பின்னர் மெதுவாக தள்ளி ஆரம்ப நிலைக்கு வர வேண்டும்.',
  },
  'triceps-stretch': {
    en: 'Helps stretch the muscles at the back of the upper arm. Ask your patient to place their {side} arm behind their head and gently pull the {side} elbow with their {other} hand. They should feel a stretch at the back of the {side} upper arm.',
    ta: 'மேல் கையின் பின்புறத் தசைகளை நீட்ட உதவும். நோயாளி {side} கையை தலைக்கு பின்னால் வைத்து, {other} கையால் {side} முழங்கையை மெதுவாக இழுக்க வேண்டும். {side} மேல் கையின் பின்புறத்தில் இழுக்கும் உணர்வு இருக்கும்.',
  },
  'spot-marching': {
    en: 'Improves circulation and endurance. Ask your patient to stand straight and march in place by lifting their knees alternately.',
    ta: 'இரத்த ஓட்டத்தையும் சக்தியையும் மேம்படுத்தும். நோயாளி நேராக நின்று மாறி மாறி முழங்கால்களை உயர்த்தி இடத்தில் நடைபோட வேண்டும்.',
  },
  'neck-flexion-extension': {
    en: 'Improves neck mobility and helps reduce stiffness. Ask your patient to slowly bend their head forward, bringing the chin towards the chest, then return to the starting position and gently tilt the head backwards within their comfortable range.',
    ta: 'கழுத்தின் இயக்கத்தை மேம்படுத்தி, இறுக்கத்தைக் குறைக்க உதவும். நோயாளி தலையை மெதுவாகக் கீழே சாய்த்து, தாடையை மார்பை நோக்கிக் கொண்டு வந்து, மீண்டும் ஆரம்ப நிலைக்குத் திரும்பி, பின்னர் வசதியான அளவு வரை தலையைப் பின்னால் சாய்க்க வேண்டும்.',
  },
  'jaw-opening-closing': {
    en: 'Helps improve jaw and mouth mobility. Ask your patient to stand upright and slowly open their mouth as wide as comfortable. They should then gently close their mouth and return to the starting position.',
    ta: 'தாடை மற்றும் வாயின் இயக்கத்தை மேம்படுத்த உதவும். நோயாளி நிமிர்ந்து நின்று, வசதியாக இருக்கும் அளவு வரை மெதுவாக வாயைத் திறக்க வேண்டும். பின்னர் மெதுவாக வாயை மூடி, ஆரம்ப நிலைக்கு திரும்ப வேண்டும்.',
  },
  'jaw-side-to-side': {
    en: 'Helps improve jaw mobility. Ask your patient to stand upright and slowly move their lower jaw to the left side as far as comfortable. They should then move the lower jaw to the right side and return to the starting position.',
    ta: 'தாடையின் இயக்கத்தை மேம்படுத்த உதவும். நோயாளி நிமிர்ந்து நின்று, கீழ் தாடையை வசதியாக இருக்கும் அளவு வரை மெதுவாக இடது பக்கமாக நகர்த்த வேண்டும். அடுத்து, கீழ் தாடையை வலது பக்கமாக நகர்த்தி, ஆரம்ப நிலைக்கு திரும்ப வேண்டும்.',
  },
  'neck-stretch': {
    en: 'Helps improve neck movement. Ask your patient to stand upright with their shoulders relaxed. They should slowly tilt their head towards their {other} shoulder and gently apply pressure with their {other} hand. They should feel a stretch along the {side} side of the neck.',
    ta: 'கழுத்தின் இயக்கத்தை மேம்படுத்த உதவும். நோயாளி நிமிர்ந்து நின்று, தோள்களை தளர்வாக வைத்திருக்க வேண்டும். மெதுவாக தலையை {other} தோள்பக்கம் சாய்த்து, {other} கையால் மெதுவாக அழுத்தம் கொடுக்க வேண்டும். கழுத்தின் {side} பக்கத்தில் இழுக்கும் உணர்வு இருக்கும்.',
  },
  'seated-knee-extension': {
    en: 'Strengthens the thigh muscles and improves knee movement. Ask your patient to sit comfortably on a chair. They should slowly straighten their {side} knee by lifting the lower leg upward, then slowly lower it back down.',
    ta: 'தொடையின் தசைகளை வலுப்படுத்தி, முழங்கால் இயக்கத்தை மேம்படுத்துகிறது. நோயாளி நாற்காலியில் வசதியாக அமர வேண்டும். {side} காலை மெதுவாக மேலே உயர்த்தி, முழங்காலை நேராக நீட்ட வேண்டும். பின்னர் மெதுவாக காலை கீழே இறக்க வேண்டும்.',
  },
  'standing-hamstring-curls': {
    en: 'Strengthens the back of the thigh and improves knee movement. Ask your patient to stand upright and hold the chair for support. They should slowly bend their {side} knee toward the buttock as far as comfortable, then slowly return the leg to the starting position.',
    ta: 'தொடையின் பின்புறத் தசைகளை வலுப்படுத்தி, முழங்கால் இயக்கத்தை மேம்படுத்துகிறது. நோயாளி நிமிர்ந்து நின்று, ஆதரவாக நாற்காலியை பிடிக்க வேண்டும். {side} முழங்காலை வசதியான அளவு வரை மெதுவாக மடக்கி, காலை பின்புறமாக உயர்த்த வேண்டும். பின்னர் மெதுவாக காலை ஆரம்ப நிலைக்கு கொண்டு வர வேண்டும்.',
  },
  'hamstring-stretch': {
    en: 'Improves flexibility of the muscles at the back of the thigh. Ask your patient to lie on their back and place the heel of the leg on a chair of comfortable height, keeping the knee straight. They should gently pull their toes towards themselves until they feel a stretch.',
    ta: 'தொடையின் பின்புறத் தசைகளின் நெகிழ்வுத்தன்மையை மேம்படுத்த உதவும். நோயாளி முதுகில் படுத்து, காலை நேராக வைத்தபடி அதன் குதிகாலை வசதியான உயரத்தில் உள்ள நாற்காலியின் மீது வைத்து, கால் விரல்களை மெதுவாக தன்னை நோக்கி இழுக்க வேண்டும்.',
  },
  'quadriceps-stretch': {
    en: 'Improves flexibility of the front thigh muscles. Ask your patient to stand upright and hold the chair for support. They should bend their {side} knee as far as comfortable and gently pull the foot toward the buttock to stretch the front of the thigh.',
    ta: 'தொடையின் முன்புறத் தசைகளை நீட்ட உதவும். நோயாளி நிமிர்ந்து நின்று, ஆதரவாக நாற்காலியை பிடிக்க வேண்டும். {side} முழங்காலை வசதியான அளவு வரை மடக்கி, பாதத்தை மெதுவாக பின்புறமாக கொண்டு சென்று தொடையின் முன்புறத்தை நீட்ட வேண்டும்.',
  },
  'calf-raise': {
    en: 'Strengthens the lower leg muscles and improves balance. Ask your patient to stand upright with their hands on the wall for support. They should slowly lift their heels off the floor, then slowly lower them back down.',
    ta: 'கீழ் கால் தசைகளை வலுப்படுத்தி, சமநிலையை மேம்படுத்துகிறது. நோயாளி நிமிர்ந்து நின்று, ஆதரவாக கைகளை சுவரில் வைக்க வேண்டும். மெதுவாக குதிகால்களை தரையிலிருந்து உயர்த்த வேண்டும். பின்னர் மெதுவாக குதிகால்களை மீண்டும் தரையில் இறக்க வேண்டும்.',
  },
  'straight-leg-raise': {
    en: 'Strengthens the thigh muscles and improves leg strength. Ask your patient to lie comfortably on their back on the bed. They should keep their {side} knee straight and slowly lift the {side} leg as far as comfortable, then slowly lower it back down.',
    ta: 'தொடையின் தசைகளை வலுப்படுத்தி, காலின் வலிமையை மேம்படுத்துகிறது. நோயாளி படுக்கையில் முதுகில் வசதியாக படுத்துக் கொள்ள வேண்டும். {side} காலை நேராக வைத்துக் கொண்டு, வசதியான அளவு வரை மெதுவாக மேலே உயர்த்த வேண்டும். பின்னர் மெதுவாக காலை கீழே இறக்க வேண்டும்.',
  },
  'calf-stretch': {
    en: 'Helps stretch the muscles at the back of the lower leg. Ask your patient to stand upright with their hands on the wall at shoulder height. They should keep their {side} leg straight behind them with the heel on the floor, and gently lean forward until they feel a stretch in the back of the lower leg.',
    ta: 'கீழ் காலின் பின்புறத் தசைகளை நீட்ட உதவும். நோயாளி நிமிர்ந்து நின்று, தோள்பட்டை உயரத்தில் கைகளை சுவரில் வைக்க வேண்டும். {side} காலை நேராக பின்னால் வைத்து, குதிகாலை தரையில் வைத்திருக்க வேண்டும். {side} கீழ் காலின் பின்புறத்தில் இழுக்கும் உணர்வு வரும் வரை மெதுவாக முன்புறமாக சாய வேண்டும்.',
  },
  'incentive-spirometer': {
    en: 'Helps improve lung expansion and encourages deep breathing. Ask your patient to sit upright, place the mouthpiece between their lips, and slowly breathe in through it to raise the balls inside the spirometer.',
    ta: 'நுரையீரல் விரிவை மேம்படுத்தி, ஆழமாகச் சுவாசிக்க உதவும். நோயாளி நேராக அமர்ந்து, வாயில் வைக்கும் பகுதியை உதடுகளால் மூடி, அதன் வழியாக மெதுவாக மூச்சை உள்ளே இழுத்து, ஸ்பைரோமீட்டருக்குள் உள்ள பந்துகளை உயர்த்த வேண்டும்.',
  },
  'shoulder-retraction': {
    en: 'Strengthens the upper back muscles and improves shoulder posture. Ask your patient to stand straight with their elbows bent and close to their body, then gently pull their shoulders backwards and squeeze their upper back.',
    ta: 'மேல் முதுகுத் தசைகளை வலுப்படுத்தி, தோள்களின் நிலையை மேம்படுத்த உதவும். நோயாளி நேராக நின்று, முழங்கைகளை மடக்கி உடலுக்கு அருகில் வைத்து, இரண்டு தோள்களையும் மெதுவாகப் பின்னால் இழுத்து, மேல் முதுகுப் பகுதியை இறுக்க வேண்டும்.',
  },
  'shoulder-external-rotation': {
    en: 'Strengthens the shoulder muscles and improves shoulder movement. Ask your patient to stand straight with their elbows bent and tucked close to their body, then slowly move their forearms outwards within their comfortable range.',
    ta: 'தோள்பட்டை தசைகளை வலுப்படுத்தி, தோளின் இயக்கத்தை மேம்படுத்த உதவும். நோயாளி நேராக நின்று, முழங்கைகளை மடக்கி உடலுக்கு அருகில் வைத்து, முன்கைகளை மெதுவாக வெளிப்புறமாக வசதியான அளவு வரை நகர்த்த வேண்டும்.',
  },
  'heel-slides': {
    en: 'Improves knee movement and helps maintain leg mobility. Ask your patient to lie on their back with their legs straight, then slowly slide the heel towards the buttock by bending the knee, and return to the starting position.',
    ta: 'முழங்கால் இயக்கத்தை மேம்படுத்தி, கால்களின் இயக்கத்தைப் பராமரிக்க உதவும். நோயாளி முதுகில் படுத்து, காலை மெதுவாக மடக்கி குதிகாலை புட்டிப் பகுதியை நோக்கி நகர்த்தி, மீண்டும் ஆரம்ப நிலைக்குக் கொண்டு வர வேண்டும்.',
  },
  'pelvic-bridge': {
    en: 'Strengthens the buttock muscles and improves hip stability. Ask your patient to lie on their back with their knees bent and feet flat on the floor, then slowly lift their hips upwards and lower them back down.',
    ta: 'இடுப்புப் பகுதி தசைகளை வலுப்படுத்தி, இடுப்பின் உறுதித்தன்மையை மேம்படுத்த உதவும். நோயாளி முதுகில் படுத்து, முழங்கால்களை மடக்கி பாதங்களைத் தரையில் வைத்து, இடுப்பை மெதுவாக மேலே உயர்த்தி மீண்டும் கீழே இறக்க வேண்டும்.',
  },
  'unilateral-bridge': {
    en: 'Strengthens the buttock muscles and improves pelvic stability. Ask your patient to lie on their back with their left knee bent and left foot flat on the floor. They should lift their right leg, then slowly raise and lower their hips while keeping the right leg lifted.',
    ta: 'இடுப்புப் பகுதி தசைகளை வலுப்படுத்தி, இடுப்பின் உறுதித்தன்மையை மேம்படுத்த உதவும். நோயாளி முதுகில் படுத்து, இடது முழங்காலை மடக்கி பாதத்தைத் தரையில் வைத்து, வலது காலை உயர்த்தியபடி இடுப்பை மெதுவாக மேலே உயர்த்தி மீண்டும் கீழே இறக்க வேண்டும்.',
  },
  'knee-to-chest': {
    en: 'Improves hip mobility and reduces stiffness. Ask your patient to lie on their back with the {other} leg straight. Using their hands, they should bring their {side} knee toward their chest, then slowly return to the starting position.',
    ta: 'இடுப்பு இயக்கத்தை மேம்படுத்த உதவும். நோயாளி முதுகில் படுத்து {other} காலை நேராக வைத்துக் கொள்ள வேண்டும். கைகளை பயன்படுத்தி {side} முழங்காலை மார்பிற்கு கொண்டு வந்து, பின்னர் மெதுவாக ஆரம்ப நிலைக்கு திரும்ப வேண்டும்.',
  },
  'static-quadriceps': {
    en: 'Strengthens thigh muscles and improves knee control. Ask your patient to sit with their legs stretched forward. They should slowly press their {side} knee toward the floor, hold briefly, then relax.',
    ta: 'தொடை தசைகளை வலுப்படுத்த உதவும். நோயாளி கால்களை நேராக நீட்டி அமர வேண்டும். {side} முழங்காலை தரையை நோக்கி மெதுவாக அழுத்தி சிறிது நேரம் தாங்கி வைத்து பின்னர் தளர்த்த வேண்டும்.',
  },
  'neck-nodding': {
    en: 'Improves neck mobility and helps reduce stiffness. Ask your patient to gently nod their head downwards, bringing the chin towards the chest, then return to the starting position.',
    ta: 'கழுத்தின் இயக்கத்தை மேம்படுத்தி, இறுக்கத்தைக் குறைக்க உதவும். நோயாளி தலையை மெதுவாகக் கீழே சாய்த்து, தாடையை மார்பை நோக்கிக் கொண்டு வந்து, மீண்டும் ஆரம்ப நிலைக்குத் திரும்ப வேண்டும்.',
  },
  'neck-side-flexion': {
    en: 'Improves neck mobility and flexibility. Ask your patient to slowly tilt their head towards their right and left shoulders, staying within their comfortable range.',
    ta: 'கழுத்தின் இயக்கத்தையும் நெகிழ்வுத்தன்மையையும் மேம்படுத்த உதவும். நோயாளி தலையை மெதுவாக வலது மற்றும் இடது தோள்பட்டை நோக்கி, வசதியான அளவு வரை சாய்க்க வேண்டும்.',
  },
  'neck-rotation': {
    en: 'Improves neck mobility and helps maintain comfortable head movement. Ask your patient to slowly turn their head towards the right and left, staying within their comfortable range.',
    ta: 'கழுத்தின் இயக்கத்தை மேம்படுத்தி, தலையை வசதியாகத் திருப்ப உதவும். நோயாளி தலையை மெதுவாக வலது மற்றும் இடது பக்கமாக, வசதியான அளவு வரை திருப்ப வேண்டும்.',
  },
};

export const ATTENDER_ARM_CIRCLES_SHORT_LEVER: Copy = {
  en: 'Improves shoulder mobility and helps reduce stiffness. Ask your patient to bend their elbows and place their hands on their shoulders, then slowly rotate their elbows in circles forwards and backwards.',
  ta: 'தோள்பட்டை இயக்கத்தை மேம்படுத்தி, இறுக்கத்தைக் குறைக்க உதவும். நோயாளி முழங்கைகளை மடக்கி, கைகளைத் தோள்களின் மீது வைத்து, முழங்கைகளை மெதுவாக முன்னும் பின்னும் வட்டமாகச் சுற்ற வேண்டும்.',
};

const SIDE_WORDS = {
  en: { left: 'left', right: 'right' },
  ta: { left: 'இடது', right: 'வலது' },
};

export function getAttenderExerciseDescription(slug: string, lang: 'en' | 'ta'): string | null {
  const copy = COPY[slug.replace(/-(left|right)$/i, '')];
  if (!copy) return null;
  const words = SIDE_WORDS[lang];
  const right = /-right$/i.test(slug);
  return copy[lang]
    .replace(/\{side\}/g, right ? words.right : words.left)
    .replace(/\{other\}/g, right ? words.left : words.right);
}
