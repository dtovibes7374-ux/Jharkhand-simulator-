import type { TurnInstruction } from '../GameState';

export interface RoadNode {
  id: string;
  x: number;
  z: number;
  neighbors: string[];
}

export interface ComputedRoute {
  waypoints: { x: number; z: number }[];
  totalDist: number;
  nextTurn: TurnInstruction;
  nextTurnDist: number;
}

// Build connected road-node graph matching NS_ROADS/EW_ROADS + outer DTO Vibes plot avenues
const BASE_COORDS = [-120, -70, 0, 70, 120];
const NODES: Record<string, RoadNode> = {};

function addNode(id: string, x: number, z: number) {
  NODES[id] = { id, x, z, neighbors: [] };
}

function connect(a: string, b: string) {
  if (!NODES[a] || !NODES[b]) return;
  if (!NODES[a].neighbors.includes(b)) NODES[a].neighbors.push(b);
  if (!NODES[b].neighbors.includes(a)) NODES[b].neighbors.push(a);
}

// Grid intersections
for (const x of BASE_COORDS) {
  for (const z of BASE_COORDS) {
    addNode(`g_${x}_${z}`, x, z);
  }
}
for (let i = 0; i < BASE_COORDS.length; i++) {
  for (let j = 0; j < BASE_COORDS.length; j++) {
    const x = BASE_COORDS[i];
    const z = BASE_COORDS[j];
    if (i + 1 < BASE_COORDS.length) connect(`g_${x}_${z}`, `g_${BASE_COORDS[i + 1]}_${z}`);
    if (j + 1 < BASE_COORDS.length) connect(`g_${x}_${z}`, `g_${x}_${BASE_COORDS[j + 1]}`);
  }
}

// Outer avenues & DTO Vibes plots
// Koel bridge west
addNode('bridge_west', -156, 0);
connect('g_-120_0', 'bridge_west');

// Personal House avenue (south-west extension at x=-70..0, z=162)
addNode('house_turn', -70, 162);
addNode('house_gate', -102, 162);
addNode('south_mid', 0, 162);
addNode('south_east_turn', 120, 162);
connect('g_-70_120', 'house_turn');
connect('house_turn', 'house_gate');
connect('house_turn', 'south_mid');
connect('g_0_120', 'south_mid');
connect('south_mid', 'south_east_turn');
connect('g_120_120', 'south_east_turn');

// East Avenue (DTO Vibes Motors showroom, Car Wash, Auto Service at x=166)
addNode('east_n120', 166, -120);
addNode('east_service', 166, -124);
addNode('east_n70', 166, -70);
addNode('east_carwash', 166, -42);
addNode('east_0', 166, 0);
addNode('east_70', 166, 70);
addNode('east_showroom', 166, 108);
addNode('east_120', 166, 120);

connect('g_120_-120', 'east_n120');
connect('east_n120', 'east_service');
connect('east_n120', 'east_n70');
connect('g_120_-70', 'east_n70');
connect('east_n70', 'east_carwash');
connect('east_carwash', 'east_0');
connect('g_120_0', 'east_0');
connect('east_0', 'east_70');
connect('g_120_70', 'east_70');
connect('east_70', 'east_showroom');
connect('east_showroom', 'east_120');
connect('g_120_120', 'east_120');
connect('east_120', 'south_east_turn');

// Connected Palamu ↔ Chatra NH Highway corridor
addNode('hw_palamu_exit', 235, 0);
addNode('hw_forest_mid', 325, 0);
addNode('hw_chatra_entry', 415, 0);
connect('east_0', 'hw_palamu_exit');
connect('hw_palamu_exit', 'hw_forest_mid');
connect('hw_forest_mid', 'hw_chatra_entry');

// Chatra Town Grid
addNode('ch_w_n', 440, -65);
addNode('ch_w_0', 440, 0);
addNode('ch_w_s', 440, 65);
addNode('ch_c_n', 500, -65);
addNode('ch_c_0', 500, 0);
addNode('ch_c_s', 500, 65);
addNode('ch_e_n', 560, -65);
addNode('ch_e_0', 560, 0);
addNode('ch_e_s', 560, 65);

connect('hw_chatra_entry', 'ch_w_0');
connect('ch_w_n', 'ch_w_0');
connect('ch_w_0', 'ch_w_s');
connect('ch_c_n', 'ch_c_0');
connect('ch_c_0', 'ch_c_s');
connect('ch_e_n', 'ch_e_0');
connect('ch_e_0', 'ch_e_s');
connect('ch_w_n', 'ch_c_n');
connect('ch_c_n', 'ch_e_n');
connect('ch_w_0', 'ch_c_0');
connect('ch_c_0', 'ch_e_0');
connect('ch_w_s', 'ch_c_s');
connect('ch_c_s', 'ch_e_s');

// A. Maa Bhadrakali Temple, Itkhori road
addNode('itkhori_road', 560, -120);
addNode('itkhori_gate', 560, -165);
connect('ch_e_n', 'itkhori_road');
connect('itkhori_road', 'itkhori_gate');

// B. Maa Kauleshwari Temple, Kolhua Hill mountain road
addNode('kolhua_base', 390, -82);
addNode('kolhua_mid', 390, -125);
addNode('kolhua_top', 390, -175);
connect('ch_w_n', 'kolhua_base');
connect('hw_chatra_entry', 'kolhua_base');
connect('kolhua_base', 'kolhua_mid');
connect('kolhua_mid', 'kolhua_top');

// C. Tamasin Waterfall forest road
addNode('tamasin_turn', 605, -60);
addNode('tamasin_view', 640, -60);
connect('ch_e_n', 'tamasin_turn');
connect('ch_e_0', 'tamasin_turn');
connect('tamasin_turn', 'tamasin_view');

// D. Maludah Waterfall road + trail
addNode('maludah_turn', 595, 92);
addNode('maludah_view', 630, 120);
connect('ch_e_s', 'maludah_turn');
connect('maludah_turn', 'maludah_view');

