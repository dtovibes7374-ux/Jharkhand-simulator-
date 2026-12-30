export type StorySpeakerRole =
  | 'narrator'
  | 'arjun'
  | 'veer'
  | 'meera'
  | 'chotu'
  | 'announcer'
  | 'police_radio';

export interface StoryShot {
  id: string;
  durationSec: number;
  camFrom: [number, number, number];
  camTo: [number, number, number];
  lookAt: [number, number, number];
  fov?: number;
  shake?: number;
  slowMo?: number;
  speaker: string;
  role: StorySpeakerRole;
  hindi: string;
  english: string;
  sfx?: 'train_horn' | 'pa_chime' | 'radio_squelch' | 'bass_hit' | 'gun_distant';
  audioAssetKey?: string;
}

export interface StoryChoice {
  id: 'syndicate' | 'law';
  label: string;
  hindiLabel: string;
  consequence: string;
  moneyDelta: number;
  xpGain: number;
  wantedDelta?: number;
}

export interface StoryEpisode {
  id: string;
  number: number;
  title: string;
  hindiTitle: string;
  locationLabel: string;
  objectiveLabel: string;
  targetX: number;
  targetZ: number;
  targetRadius: number;
  requireVehicle?: boolean;
  triggerRace?: boolean;
  summary: string;
  hindiSummary: string;
  rewardMoney: number;
  rewardXp: number;
  shots: StoryShot[];
  endingChoicePrompt?: string;
  endingChoices?: StoryChoice[];
}

export const SPEAKER_VOICE_PROFILE: Record<StorySpeakerRole, { pitch: number; rate: number; badgeColor: string }> = {
  narrator: { pitch: 0.80, rate: 0.90, badgeColor: '#f59e0b' },
  arjun: { pitch: 0.95, rate: 0.96, badgeColor: '#38bdf8' },
  veer: { pitch: 0.72, rate: 0.88, badgeColor: '#ef4444' },
  meera: { pitch: 1.26, rate: 0.98, badgeColor: '#10b981' },
  chotu: { pitch: 1.12, rate: 1.05, badgeColor: '#a855f7' },
  announcer: { pitch: 1.18, rate: 0.86, badgeColor: '#eab308' },
  police_radio: { pitch: 1.04, rate: 1.08, badgeColor: '#60a5fa' },
};

/**
 * Complete original Hindi Crime Thriller Web Series Intro Cutscene
 * ("कोयला नगरी: राख और अंगारे" — 6 aerial & ground shots across Jharkhand)
 */