// Kunda Palace future expansion approach
addNode('kunda_turn', 340, 82);
addNode('kunda_pin', 340, 165);
connect('hw_forest_mid', 'kunda_turn');
connect('kunda_turn', 'kunda_pin');

// Garhwa District (west across North Koel River bridge)
addNode('garhwa_bridge', -222, 0);
addNode('garhwa_center', -295, 0);
addNode('garhwa_n', -295, -45);
addNode('garhwa_s', -295, 45);
connect('bridge_west', 'garhwa_bridge');
connect('garhwa_bridge', 'garhwa_center');
connect('garhwa_center', 'garhwa_n');
connect('garhwa_center', 'garhwa_s');

// Betla National Park, Palamu Fort, Latehar & Ranchi expansion
addNode('betla_gate', 0, 232);
addNode('betla_center', 0, 300);
addNode('betla_east', 65, 310);
addNode('fort_gate', 118, 310);
addNode('fort_courtyard', 150, 310);
addNode('latehar_hw', 295, 0);
addNode('latehar_center', 295, 195);
addNode('ranchi_pin', 445, 215);

connect('south_mid', 'betla_gate');
connect('betla_gate', 'betla_center');
connect('betla_center', 'betla_east');
connect('betla_east', 'fort_gate');
connect('fort_gate', 'fort_courtyard');
connect('hw_palamu_exit', 'latehar_hw');
connect('latehar_hw', 'hw_forest_mid');
connect('latehar_hw', 'latehar_center');
connect('latehar_center', 'fort_courtyard');
connect('latehar_center', 'ranchi_pin');

// Netarhat Ghat Hill Road, Forest Gateway, Waterfall, Viewpoint & Hilltop Temple
addNode('netarhat_approach', 150, 365);
addNode('netarhat_gate', 190, 412);
addNode('netarhat_center', 190, 470);
addNode('netarhat_wf', 132, 488);
addNode('netarhat_view', 232, 492);
addNode('netarhat_temple', 262, 442);

connect('fort_courtyard', 'netarhat_approach');
connect('netarhat_approach', 'netarhat_gate');
connect('netarhat_gate', 'netarhat_center');
connect('netarhat_center', 'netarhat_wf');
connect('netarhat_center', 'netarhat_view');
connect('netarhat_center', 'netarhat_temple');
connect('netarhat_view', 'netarhat_temple');

// ==================== ALL-JHARKHAND HIGHWAY & TOURISM ROAD NETWORK ====================
// Latehar -> Lodh Falls scenic forest road
addNode('lodh_turn', -12, 560);
addNode('lodh_mid', -86, 650);
addNode('lodh_view', -140, 740);
connect('netarhat_center', 'lodh_turn');
connect('betla_center', 'lodh_turn');
connect('lodh_turn', 'lodh_mid');
connect('lodh_mid', 'lodh_view');

// Chatra / NH-39 -> Ramgarh (Patratu Dam & Patratu Valley Hairpin Ghat)
addNode('nh_ramgarh_jct', 740, 0);
addNode('patratu_dam_n', 920, 122);
addNode('patratu_west_shore', 975, 42);
addNode('patratu_dam_node', 1060, 120);
// Patratu Valley winding S-curve hairpin nodes!
addNode('patratu_hp1', 840, 150);
addNode('patratu_hp2', 915, 205);
addNode('patratu_hp3', 870, 260);
addNode('patratu_hp4', 940, 260);
addNode('patratu_hp5', 990, 325);
addNode('patratu_exit', 950, 405);

connect('ch_e_0', 'nh_ramgarh_jct');
connect('ranchi_pin', 'nh_ramgarh_jct');
connect('nh_ramgarh_jct', 'patratu_dam_n');
connect('patratu_dam_n', 'patratu_dam_node');
connect('patratu_dam_n', 'patratu_west_shore');
connect('patratu_west_shore', 'patratu_dam_node');
connect('nh_ramgarh_jct', 'patratu_hp1');
connect('patratu_hp1', 'patratu_hp2');
connect('patratu_hp2', 'patratu_hp3');
connect('patratu_hp3', 'patratu_hp4');
connect('patratu_hp4', 'patratu_hp5');
connect('patratu_hp5', 'patratu_exit');
connect('patratu_dam_node', 'patratu_hp4');

// Ranchi Ring & Tourism Destinations
addNode('ranchi_rock', 1060, 520);
addNode('ranchi_hub', 1060, 620);
addNode('ranchi_jagannath', 940, 668);
addNode('jagannath_west_bypass', 892, 620);
addNode('ranchi_nakshatra', 1140, 620);
addNode('ranchi_east', 1280, 620);
addNode('hundru_jct', 1350, 480);
addNode('hundru_view', 1460, 480);
addNode('jonha_view', 1420, 680);
addNode('dassam_jct', 1280, 780);
addNode('dassam_view', 1280, 920);
addNode('deori_jct', 1410, 960);
addNode('deori_view', 1480, 980);

connect('patratu_exit', 'ranchi_rock');
connect('patratu_exit', 'jagannath_west_bypass');
connect('jagannath_west_bypass', 'ranchi_jagannath');
connect('ranchi_rock', 'ranchi_hub');
connect('ranchi_jagannath', 'ranchi_hub');
connect('ranchi_hub', 'ranchi_nakshatra');
connect('ranchi_nakshatra', 'ranchi_east');
connect('ranchi_east', 'hundru_jct');
connect('hundru_jct', 'hundru_view');
connect('ranchi_east', 'jonha_view');
connect('ranchi_east', 'dassam_jct');
connect('dassam_jct', 'dassam_view');
connect('dassam_view', 'deori_jct');
connect('deori_jct', 'deori_view');

// NH-33 North: Ramgarh -> Hazaribagh Lake & Forest Hills
addNode('hz_jct', 880, -240);
addNode('hz_lake', 920, -480);
addNode('hz_hill', 1080, -560);
connect('nh_ramgarh_jct', 'hz_jct');
connect('patratu_west_shore', 'hz_jct');
connect('itkhori_gate', 'hz_lake');
connect('hz_jct', 'hz_lake');
connect('hz_lake', 'hz_hill');

// Hazaribagh -> Giridih (Parasnath Hill / Shikharji)
addNode('parasnath_base', 1420, -480);
addNode('parasnath_top', 1580, -480);
connect('hz_hill', 'parasnath_base');
connect('parasnath_base', 'parasnath_top');

// Giridih -> Deoghar (Baba Baidyanath Dham) via dry south Baba Dham Chowk
addNode('deoghar_hw', 1840, -640);
addNode('baidyanath_dham', 2080, -698);
addNode('deoghar_east_bypass', 2152, -735);
connect('parasnath_base', 'deoghar_hw');
connect('deoghar_hw', 'baidyanath_dham');
connect('baidyanath_dham', 'deoghar_east_bypass');

// Deoghar -> Dumka (Massanjore Dam) via dry west & south shore nodes
addNode('dumka_jct', 2260, -520);
addNode('massanjore_west_shore', 2330, -340);
addNode('massanjore_east_shore', 2515, -420);
addNode('massanjore_dam', 2430, -252);
connect('deoghar_east_bypass', 'dumka_jct');
connect('dumka_jct', 'massanjore_west_shore');
connect('massanjore_west_shore', 'massanjore_dam');
connect('massanjore_dam', 'massanjore_east_shore');

// Ranchi (Deori Mandir / NH-33) -> Jamshedpur (Jubilee Park, Tata Zoo, Dimna Lake south shore)
addNode('jsr_hw_mid', 1640, 1080);
addNode('jsr_jubilee', 1740, 1180);
addNode('jsr_zoo', 1840, 1160);
addNode('jsr_dimna', 1880, 1106);
connect('deori_view', 'jsr_hw_mid');
connect('jsr_hw_mid', 'jsr_jubilee');
connect('jsr_jubilee', 'jsr_zoo');
connect('jsr_zoo', 'jsr_dimna');
connect('jsr_hw_mid', 'jsr_dimna');

// ==================== COMPLETE 24-DISTRICT HIGHWAY INTERCONNECT ====================
// Koderma (North)
addNode('koderma_hub', 1180, -860);
connect('hz_hill', 'koderma_hub');
connect('parasnath_base', 'koderma_hub');

// Bokaro & Dhanbad (Coal & Steel belt)
addNode('bokaro_hub', 1390, 100);
addNode('dhanbad_hub', 1680, -80);
connect('patratu_dam_node', 'bokaro_hub');
connect('ranchi_east', 'bokaro_hub');
connect('bokaro_hub', 'dhanbad_hub');
connect('parasnath_base', 'dhanbad_hub');

// Jamtara, Godda, Pakur & Sahibganj (Santhal Pargana loop)
addNode('jamtara_hub', 2140, -240);
addNode('godda_hub', 2360, -860);
addNode('pakur_hub', 2660, -620);
addNode('sahibganj_hub', 2640, -940);
connect('dhanbad_hub', 'jamtara_hub');
connect('jamtara_hub', 'dumka_jct');
connect('jamtara_hub', 'massanjore_dam');
connect('deoghar_east_bypass', 'godda_hub');
connect('godda_hub', 'sahibganj_hub');
connect('godda_hub', 'pakur_hub');
connect('sahibganj_hub', 'pakur_hub');
connect('dumka_jct', 'pakur_hub');
connect('massanjore_east_shore', 'pakur_hub');

// Lohardaga, Gumla, Simdega & Khunti (South Chotanagpur)
addNode('lohardaga_hub', 560, 490);
addNode('gumla_hub', 420, 820);
addNode('simdega_hub', 480, 1180);
addNode('khunti_hub', 920, 960);
connect('netarhat_center', 'lohardaga_hub');
connect('ranchi_pin', 'lohardaga_hub');
connect('lohardaga_hub', 'jagannath_west_bypass');
connect('lohardaga_hub', 'gumla_hub');
connect('lodh_view', 'gumla_hub');
connect('gumla_hub', 'simdega_hub');
connect('gumla_hub', 'khunti_hub');
connect('ranchi_jagannath', 'khunti_hub');
connect('dassam_view', 'khunti_hub');

// Seraikela-Kharsawan & West Singhbhum / Chaibasa (Kolhan)
addNode('seraikela_hub', 1380, 1200);
addNode('west_singhbhum_hub', 920, 1340);
connect('khunti_hub', 'seraikela_hub');
connect('dassam_view', 'seraikela_hub');
connect('seraikela_hub', 'jsr_jubilee');
connect('seraikela_hub', 'west_singhbhum_hub');
connect('khunti_hub', 'west_singhbhum_hub');
connect('simdega_hub', 'west_singhbhum_hub');

// ==================== PALAMU DISTRICT EXPANSION: COLONY + MARKET + 42-HOUSE VILLAGE ====================
// Shanti Vihar Residential Colony (x: -102..-18, z: -245..-162)
addNode('plm_col_entry', -60, -168);
addNode('plm_col_w', -96, -206);
addNode('plm_col_c', -60, -206);
addNode('plm_col_e', -24, -206);
addNode('plm_col_n', -60, -242);
connect('g_-70_-120', 'plm_col_entry');
connect('g_-120_-120', 'plm_col_entry');
connect('plm_col_entry', 'plm_col_c');
connect('plm_col_w', 'plm_col_c');
connect('plm_col_c', 'plm_col_e');
connect('plm_col_w', 'plm_col_n');
connect('plm_col_c', 'plm_col_n');
connect('plm_col_e', 'plm_col_n');