export const INTRO_CINEMATIC_SHOTS: StoryShot[] = [
  {
    id: 'intro_netarhat',
    durationSec: 5.5,
    camFrom: [130, 88, 490],
    camTo: [220, 46, 360],
    lookAt: [190, 8, 392],
    fov: 58,
    speaker: 'सूत्रधार (Narrator)',
    role: 'narrator',
    hindi: 'झारखंड... जहाँ लाल मिट्टी की खुशबू, घने जंगलों की खामोशी और कोयले की काली धुंध के बीच सत्ता की जंग चलती है।',
    english: 'Jharkhand — where red earth, silent forests, and dark coal mist hide a fierce battle for power.',
    sfx: 'bass_hit',
    audioAssetKey: 'intro/01_netarhat_narrator.mp3',
  },
  {
    id: 'intro_ranchi_city',
    durationSec: 5.5,
    camFrom: [1180, 92, 690],
    camTo: [1080, 38, 635],
    lookAt: [1110, 14, 578],
    fov: 54,
    speaker: 'सूत्रधार (Narrator)',
    role: 'narrator',
    hindi: 'रांची की चमचमाती सड़कों और न्यूक्लियस मॉल के पीछे, एक ऐसी कहानी शुरू होती है जो पूरे राज्य की तस्वीर बदल देगी।',
    english: 'Behind Ranchi’s glowing streets and Nucleus Mall begins a story that will reshape the entire state.',
    audioAssetKey: 'intro/02_ranchi_establishing.mp3',
  },
  {
    id: 'intro_ranchi_station',
    durationSec: 6.0,
    camFrom: [985, 18, 708],
    camTo: [1065, 14, 695],
    lookAt: [1030, 7, 662],
    fov: 48,
    speaker: 'रेलवे उद्घोषणा',
    role: 'announcer',
    hindi: 'यात्रीगण कृपया ध्यान दें... रांची–डाल्टनगंज एक्सप्रेस प्लेटफ़ॉर्म नंबर एक पर आ रही है।',
    english: 'Passengers please note: Ranchi–Daltonganj Express is arriving at Platform Number One.',
    sfx: 'pa_chime',
    audioAssetKey: 'railway/ranchi_arrival_pa.mp3',
  },
  {
    id: 'intro_daltonganj_night',
    durationSec: 5.5,
    camFrom: [-128, 12, -52],
    camTo: [-72, 16, -54],
    lookAt: [-96, 6, -74],
    fov: 50,
    sfx: 'train_horn',
    speaker: 'अर्जुन महतो',
    role: 'arjun',
    hindi: 'पाँच साल बाद डाल्टनगंज वापस आया हूँ... सोचा था शहर शांत होगा, लेकिन यहाँ हर मोड़ पर पुरानी रंजिश इंतज़ार कर रही है।',
    english: 'I returned to Daltonganj after five years. I thought the city was peaceful, but old grudges wait at every turn.',
    audioAssetKey: 'intro/04_arjun_return.mp3',
  },
  {
    id: 'intro_dhanbad_coal',
    durationSec: 5.5,
    camFrom: [1620, 62, -10],
    camTo: [1730, 28, -50],
    lookAt: [1680, 6, -80],
    fov: 56,
    sfx: 'bass_hit',
    speaker: 'वीर सिंह (भैया)',
    role: 'veer',
    hindi: 'इस धरती से जो काला सोना निकलता है, उस पर हुकूमत सिर्फ़ उसी की चलती है जिसका दिल लोहे का हो।',
    english: 'The black gold rising from this land obeys only the man whose heart is forged in iron.',
    audioAssetKey: 'intro/05_veer_coal.mp3',
  },
  {
    id: 'intro_meera_radio',
    durationSec: 5.0,
    camFrom: [26, 20, 48],
    camTo: [4, 7, 26],
    lookAt: [4, 2, 16],
    fov: 52,
    sfx: 'radio_squelch',
    speaker: 'इंस्पेक्टर मीरा टोप्पो',
    role: 'meera',
    hindi: 'कंट्रोल रूम! अर्जुन महतो शहर में लौट आया है। उसे आज रात स्टेशन से पहले रोकना ज़रूरी है।',
    english: 'Control room! Arjun Mahto is back in town. Intercept him before he reaches the station tonight.',
    audioAssetKey: 'intro/06_meera_radio.mp3',
  },
];