// Redma–Koyelpur Bazaar Town Market Strip (x: 0..166, z: -168) + NH Connector
addNode('plm_mkt_w', 0, -168);
addNode('plm_mkt_c', 70, -168);
addNode('plm_mkt_e', 120, -168);
addNode('plm_mkt_hw', 166, -168);
addNode('plm_hw_conn', 208, -88);
connect('plm_col_entry', 'plm_mkt_w');
connect('g_0_-120', 'plm_mkt_w');
connect('plm_mkt_w', 'plm_mkt_c');
connect('g_70_-120', 'plm_mkt_c');
connect('plm_mkt_c', 'plm_mkt_e');
connect('g_120_-120', 'plm_mkt_e');
connect('plm_mkt_e', 'plm_mkt_hw');
connect('east_n120', 'plm_mkt_hw');
connect('plm_mkt_hw', 'plm_hw_conn');
connect('plm_hw_conn', 'hw_palamu_exit');

// Koyelpur Gram — 42-House Playable Rural Village (x: -44..172, z: -368..-218)
addNode('plm_vlg_gate', 70, -218);
addNode('plm_vlg_sq', 70, -264);
addNode('plm_vlg_w1', 22, -264);
addNode('plm_vlg_w2', -22, -264);
addNode('plm_vlg_e1', 118, -264);
addNode('plm_vlg_e2', 160, -264);
addNode('plm_vlg_nw2', -22, -314);
addNode('plm_vlg_nw1', 22, -314);
addNode('plm_vlg_n1', 70, -314);
addNode('plm_vlg_ne1', 118, -314);
addNode('plm_vlg_ne2', 160, -314);
addNode('plm_vlg_nw3', -22, -358);
addNode('plm_vlg_n2', 70, -358);
addNode('plm_vlg_ne3', 118, -358);

connect('plm_mkt_c', 'plm_vlg_gate');
connect('plm_vlg_gate', 'plm_vlg_sq');
connect('plm_col_n', 'plm_vlg_w2');
connect('plm_vlg_w2', 'plm_vlg_w1');
connect('plm_vlg_w1', 'plm_vlg_sq');
connect('plm_vlg_sq', 'plm_vlg_e1');
connect('plm_vlg_e1', 'plm_vlg_e2');
connect('plm_vlg_e2', 'plm_mkt_hw');
connect('plm_vlg_w2', 'plm_vlg_nw2');
connect('plm_vlg_w1', 'plm_vlg_nw1');
connect('plm_vlg_sq', 'plm_vlg_n1');
connect('plm_vlg_e1', 'plm_vlg_ne1');
connect('plm_vlg_e2', 'plm_vlg_ne2');
connect('plm_vlg_nw2', 'plm_vlg_nw1');
connect('plm_vlg_nw1', 'plm_vlg_n1');
connect('plm_vlg_n1', 'plm_vlg_ne1');
connect('plm_vlg_ne1', 'plm_vlg_ne2');
connect('plm_vlg_nw2', 'plm_vlg_nw3');
connect('plm_vlg_n1', 'plm_vlg_n2');
connect('plm_vlg_ne1', 'plm_vlg_ne3');
connect('plm_vlg_nw3', 'plm_vlg_n2');
connect('plm_vlg_n2', 'plm_vlg_ne3');

// ==================== RANCHI DISTRICT EXPANSION: CITY, COLONY, AIRPORT & 42-HOUSE VILLAGE ====================
// Main Road / Albert Ekka -> Firayalal -> Sujata -> Lalpur -> Kokar (east-west elevated flyover spine at z=718)
addNode('rnc_albert_ekka', 1020, 718);
addNode('rnc_firayalal', 1060, 718);
addNode('rnc_sujata', 1120, 718);
addNode('rnc_lalpur', 1180, 718);
addNode('rnc_kokar', 1230, 718);
addNode('rnc_bariatu', 1220, 620);

connect('ranchi_hub', 'rnc_firayalal');
connect('ranchi_jagannath', 'rnc_albert_ekka');
connect('rnc_albert_ekka', 'rnc_firayalal');
connect('rnc_firayalal', 'rnc_sujata');
connect('rnc_sujata', 'rnc_lalpur');
connect('rnc_lalpur', 'rnc_kokar');
connect('rnc_kokar', 'rnc_bariatu');
connect('rnc_bariatu', 'ranchi_east');
connect('ranchi_nakshatra', 'rnc_sujata');

// Doranda / Hinoo / Birsa Chowk / Birsa Munda Airport Corridor (south central)
addNode('rnc_birsa_chowk', 1020, 768);
addNode('rnc_doranda', 1060, 768);
addNode('rnc_hinoo', 1120, 768);
addNode('rnc_lalpur_s', 1180, 768);
addNode('rnc_airport_gate', 1060, 822);
addNode('rnc_hatia', 1000, 822);

connect('rnc_albert_ekka', 'rnc_birsa_chowk');
connect('rnc_firayalal', 'rnc_doranda');
connect('rnc_sujata', 'rnc_hinoo');
connect('rnc_lalpur', 'rnc_lalpur_s');
connect('rnc_birsa_chowk', 'rnc_doranda');
connect('rnc_doranda', 'rnc_hinoo');
connect('rnc_hinoo', 'rnc_lalpur_s');
connect('rnc_doranda', 'rnc_airport_gate');
connect('rnc_birsa_chowk', 'rnc_hatia');
connect('rnc_hatia', 'rnc_airport_gate');
connect('rnc_lalpur_s', 'dassam_jct');

// Harmu Housing Colony, Morabadi Ground, Ratu Chowk & Kutchery (west Ranchi x: 752..892, z: 530..668)
addNode('rnc_ratu_chowk', 892, 560);
addNode('rnc_harmu_entry', 852, 620);
addNode('rnc_harmu_w', 782, 620);
addNode('rnc_harmu_n', 822, 560);
addNode('rnc_harmu_s', 822, 668);
addNode('rnc_morabadi', 960, 495);

connect('jagannath_west_bypass', 'rnc_ratu_chowk');
connect('rnc_ratu_chowk', 'rnc_morabadi');
connect('rnc_morabadi', 'ranchi_rock');
connect('rnc_ratu_chowk', 'rnc_harmu_n');
connect('jagannath_west_bypass', 'rnc_harmu_entry');
connect('rnc_harmu_entry', 'rnc_harmu_w');
connect('rnc_harmu_n', 'rnc_harmu_w');
connect('rnc_harmu_n', 'rnc_harmu_entry');
connect('rnc_harmu_w', 'rnc_harmu_s');
connect('rnc_harmu_entry', 'rnc_harmu_s');
connect('rnc_harmu_s', 'ranchi_jagannath');

// Rampur Gram (Ormanjhi-inspired 42-House Playable Ranchi Village, x: 736..946, z: 718..902)
addNode('rnc_vlg_gate', 822, 718);
addNode('rnc_vlg_sq', 822, 768);
addNode('rnc_vlg_w1', 776, 768);
addNode('rnc_vlg_e1', 870, 768);
addNode('rnc_vlg_e2', 914, 768);
addNode('rnc_vlg_sw1', 776, 818);
addNode('rnc_vlg_s1', 822, 818);
addNode('rnc_vlg_se1', 870, 818);
addNode('rnc_vlg_se2', 914, 818);
addNode('rnc_vlg_sw2', 776, 864);
addNode('rnc_vlg_s2', 822, 864);
addNode('rnc_vlg_se3', 870, 864);

connect('rnc_harmu_s', 'rnc_vlg_gate');
connect('rnc_vlg_gate', 'rnc_vlg_sq');
connect('rnc_vlg_w1', 'rnc_vlg_sq');
connect('rnc_vlg_sq', 'rnc_vlg_e1');
connect('rnc_vlg_e1', 'rnc_vlg_e2');
connect('rnc_vlg_e2', 'rnc_birsa_chowk');
connect('rnc_vlg_w1', 'rnc_vlg_sw1');
connect('rnc_vlg_sq', 'rnc_vlg_s1');
connect('rnc_vlg_e1', 'rnc_vlg_se1');
connect('rnc_vlg_e2', 'rnc_vlg_se2');
connect('rnc_vlg_sw1', 'rnc_vlg_s1');
connect('rnc_vlg_s1', 'rnc_vlg_se1');
connect('rnc_vlg_se1', 'rnc_vlg_se2');
connect('rnc_vlg_se2', 'rnc_hatia');
connect('rnc_vlg_sw1', 'rnc_vlg_sw2');
connect('rnc_vlg_s1', 'rnc_vlg_s2');
connect('rnc_vlg_se1', 'rnc_vlg_se3');
connect('rnc_vlg_sw2', 'rnc_vlg_s2');
connect('rnc_vlg_s2', 'rnc_vlg_se3');
connect('rnc_vlg_s2', 'khunti_hub');

// ==================== GARHWA DISTRICT EXPANSION: CITY, COLONY, BAZAAR & 42-HOUSE VILLAGE ====================
// Main Road / NH-39 Spine (z=0): Ranka/Bridge -> Ghanta Ghar -> Sahijana More -> Ambedkar Chowk -> Nahar Chowk
addNode('grh_ghanta', -355, 0);
addNode('grh_sahijana', -415, 0);
addNode('grh_ambedkar', -475, 0);
addNode('grh_nahar', -535, 0);
connect('garhwa_center', 'grh_ghanta');
connect('grh_ghanta', 'grh_sahijana');
connect('grh_sahijana', 'grh_ambedkar');
connect('grh_ambedkar', 'grh_nahar');

// North Civic, Station, Collectorate, Town Hall & Sadar Hospital Grid (z=-58, z=-114; safely west of garhwa_b5 at -295,-52)
addNode('grh_majhiaon', -355, -58);
addNode('grh_station', -415, -58);
addNode('grh_collectorate', -475, -58);
addNode('grh_kachahari', -535, -58);
addNode('grh_hosp_e', -295, -114);
addNode('grh_townhall', -355, -114);
addNode('grh_hospital', -415, -114);
addNode('grh_civil_n', -475, -114);
addNode('grh_west_n', -535, -114);

connect('grh_ghanta', 'grh_majhiaon');
connect('grh_sahijana', 'grh_station');
connect('grh_ambedkar', 'grh_collectorate');
connect('grh_nahar', 'grh_kachahari');
connect('grh_majhiaon', 'grh_station');
connect('grh_station', 'grh_collectorate');
connect('grh_collectorate', 'grh_kachahari');
connect('grh_majhiaon', 'grh_townhall');
connect('grh_station', 'grh_hospital');
connect('grh_collectorate', 'grh_civil_n');
connect('grh_kachahari', 'grh_west_n');
connect('grh_hosp_e', 'grh_townhall');
connect('grh_townhall', 'grh_hospital');
connect('grh_hospital', 'grh_civil_n');
connect('grh_civil_n', 'grh_west_n');

// South Market, Ranka/Chinia/Nawada/Bishunpur, Bus Stand & Sahijana Colony Grid (z=58, z=114)
addNode('grh_ranka', -295, 58);
addNode('grh_chinia', -355, 58);
addNode('grh_nawada', -415, 58);
addNode('grh_bishunpur', -475, 58);
addNode('grh_nahar_s', -535, 58);
addNode('grh_bus', -295, 114);
addNode('grh_mandi', -355, 114);
addNode('grh_col_e', -415, 114);
addNode('grh_col_c', -475, 114);
addNode('grh_col_w', -535, 114);

connect('garhwa_s', 'grh_ranka');
connect('grh_ghanta', 'grh_chinia');
connect('grh_sahijana', 'grh_nawada');
connect('grh_ambedkar', 'grh_bishunpur');
connect('grh_nahar', 'grh_nahar_s');
connect('grh_ranka', 'grh_chinia');
connect('grh_chinia', 'grh_nawada');
connect('grh_nawada', 'grh_bishunpur');
connect('grh_bishunpur', 'grh_nahar_s');
connect('grh_ranka', 'grh_bus');
connect('grh_chinia', 'grh_mandi');
connect('grh_nawada', 'grh_col_e');
connect('grh_bishunpur', 'grh_col_c');
connect('grh_nahar_s', 'grh_col_w');
connect('grh_bus', 'grh_mandi');
connect('grh_mandi', 'grh_col_e');
connect('grh_col_e', 'grh_col_c');
connect('grh_col_c', 'grh_col_w');