export const STORY_EPISODES: StoryEpisode[] = [
  {
    id: 'ep1_last_train',
    number: 1,
    title: 'The Last Train',
    hindiTitle: 'आखिरी ट्रेन',
    locationLabel: 'Daltonganj Railway Station',
    objectiveLabel: 'Meet Chotu Pandit at Daltonganj Railway Station',
    targetX: -96,
    targetZ: -74,
    targetRadius: 16,
    summary: 'Arjun returns home to Medininagar to uncover why his father’s railway contract vanished overnight.',
    hindiSummary: 'अर्जुन अपने पिता के गायब हुए रेलवे कॉन्ट्रैक्ट का सच जानने डाल्टनगंज स्टेशन लौटता है।',
    rewardMoney: 3500,
    rewardXp: 300,
    shots: [
      {
        id: 'ep1_s1',
        durationSec: 5.0,
        camFrom: [-130, 18, -50],
        camTo: [-104, 8, -62],
        lookAt: [-96, 3, -74],
        fov: 48,
        sfx: 'pa_chime',
        speaker: 'रेलवे उद्घोषणा',
        role: 'announcer',
        hindi: 'डाल्टनगंज रेलवे स्टेशन पर आपका स्वागत है। कृपया अपनी सुरक्षा का ध्यान रखें।',
        english: 'Welcome to Daltonganj Railway Station. Please stay alert for your safety.',
        audioAssetKey: 'ep1/01_daltonganj_pa.mp3',
      },
      {
        id: 'ep1_s2',
        durationSec: 5.5,
        camFrom: [-92, 3.2, -62],
        camTo: [-95, 2.8, -67],
        lookAt: [-96, 1.8, -74],
        fov: 44,
        speaker: 'छोटू पंडित',
        role: 'chotu',
        hindi: 'अर्जुन भैया! देर कर दी आपने... धनबाद से आई फाइल में वीर सिंह के आदमी नाम ढूँढ रहे हैं।',
        english: 'Arjun bhaiya, you’re late! Veer Singh’s men are hunting for the file that came from Dhanbad.',
        audioAssetKey: 'ep1/02_chotu_warn.mp3',
      },
    ],
  },
  {
    id: 'ep2_basti_deal',
    number: 2,
    title: 'The Basti Deal',
    hindiTitle: 'बस्ती का सौदा',
    locationLabel: 'Dhanbad Coal Mine',
    objectiveLabel: 'Drive to Dhanbad Coal Mine & make your allegiance choice',
    targetX: 1680,
    targetZ: -80,
    targetRadius: 28,
    requireVehicle: true,
    summary: 'Deep inside the coal belt of Dhanbad, Veer Bhaiya makes you an offer that will split the story in two.',
    hindiSummary: 'धनबाद की कोयला खदानों के बीच वीर भैया तुम्हें एक ऐसा प्रस्ताव देता है जो पूरी कहानी बदल देगा।',
    rewardMoney: 5000,
    rewardXp: 450,
    shots: [
      {
        id: 'ep2_s1',
        durationSec: 5.5,
        camFrom: [1630, 32, -30],
        camTo: [1666, 12, -58],
        lookAt: [1680, 4, -80],
        fov: 52,
        sfx: 'bass_hit',
        speaker: 'वीर सिंह (भैया)',
        role: 'veer',
        hindi: 'रास्ता दो हैं अर्जुन... या तो इस कोयला ट्रेन के हिस्सेदार बनो, या फिर इसके नीचे दब जाओ।',
        english: 'Two paths, Arjun — share the coal line with us, or get buried beneath it.',
        audioAssetKey: 'ep2/01_veer_offer.mp3',
      },
      {
        id: 'ep2_s2',
        durationSec: 4.5,
        camFrom: [1670, 5.5, -62],
        camTo: [1676, 3.8, -68],
        lookAt: [1680, 2.2, -80],
        fov: 44,
        sfx: 'radio_squelch',
        speaker: 'इंस्पेक्टर मीरा टोप्पो',
        role: 'meera',
        hindi: 'अर्जुन, मेरी बात सुनो! वीर की सप्लाई रुकवाने के लिए मुझे तुम्हारी गवाही चाहिए।',
        english: 'Arjun, listen to me! I need your statement to shut down Veer’s smuggling line.',
        audioAssetKey: 'ep2/02_meera_call.mp3',
      },
    ],
    endingChoicePrompt: 'Choose your allegiance (shapes Episode 6 ending & bonus):',
    endingChoices: [
      {
        id: 'syndicate',
        label: 'Take Veer’s Envelope',
        hindiLabel: 'वीर का लिफ़ाफ़ा लो',
        consequence: '+₹8,000 cash · +1 Wanted · Syndicate path',
        moneyDelta: 8000,
        xpGain: 300,
        wantedDelta: 1,
      },
      {
        id: 'law',
        label: 'Tip Off Inspector Toppo',
        hindiLabel: 'इंस्पेक्टर मीरा को सूचना दो',
        consequence: '+₹5,000 reward · +500 XP · Law & STF Ally',
        moneyDelta: 5000,
        xpGain: 500,
        wantedDelta: 0,
      },
    ],
  },
  {
    id: 'ep3_barkakana_ambush',
    number: 3,
    title: 'Ambush at Barkakana',
    hindiTitle: 'बरकाकाना जंक्शन पर घात',
    locationLabel: 'Barkakana Junction (Ramgarh)',
    objectiveLabel: 'Intercept the ledger wagon at Barkakana Junction',
    targetX: 940,
    targetZ: 260,
    targetRadius: 28,
    requireVehicle: true,
    summary: 'As the night local pulls into Barkakana Junction, rival gangsters try to erase the freight manifest.',
    hindiSummary: 'रात की लोकल ट्रेन बरकाकाना जंक्शन पहुँचते ही विरोधी गुट मालगाड़ी का सबूत मिटाने की कोशिश करता है।',
    rewardMoney: 6500,
    rewardXp: 550,
    shots: [
      {
        id: 'ep3_s1',
        durationSec: 5.5,
        camFrom: [890, 22, 310],
        camTo: [935, 10, 276],
        lookAt: [940, 3, 250],
        fov: 50,
        sfx: 'train_horn',
        speaker: 'रेलवे उद्घोषणा',
        role: 'announcer',
        hindi: 'बरकाकाना जंक्शन पर धनबाद पैसेंजर ट्रेन पहुँच रही है। यात्री कृपया लाइन से दूर रहें।',
        english: 'Dhanbad Passenger is arriving at Barkakana Junction. Stay clear of the tracks.',
        audioAssetKey: 'ep3/01_barkakana_pa.mp3',
      },
      {
        id: 'ep3_s2',
        durationSec: 4.5,
        camFrom: [960, 7, 278],
        camTo: [948, 5, 268],
        lookAt: [940, 2, 260],
        fov: 46,
        shake: 0.35,
        slowMo: 0.55,
        sfx: 'bass_hit',
        speaker: 'अर्जुन महतो',
        role: 'arjun',
        hindi: 'गाड़ी तेज़ रखो! वो दस्तावेज़ ट्रेन से बाहर निकलने से पहले हमारे हाथ में होने चाहिए।',
        english: 'Keep the engine roaring! We need those ledgers before they leave the platform.',
        audioAssetKey: 'ep3/02_arjun_chase.mp3',
      },
    ],
  },
  {
    id: 'ep4_speedway_debt',
    number: 4,
    title: 'Debt at Ranchi Speedway',
    hindiTitle: 'रांची रेसवे का कर्ज',
    locationLabel: 'Ranchi Speedway Stadium',
    objectiveLabel: 'Compete in the 3-lap Ranchi Speedway Race',
    targetX: 1360,
    targetZ: 552,
    targetRadius: 34,
    triggerRace: true,
    summary: 'To unlock the encrypted vault key, win a high-stakes 3-lap street race against Veer’s top drivers.',
    hindiSummary: 'एन्क्रिप्टेड चाबी जीतने के लिए रांची स्पीडवे में वीर के तीन तेज़ ड्राइवरों को हराओ।',
    rewardMoney: 9000,
    rewardXp: 700,
    shots: [
      {
        id: 'ep4_s1',
        durationSec: 5.0,
        camFrom: [1290, 44, 620],
        camTo: [1370, 18, 580],
        lookAt: [1360, 3, 552],
        fov: 54,
        sfx: 'bass_hit',
        speaker: 'वीर सिंह (भैया)',
        role: 'veer',
        hindi: 'दम है तो ट्रैक पर साबित करो अर्जुन... तीन लैप, तीन ड्राइवर, और इनाम पूरा झारखंड।',
        english: 'Prove it on the asphalt, Arjun — three laps, three rivals, and control of the corridor.',
        audioAssetKey: 'ep4/01_race_intro.mp3',
      },
    ],
  },
  {
    id: 'ep5_dalma_witness',
    number: 5,
    title: 'Witness in Dalma Hills',
    hindiTitle: 'दलमा की पहाड़ियों में गवाह',
    locationLabel: 'Dalma Wildlife Sanctuary Gate',
    objectiveLabel: 'Drive to Dalma Wildlife Sanctuary Gate before dawn',
    targetX: 1820,
    targetZ: 1082,
    targetRadius: 28,
    requireVehicle: true,
    summary: 'Escort the surviving railway clerk across winding forest ghats to Dalma Sanctuary Gate.',
    hindiSummary: 'ज़िंदा बचे रेलवे क्लर्क को घने जंगलों से निकालकर दलमा अभ्यारण्य गेट तक सुरक्षित पहुँचाओ।',
    rewardMoney: 10500,
    rewardXp: 800,
    shots: [
      {
        id: 'ep5_s1',
        durationSec: 5.0,
        camFrom: [1790, 26, 1118],
        camTo: [1814, 12, 1098],
        lookAt: [1820, 6, 1082],
        fov: 50,
        speaker: 'इंस्पेक्टर मीरा टोप्पो',
        role: 'meera',
        hindi: 'दलमा का जंगल अब हमारा आखिरी कवर है। सुबह होते ही हम रांची स्टेशन पर सच सामने लाएँगे।',
        english: 'Dalma forest is our final cover. At daybreak we bring the truth to Ranchi Station.',
        audioAssetKey: 'ep5/01_dalma_cover.mp3',
      },
    ],
  },
  {
    id: 'ep6_ranchi_reckoning',
    number: 6,
    title: 'Reckoning in Ranchi',
    hindiTitle: 'कोयला नगरी का फैसला',
    locationLabel: 'Ranchi Railway Station',
    objectiveLabel: 'Arrive at Ranchi Railway Station for the Season Finale',
    targetX: 1030,
    targetZ: 668,
    targetRadius: 26,
    summary: 'The final confrontation unfolds beneath the glowing sign of Ranchi Junction.',
    hindiSummary: 'रांची जंक्शन के चमकते बोर्ड के नीचे कोयला नगरी की आखिरी जंग का फैसला होता है।',
    rewardMoney: 20000,
    rewardXp: 1500,
    shots: [
      {
        id: 'ep6_s1',
        durationSec: 6.0,
        camFrom: [975, 22, 718],
        camTo: [1045, 9, 690],
        lookAt: [1030, 5, 668],
        fov: 48,
        sfx: 'train_horn',
        slowMo: 0.65,
        speaker: 'सूत्रधार (Narrator)',
        role: 'narrator',
        hindi: 'जब कोयला नगरी की आखिरी ट्रेन छूटी, तब हर फैसले की कीमत चुकाने का वक़्त आ गया था।',
        english: 'When the final train of Koyla Nagari departed, it was time to pay the price for every choice.',
        audioAssetKey: 'ep6/01_finale_narrator.mp3',
      },
      {
        id: 'ep6_s2',
        durationSec: 5.5,
        camFrom: [1018, 5, 682],
        camTo: [1032, 3.8, 676],
        lookAt: [1030, 2.2, 664],
        fov: 44,
        sfx: 'bass_hit',
        speaker: 'अर्जुन महतो',
        role: 'arjun',
        hindi: 'यह कहानी किसी एक गैंग की नहीं... यह मेरे झारखंड की मिट्टी और उसके भविष्य की कहानी थी।',
        english: 'This was never just a gang war — it was about the soil of Jharkhand and its future.',
        audioAssetKey: 'ep6/02_finale_arjun.mp3',
      },
    ],
  },
];

/**
 * Asset Manifest for external professional Hindi voiceovers & cinematic videos.
 * When real MP3 files are added under public/audio/story/<key>, StoryAudioPlayer
 * loads them automatically; otherwise it synthesizes Hindi dialogue via Web Speech API
 * + procedural Web Audio SFX (train horn, PA chime, radio squelch, bass hit).
 */
export const STORY_AUDIO_ASSET_MANIFEST = {
  basePath: './audio/story/',
  requiredAssets: [
    ...INTRO_CINEMATIC_SHOTS.map((s) => ({ key: s.audioAssetKey || `${s.id}.mp3`, role: s.role, hindi: s.hindi })),
    ...STORY_EPISODES.flatMap((ep) =>
      ep.shots.map((s) => ({ key: s.audioAssetKey || `${s.id}.mp3`, role: s.role, hindi: s.hindi }))
    ),
  ],
};

export function getEpisodeById(id: string | null): StoryEpisode | undefined {
  if (!id) return undefined;
  return STORY_EPISODES.find((ep) => ep.id === id);
}