// Pipra Gram — 42-House Playable Rural Village (x: -552..-338, z: -251..-140)
addNode('grh_vlg_gate', -415, -140);
addNode('grh_vlg_w1', -535, -188);
addNode('grh_vlg_w2', -475, -188);
addNode('grh_vlg_sq', -415, -188);
addNode('grh_vlg_e1', -355, -188);
addNode('grh_vlg_nw1', -535, -234);
addNode('grh_vlg_nw2', -475, -234);
addNode('grh_vlg_n1', -415, -234);
addNode('grh_vlg_ne1', -355, -234);

connect('grh_hospital', 'grh_vlg_gate');
connect('grh_vlg_gate', 'grh_vlg_sq');
connect('grh_west_n', 'grh_vlg_w1');
connect('grh_civil_n', 'grh_vlg_w2');
connect('grh_townhall', 'grh_vlg_e1');
connect('grh_vlg_w1', 'grh_vlg_w2');
connect('grh_vlg_w2', 'grh_vlg_sq');
connect('grh_vlg_sq', 'grh_vlg_e1');
connect('grh_vlg_w1', 'grh_vlg_nw1');
connect('grh_vlg_w2', 'grh_vlg_nw2');
connect('grh_vlg_sq', 'grh_vlg_n1');
connect('grh_vlg_e1', 'grh_vlg_ne1');
connect('grh_vlg_nw1', 'grh_vlg_nw2');
connect('grh_vlg_nw2', 'grh_vlg_n1');
connect('grh_vlg_n1', 'grh_vlg_ne1');

// ==================== CHATRA DISTRICT EXPANSION: 12 BLOCKS, CITY RING, TOURISM & 42-HOUSE VILLAGE ====================
// Chatra Outer City Ring & 20 Mapped Town Locations (preserving ch_w/ch_c/ch_e core & ch_b1..b8)
addNode('cht_pansalwa', 380, 0);
addNode('cht_post_office', 440, -118);
addNode('cht_court', 500, -118);
addNode('cht_eco_park', 500, -165);
addNode('cht_nilamber', 440, 122);
addNode('cht_birsa', 500, 122);
addNode('cht_mission', 560, 122);
addNode('cht_stn', 620, 0);
addNode('cht_stadium', 620, 65);
addNode('cht_vinay_park', 620, -120);

connect('hw_chatra_entry', 'cht_pansalwa');
connect('cht_pansalwa', 'ch_w_0');
connect('ch_w_n', 'cht_post_office');
connect('ch_c_n', 'cht_court');
connect('cht_post_office', 'cht_court');
connect('cht_court', 'itkhori_road');
connect('cht_court', 'cht_eco_park');
connect('cht_eco_park', 'itkhori_gate');
connect('ch_w_s', 'cht_nilamber');
connect('ch_c_s', 'cht_birsa');
connect('ch_e_s', 'cht_mission');
connect('cht_nilamber', 'cht_birsa');
connect('cht_birsa', 'cht_mission');
connect('ch_e_0', 'cht_stn');
connect('cht_stn', 'nh_ramgarh_jct');
connect('cht_stn', 'cht_stadium');
connect('ch_e_s', 'cht_stadium');
connect('cht_mission', 'cht_stadium');
connect('itkhori_road', 'cht_vinay_park');
connect('cht_vinay_park', 'tamasin_turn');

// Jawahar Nagar Residential Colony Loop (south of Nilamber-Birsa-Mission chowks)
addNode('cht_col_w', 440, 174);
addNode('cht_col_c', 500, 174);
addNode('cht_col_e', 560, 174);
connect('cht_nilamber', 'cht_col_w');
connect('cht_birsa', 'cht_col_c');
connect('cht_mission', 'cht_col_e');
connect('cht_col_w', 'cht_col_c');
connect('cht_col_c', 'cht_col_e');

// ALL 12 Administrative Blocks (Chatra + Kunda already exist; adding other 10 block HQ nodes)
addNode('blk_pratappur', 290, -120);
addNode('blk_hunterganj', 320, -245);
addNode('blk_itkhori', 620, -210);
addNode('blk_mayurhand', 620, -290);
addNode('blk_kanhachatti', 480, -295);
addNode('blk_gidhour', 680, -145);
addNode('blk_pathalgada', 680, 140);
addNode('blk_simaria', 620, 185);
addNode('blk_tandwa', 500, 225);
addNode('blk_lawalong', 440, 225);

connect('hw_forest_mid', 'blk_pratappur');
connect('blk_pratappur', 'kolhua_mid');
connect('blk_pratappur', 'blk_hunterganj');
connect('kolhua_top', 'blk_hunterganj');
connect('itkhori_gate', 'blk_itkhori');
connect('blk_itkhori', 'blk_mayurhand');
connect('itkhori_gate', 'blk_kanhachatti');
connect('blk_kanhachatti', 'blk_mayurhand');
connect('blk_hunterganj', 'blk_kanhachatti');
connect('cht_vinay_park', 'blk_gidhour');
connect('blk_itkhori', 'blk_gidhour');
connect('maludah_view', 'blk_pathalgada');
connect('blk_simaria', 'blk_pathalgada');
connect('cht_col_e', 'blk_simaria');
connect('blk_simaria', 'blk_tandwa');
connect('cht_col_c', 'blk_tandwa');
connect('cht_col_w', 'blk_lawalong');
connect('blk_lawalong', 'blk_tandwa');
connect('kunda_pin', 'blk_lawalong');

// Additional Waterfall & Dam Tourist Access Spurs (Bichkiliya, Duari/Balbal, Khaywa Banaroo, Lakshmanpur Dam)
addNode('wf_bichkiliya', 695, -20);
addNode('wf_duari', 695, -100);
addNode('wf_khaywa', 340, -195);
addNode('dam_lakshmanpur', 485, -235);
connect('tamasin_view', 'wf_bichkiliya');
connect('blk_gidhour', 'wf_duari');
connect('wf_bichkiliya', 'wf_duari');
connect('kolhua_top', 'wf_khaywa');
connect('blk_hunterganj', 'wf_khaywa');
connect('blk_kanhachatti', 'dam_lakshmanpur');
connect('itkhori_gate', 'dam_lakshmanpur');

// Rampur Gram — 42-House Playable Rural Village (x: 342..558, z: -414..-332)
addNode('cht_vlg_gate', 480, -320);
addNode('cht_vlg_w1', 360, -350);
addNode('cht_vlg_sq', 420, -350);
addNode('cht_vlg_e1', 480, -350);
addNode('cht_vlg_e2', 540, -350);
addNode('cht_vlg_nw1', 360, -396);
addNode('cht_vlg_n1', 420, -396);
addNode('cht_vlg_ne1', 480, -396);
addNode('cht_vlg_ne2', 540, -396);

connect('blk_kanhachatti', 'cht_vlg_gate');
connect('cht_vlg_gate', 'cht_vlg_e1');
connect('blk_hunterganj', 'cht_vlg_w1');
connect('blk_mayurhand', 'cht_vlg_e2');
connect('cht_vlg_w1', 'cht_vlg_sq');
connect('cht_vlg_sq', 'cht_vlg_e1');
connect('cht_vlg_e1', 'cht_vlg_e2');
connect('cht_vlg_w1', 'cht_vlg_nw1');
connect('cht_vlg_sq', 'cht_vlg_n1');
connect('cht_vlg_e1', 'cht_vlg_ne1');
connect('cht_vlg_e2', 'cht_vlg_ne2');
connect('cht_vlg_nw1', 'cht_vlg_n1');
connect('cht_vlg_n1', 'cht_vlg_ne1');
connect('cht_vlg_ne1', 'cht_vlg_ne2');

export const ROAD_GRAPH_NODES: RoadNode[] = Object.values(NODES);

export interface RoadEdge {
  a: RoadNode;
  b: RoadNode;
}

export const ROAD_GRAPH_EDGES: RoadEdge[] = (() => {
  const seen = new Set<string>();
  const edges: RoadEdge[] = [];
  for (const node of ROAD_GRAPH_NODES) {
    for (const nbId of node.neighbors) {
      const key = node.id < nbId ? `${node.id}__${nbId}` : `${nbId}__${node.id}`;
      if (seen.has(key)) continue;
      seen.add(key);
      if (NODES[nbId]) edges.push({ a: node, b: NODES[nbId] });
    }
  }
  return edges;
})();

function edgeKey(a: string, b: string): string {
  return a < b ? `${a}__${b}` : `${b}__${a}`;
}

export function findNearestRoadNode(x: number, z: number): RoadNode {
  let best = ROAD_GRAPH_NODES[0];
  let bestD = Infinity;
  for (const n of ROAD_GRAPH_NODES) {
    const d = Math.hypot(x - n.x, z - n.z);
    if (d < bestD) {
      bestD = d;
      best = n;
    }
  }
  return best;
}

function runAStar(
  startX: number,
  startZ: number,
  destX: number,
  destZ: number,
  penalizedEdges?: Set<string>
): { pts: { x: number; z: number }[]; nodeIds: string[] } {
  const startNode = findNearestRoadNode(startX, startZ);
  const goalNode = findNearestRoadNode(destX, destZ);

  if (startNode.id === goalNode.id) {
    return {
      pts: [
        { x: startX, z: startZ },
        { x: destX, z: destZ },
      ],
      nodeIds: [startNode.id],
    };
  }

  const open = new Set<string>([startNode.id]);
  const cameFrom = new Map<string, string>();
  const gScore = new Map<string, number>();
  const fScore = new Map<string, number>();

  gScore.set(startNode.id, 0);
  fScore.set(startNode.id, Math.hypot(startNode.x - goalNode.x, startNode.z - goalNode.z));

  while (open.size > 0) {
    let curId = '';
    let curF = Infinity;
    for (const id of open) {
      const f = fScore.get(id) ?? Infinity;
      if (f < curF) {
        curF = f;
        curId = id;
      }
    }

    if (curId === goalNode.id) {
      const chain: { x: number; z: number }[] = [];
      const nodeIds: string[] = [];
      let trace: string | undefined = curId;
      while (trace) {
        const nd = NODES[trace];
        chain.push({ x: nd.x, z: nd.z });
        nodeIds.push(trace);
        trace = cameFrom.get(trace);
      }
      chain.reverse();
      nodeIds.reverse();
      return {
        pts: [{ x: startX, z: startZ }, ...chain, { x: destX, z: destZ }],
        nodeIds,
      };
    }

    open.delete(curId);
    const cur = NODES[curId];
    for (const nbId of cur.neighbors) {
      const nb = NODES[nbId];
      const baseCost = Math.hypot(nb.x - cur.x, nb.z - cur.z);
      const mult = penalizedEdges?.has(edgeKey(curId, nbId)) ? 3.2 : 1.0;
      const tentativeG = (gScore.get(curId) ?? Infinity) + baseCost * mult;
      if (tentativeG < (gScore.get(nbId) ?? Infinity)) {
        cameFrom.set(nbId, curId);
        gScore.set(nbId, tentativeG);
        fScore.set(nbId, tentativeG + Math.hypot(nb.x - goalNode.x, nb.z - goalNode.z));
        open.add(nbId);
      }
    }
  }

  return {
    pts: [
      { x: startX, z: startZ },
      { x: destX, z: destZ },
    ],
    nodeIds: [startNode.id, goalNode.id],
  };
}

export function findRoadPath(
  startX: number,
  startZ: number,
  destX: number,
  destZ: number
): { x: number; z: number }[] {
  return runAStar(startX, startZ, destX, destZ).pts;
}

/**
 * Finds an alternate road-network route by penalizing edges along the primary path.
 * Returns null if no distinct alternative exists.
 */
export function findAlternativeRoadPath(
  startX: number,
  startZ: number,
  destX: number,
  destZ: number
): { x: number; z: number }[] | null {
  const primary = runAStar(startX, startZ, destX, destZ);
  if (primary.nodeIds.length < 3) return null;
  const penalty = new Set<string>();
  for (let i = 0; i < primary.nodeIds.length - 1; i++) {
    penalty.add(edgeKey(primary.nodeIds[i], primary.nodeIds[i + 1]));
  }
  const alt = runAStar(startX, startZ, destX, destZ, penalty);
  const same =
    alt.nodeIds.length === primary.nodeIds.length &&
    alt.nodeIds.every((id, idx) => id === primary.nodeIds[idx]);
  return same ? null : alt.pts;
}

export function polylineLength(pts: { x: number; z: number }[]): number {
  let total = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    total += Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].z - pts[i].z);
  }
  return total;
}

export function distanceToRoute(px: number, pz: number, pts: { x: number; z: number }[]): number {
  if (pts.length < 2) return 0;
  let best = Infinity;
  for (let i = 0; i < pts.length - 1; i++) {
    const ax = pts[i].x;
    const az = pts[i].z;
    const bx = pts[i + 1].x;
    const bz = pts[i + 1].z;
    const dx = bx - ax;
    const dz = bz - az;
    const lenSq = dx * dx + dz * dz;
    let t = 0;
    if (lenSq > 0.0001) {
      t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / lenSq));
    }
    const cx = ax + t * dx;
    const cz = az + t * dz;
    const d = Math.hypot(px - cx, pz - cz);
    if (d < best) best = d;
  }
  return best;
}

export function buildTurnByTurnSteps(
  waypoints: { x: number; z: number }[]
): { instruction: string; distM: number; turn: TurnInstruction }[] {
  const steps: { instruction: string; distM: number; turn: TurnInstruction }[] = [];
  if (waypoints.length < 2) return steps;
  for (let i = 0; i < waypoints.length - 1; i++) {
    const segLen = Math.round(
      Math.hypot(waypoints[i + 1].x - waypoints[i].x, waypoints[i + 1].z - waypoints[i].z)
    );
    if (segLen < 8 && i > 0 && i < waypoints.length - 2) continue;
    let turn: TurnInstruction = 'STRAIGHT';
    if (i < waypoints.length - 2) {
      const a1 = Math.atan2(waypoints[i + 1].x - waypoints[i].x, waypoints[i + 1].z - waypoints[i].z);
      const a2 = Math.atan2(
        waypoints[i + 2].x - waypoints[i + 1].x,
        waypoints[i + 2].z - waypoints[i + 1].z
      );
      let diff = a2 - a1;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      if (Math.abs(diff) > 2.35) turn = 'U-TURN';
      else if (diff > 0.45) turn = 'LEFT';
      else if (diff < -0.45) turn = 'RIGHT';
    } else {
      turn = 'ARRIVED';
    }
    const instruction =
      turn === 'ARRIVED'
        ? `Continue ${segLen}m to destination`
        : turn === 'LEFT'
          ? `Drive ${segLen}m, then turn left`
          : turn === 'RIGHT'
            ? `Drive ${segLen}m, then turn right`
            : turn === 'U-TURN'
              ? `Drive ${segLen}m, then make a U-turn`
              : `Continue straight ${segLen}m`;
    steps.push({ instruction, distM: segLen, turn });
  }
  return steps.slice(0, 12);
}


export function computeRouteMetrics(
  waypoints: { x: number; z: number }[],
  playerX: number,
  playerZ: number,
  playerYaw: number
): ComputedRoute {
  if (waypoints.length < 2) {
    return {
      waypoints,
      totalDist: 0,
      nextTurn: 'ARRIVED',
      nextTurnDist: 0,
    };
  }

  // Trim passed waypoints close to player
  let startIdx = 0;
  for (let i = 0; i < waypoints.length - 1; i++) {
    const d = Math.hypot(playerX - waypoints[i + 1].x, playerZ - waypoints[i + 1].z);
    if (d < 11) startIdx = i + 1;
  }

  const active = [{ x: playerX, z: playerZ }, ...waypoints.slice(startIdx + 1)];
  let totalDist = 0;
  for (let i = 0; i < active.length - 1; i++) {
    totalDist += Math.hypot(active[i + 1].x - active[i].x, active[i + 1].z - active[i].z);
  }

  if (totalDist < 12) {
    return {
      waypoints: active,
      totalDist: Math.round(totalDist),
      nextTurn: 'ARRIVED',
      nextTurnDist: Math.round(totalDist),
    };
  }

  // Calculate next turn relative to current heading or incoming segment
  const firstNext = active[1];
  const nextTurnDist = Math.round(Math.hypot(firstNext.x - playerX, firstNext.z - playerZ));
  let nextTurn: TurnInstruction = 'STRAIGHT';

  if (active.length >= 3) {
    const dx1 = active[1].x - active[0].x;
    const dz1 = active[1].z - active[0].z;
    const dx2 = active[2].x - active[1].x;
    const dz2 = active[2].z - active[1].z;
    const a1 = Math.atan2(dx1, dz1);
    const a2 = Math.atan2(dx2, dz2);
    let diff = a2 - a1;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    // In +Z forward, +X right-hand coords: decreasing angle turns right, increasing turns left
    if (Math.abs(diff) > 2.35) nextTurn = 'U-TURN';
    else if (diff > 0.48) nextTurn = 'LEFT';
    else if (diff < -0.48) nextTurn = 'RIGHT';
    else nextTurn = 'STRAIGHT';
  } else {
    // Check if player is facing opposite the final destination
    const destYaw = Math.atan2(firstNext.x - playerX, firstNext.z - playerZ);
    let diff = destYaw - playerYaw;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    if (Math.abs(diff) > 2.4) nextTurn = 'U-TURN';
  }

  return {
    waypoints: active,
    totalDist: Math.round(totalDist),
    nextTurn,
    nextTurnDist,
  };
}
