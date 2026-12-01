/**
 * Documented Regional Disaster Catalogue for India (2016–2025)
 * Grounded in official IMD (India Meteorological Department), NDMA, NDRF, and State
 * Disaster Management (e.g., GHMC EVDM) reports.
 *
 * IMPORTANT: This catalogue ONLY stores documented regional disaster incidents,
 * their dates, affected region scope, and official source references. It NEVER
 * fabricates or overwrites local household-level rainfall/wind measurements.
 */

const INDIA_DISASTER_CATALOG = [
  // ======================== 2016 ========================
  {
    year: 2016,
    date: '2016-09-21',
    event: 'September Hyderabad–Telangana Monsoon Floods',
    type: 'flood',
    severity: 'High',
    sourceRef: 'GHMC Disaster Management (EVDM) / IMD',
    zones: [
      {
        lat: 17.497,
        lng: 78.448,
        radiusKm: 45,
        regionScope: 'Qutbullapur & North Hyderabad (GHMC)',
        documentedNote:
          'Major urban flooding across North Hyderabad; 164.25 mm was recorded at Qutbullapur (GHMC), with waterlogging impacting surrounding Hyderabad corridors.',
      },
    ],
  },
  {
    year: 2016,
    date: '2016-12-12',
    event: 'Cyclone Vardah (Severe Cyclonic Storm)',
    type: 'cyclone',
    severity: 'Severe',
    sourceRef: 'IMD Annual Cyclone Report 2016 / NDMA',
    zones: [
      {
        lat: 13.0827,
        lng: 80.2707,
        radiusKm: 130,
        regionScope: 'Chennai, Tiruvallur & Kanchipuram Coast',
        documentedNote:
          'Direct landfall near Chennai with severe cyclonic winds, widespread treefall, and coastal flooding.',
      },
    ],
  },

  // ======================== 2017 ========================
  {
    year: 2017,
    date: '2017-08-29',
    event: 'August Mumbai Extreme Monsoon Floods',
    type: 'flood',
    severity: 'Severe',
    sourceRef: 'IMD Mumbai / MCGM Disaster Management',
    zones: [
      {
        lat: 19.076,
        lng: 72.8777,
        radiusKm: 75,
        regionScope: 'Greater Mumbai & Thane',
        documentedNote:
          'Extreme monsoon downpour caused widespread waterlogging and rail/road disruption across Mumbai and Thane.',
      },
    ],
  },
  {
    year: 2017,
    date: '2017-07-24',
    event: 'July North Gujarat Monsoon Floods',
    type: 'flood',
    severity: 'Severe',
    sourceRef: 'GSDMA / NDMA SitRep 2017',
    zones: [
      {
        lat: 24.1711,
        lng: 72.4383,
        radiusKm: 130,
        regionScope: 'Banaskantha & Patan (Banas Basin)',
        documentedNote: 'Banas river basin overflowed across Banaskantha and Patan districts.',
      },
    ],
  },
  {
    year: 2017,
    date: '2017-08-14',
    event: 'August Brahmaputra Valley Floods',
    type: 'flood',
    severity: 'Severe',
    sourceRef: 'ASDMA / NDMA',
    zones: [
      {
        lat: 26.1445,
        lng: 91.7362,
        radiusKm: 220,
        regionScope: 'Brahmaputra Basin, Assam',
        documentedNote: 'Severe Brahmaputra river flooding across multiple districts of Assam.',
      },
    ],
  },
  {
    year: 2017,
    date: '2017-11-30',
    event: 'Cyclone Ockhi (Very Severe Cyclonic Storm)',
    type: 'cyclone',
    severity: 'Severe',
    sourceRef: 'IMD Cyclone Report 2017',
    zones: [
      {
        lat: 8.0883,
        lng: 77.5385,
        radiusKm: 180,
        regionScope: 'Kanyakumari, Thiruvananthapuram & Kollam',
        documentedNote: 'Severe cyclonic winds and coastal surge across southern Tamil Nadu and Kerala.',
      },
    ],
  },

  // ======================== 2018 ========================
  {
    year: 2018,
    date: '2018-08-16',
    event: 'August Kerala Extreme Basin Floods',
    type: 'flood',
    severity: 'Severe',
    sourceRef: 'KSDMA / CWC / NDMA',
    zones: [
      {
        lat: 10.1632,
        lng: 76.6413,
        radiusKm: 200,
        regionScope: 'Central & Northern Kerala Basins',
        documentedNote: 'Unprecedented monsoon surge and reservoir releases caused widespread flooding across Kerala.',
      },
    ],
  },
  {
    year: 2018,
    date: '2018-10-11',
    event: 'Cyclone Titli (Very Severe Cyclonic Storm)',
    type: 'cyclone',
    severity: 'Severe',
    sourceRef: 'IMD Cyclone Report 2018',
    zones: [
      {
        lat: 18.8,
        lng: 84.45,
        radiusKm: 160,
        regionScope: 'Srikakulam & South Odisha Coast',
        documentedNote: 'Landfall near Palasa/Ganjam with severe winds across North Coastal AP and South Odisha.',
      },
    ],
  },
  {
    year: 2018,
    date: '2018-11-16',
    event: 'Cyclone Gaja (Very Severe Cyclonic Storm)',
    type: 'cyclone',
    severity: 'Severe',
    sourceRef: 'IMD Cyclone Report 2018',
    zones: [
      {
        lat: 10.7672,
        lng: 79.8449,
        radiusKm: 160,
        regionScope: 'Nagapattinam & Cauvery Delta',
        documentedNote: 'Severe cyclonic storm crossed Nagapattinam and Cauvery delta with destructive winds.',
      },
    ],
  },
  {
    year: 2018,
    date: '2018-12-17',
    event: 'Cyclone Phethai (Severe Cyclonic Storm)',
    type: 'cyclone',
    severity: 'High',
    sourceRef: 'IMD Cyclone Report 2018',
    zones: [
      {
        lat: 16.9891,
        lng: 82.2475,
        radiusKm: 130,
        regionScope: 'Kakinada & East Godavari Coast',
        documentedNote: 'Crossed coastal Andhra Pradesh near Kakinada bringing squally winds and heavy rain.',
      },
    ],
  },

  // ======================== 2019 ========================
  {
    year: 2019,
    date: '2019-05-03',
    event: 'Cyclone Fani (Extremely Severe Cyclonic Storm)',
    type: 'cyclone',
    severity: 'Severe',
    sourceRef: 'IMD / OSDMA / NDMA 2019',
    zones: [
      {
        lat: 19.8135,
        lng: 85.8312,
        radiusKm: 180,
        regionScope: 'Puri, Bhubaneswar & Cuttack',
        documentedNote: 'Extremely severe cyclonic winds and storm surge across coastal Odisha.',
      },
    ],
  },
  {
    year: 2019,
    date: '2019-07-02',
    event: 'July Mumbai & Konkan Monsoon Floods',
    type: 'flood',
    severity: 'Severe',
    sourceRef: 'IMD Mumbai / MCGM',
    zones: [
      {
        lat: 19.076,
        lng: 72.8777,
        radiusKm: 85,
        regionScope: 'Mumbai, Thane & Palghar',
        documentedNote: 'Extreme 24-hour rainfall triggered severe flooding across Mumbai, Thane, and Palghar.',
      },
    ],
  },
  {
    year: 2019,
    date: '2019-08-08',
    event: 'August Krishna Basin & Western Ghats Floods',
    type: 'flood',
    severity: 'Severe',
    sourceRef: 'NDMA / CWC / KSDMA',
    zones: [
      {
        lat: 16.705,
        lng: 74.2433,
        radiusKm: 140,
        regionScope: 'Kolhapur, Sangli & Belagavi',
        documentedNote: 'Severe river flooding across Kolhapur, Sangli, and Belagavi.',
      },
      {
        lat: 11.6854,
        lng: 76.132,
        radiusKm: 140,
        regionScope: 'Wayanad, Malappuram & Kodagu',
        documentedNote: 'Severe monsoon flooding and landslides across Wayanad, Malappuram, and Kodagu.',
      },
    ],
  },
  {
    year: 2019,
    date: '2019-09-28',
    event: 'September Patna & Gangetic Plain Floods',
    type: 'flood',
    severity: 'Severe',
    sourceRef: 'BSDMA / NDRF 2019',
    zones: [
      {
        lat: 25.5941,
        lng: 85.1376,
        radiusKm: 110,
        regionScope: 'Patna & Surrounding Bihar Districts',
        documentedNote: 'Prolonged extreme rainfall submerged large parts of Patna and surrounding districts.',
      },
    ],
  },
  {
    year: 2019,
    date: '2019-11-09',
    event: 'Cyclone Bulbul (Very Severe Cyclonic Storm)',
    type: 'cyclone',
    severity: 'Severe',
    sourceRef: 'IMD Cyclone Report 2019',
    zones: [
      {
        lat: 21.8,
        lng: 88.4,
        radiusKm: 150,
        regionScope: 'Sundarbans & South 24 Parganas',
        documentedNote: 'Severe cyclonic winds and tidal surge across Sundarbans and coastal West Bengal.',
      },
    ],
  },

  // ======================== 2020 ========================
  {
    year: 2020,
    date: '2020-05-20',
    event: 'Cyclone Amphan (Super Cyclonic Storm)',
    type: 'cyclone',
    severity: 'Severe',
    sourceRef: 'IMD / NDRF 2020',
    zones: [
      {
        lat: 22.5726,
        lng: 88.3639,
        radiusKm: 200,
        regionScope: 'Kolkata, South/North 24 Parganas & Coastal Odisha',
        documentedNote: 'Super cyclonic storm struck Kolkata, Sundarbans, and coastal Odisha.',
      },
    ],
  },
  {
    year: 2020,
    date: '2020-06-03',
    event: 'Cyclone Nisarga (Severe Cyclonic Storm)',
    type: 'cyclone',
    severity: 'High',
    sourceRef: 'IMD Cyclone Report 2020',
    zones: [
      {
        lat: 18.6414,
        lng: 72.8722,
        radiusKm: 120,
        regionScope: 'Alibag, Raigad, Mumbai & Pune',
        documentedNote: 'Made landfall near Alibag/Raigad with severe winds impacting Mumbai and Pune.',
      },
    ],
  },
  {
    year: 2020,
    date: '2020-10-13 to 2020-10-14',
    event: 'October Deep Depression (BOB 02) & Hyderabad Floods',
    type: 'flood',
    severity: 'Severe',
    sourceRef: 'IMD Mausam Study / NDRF 2020',
    zones: [
      {
        lat: 17.4447,
        lng: 78.4664,
        radiusKm: 95,
        regionScope: 'Begumpet & Greater Hyderabad',
        documentedNote:
          'Bay of Bengal Deep Depression BOB 02 triggered severe urban flash floods on Oct 13–14, 2020; IMD research records ~220 mm at Begumpet during the event.',
      },
    ],
  },
  {
    year: 2020,
    date: '2020-11-25',
    event: 'Cyclone Nivar (Very Severe Cyclonic Storm)',
    type: 'cyclone',
    severity: 'Severe',
    sourceRef: 'IMD Cyclone Report 2020',
    zones: [
      {
        lat: 11.9416,
        lng: 79.8083,
        radiusKm: 150,
        regionScope: 'Puducherry, Cuddalore & Chennai',
        documentedNote: 'Crossed coast near Puducherry/Marakkanam with severe winds and flooding in Chennai & Cuddalore.',
      },
    ],
  },

  // ======================== 2021 ========================
  {
    year: 2021,
    date: '2021-05-17',
    event: 'Cyclone Tauktae (Extremely Severe Cyclonic Storm)',
    type: 'cyclone',
    severity: 'Severe',
    sourceRef: 'IMD Cyclone Report 2021',
    zones: [
      {
        lat: 20.8218,
        lng: 70.987,
        radiusKm: 220,
        regionScope: 'Saurashtra, Diu, Amreli & Ahmedabad',
        documentedNote: 'Extremely severe cyclonic winds across Saurashtra, Diu, Amreli, and Ahmedabad.',
      },
      {
        lat: 19.076,
        lng: 72.8777,
        radiusKm: 110,
        regionScope: 'Mumbai & Coastal Konkan',
        documentedNote: 'Squally cyclonic gusts and heavy rain lashed Mumbai and coastal Konkan as Tauktae passed offshore.',
      },
    ],
  },
  {
    year: 2021,
    date: '2021-05-26',
    event: 'Cyclone Yaas (Very Severe Cyclonic Storm)',
    type: 'cyclone',
    severity: 'Severe',
    sourceRef: 'IMD Cyclone Report 2021',
    zones: [
      {
        lat: 21.4934,
        lng: 86.9135,
        radiusKm: 170,
        regionScope: 'Balasore, Bhadrak & East Midnapore',
        documentedNote: 'Landfall near Balasore/Dhamra with coastal storm surge across North Odisha and Midnapore.',
      },
    ],
  },
  {
    year: 2021,
    date: '2021-07-22',
    event: 'July Konkan & Western Ghats Flash Floods',
    type: 'flood',
    severity: 'Severe',
    sourceRef: 'NDRF / Maharashtra SDMA 2021',
    zones: [
      {
        lat: 17.5333,
        lng: 73.5167,
        radiusKm: 110,
        regionScope: 'Chiplun, Mahad & Raigad',
        documentedNote: 'Extreme monsoon downpour caused severe flooding in Chiplun, Mahad, and Raigad.',
      },
    ],
  },
  {
    year: 2021,
    date: '2021-09-27 to 2021-09-28',
    event: 'Cyclone Gulab (Inland Deep Depression Remnants)',
    type: 'cyclone',
    severity: 'High',
    sourceRef: 'IMD 2021 Monsoon Report / Telangana Govt',
    zones: [
      {
        lat: 18.2949,
        lng: 83.8938,
        radiusKm: 160,
        regionScope: 'North Andhra & South Odisha Coast',
        documentedNote: 'Cyclone Gulab made landfall along the AP–Odisha coast on Sep 26, 2021 with squally winds and flooding.',
      },
      {
        lat: 17.4447,
        lng: 78.4664,
        radiusKm: 140,
        regionScope: 'Begumpet, Greater Hyderabad & Telangana',
        documentedNote:
          'Remnants of Cyclone Gulab tracked inland across Telangana as a deep depression on Sep 27–28, causing continuous downpours, overflowing drains, heavy waterlogging in Begumpet, and statewide closures.',
      },
    ],
  },
  {
    year: 2021,
    date: '2021-10-18',
    event: 'October Uttarakhand Extreme Rainfall & Floods',
    type: 'flood',
    severity: 'Severe',
    sourceRef: 'IMD / USDMA / NDRF 2021',
    zones: [
      {
        lat: 29.3919,
        lng: 79.4542,
        radiusKm: 130,
        regionScope: 'Kumaon & Garhwal, Uttarakhand',
        documentedNote: 'Extreme post-monsoon rainfall caused severe floods and landslides across Kumaon and Garhwal.',
      },
    ],
  },
  {
    year: 2021,
    date: '2021-11-11',
    event: 'November Chennai & North TN Monsoon Floods',
    type: 'flood',
    severity: 'Severe',
    sourceRef: 'IMD Chennai / TNSDMA 2021',
    zones: [
      {
        lat: 13.0827,
        lng: 80.2707,
        radiusKm: 90,
        regionScope: 'Chennai, Tiruvallur & Chengalpattu',
        documentedNote: 'Continuous Northeast Monsoon depressions inundated Chennai, Tiruvallur, and Chengalpattu.',
      },
    ],
  },

  // ======================== 2022 ========================
  {
    year: 2022,
    date: '2022-06-18',
    event: 'June Assam & Barak Valley Floods',
    type: 'flood',
    severity: 'Severe',
    sourceRef: 'ASDMA / NDMA 2022',
    zones: [
      {
        lat: 24.8333,
        lng: 92.7789,
        radiusKm: 230,
        regionScope: 'Silchar, Barak & Brahmaputra Valleys',
        documentedNote: 'Severe floods submerged Silchar, Guwahati, and central/lower Assam.',
      },
    ],
  },
  {
    year: 2022,
    date: '2022-07-14',
    event: 'July Godavari Basin Floods',
    type: 'flood',
    severity: 'High',
    sourceRef: 'CWC / Telangana & AP SDMA 2022',
    zones: [
      {
        lat: 17.6688,
        lng: 80.8936,
        radiusKm: 130,
        regionScope: 'Bhadrachalam & Godavari Basin',
        documentedNote: 'Godavari river crossed third danger level at Bhadrachalam and Polavaram.',
      },
    ],
  },
  {
    year: 2022,
    date: '2022-09-05',
    event: 'September Bengaluru Urban Lake-Overflow Floods',
    type: 'flood',
    severity: 'High',
    sourceRef: 'KSNDMC / BBMP 2022',
    zones: [
      {
        lat: 12.9716,
        lng: 77.5946,
        radiusKm: 65,
        regionScope: 'Eastern Bengaluru & Bellandur Basin',
        documentedNote: 'Record September rainfall inundated Bellandur, Outer Ring Road, and eastern Bengaluru.',
      },
    ],
  },
  {
    year: 2022,
    date: '2022-12-09',
    event: 'Cyclone Mandous (Severe Cyclonic Storm)',
    type: 'cyclone',
    severity: 'High',
    sourceRef: 'IMD Cyclone Report 2022',
    zones: [
      {
        lat: 12.6208,
        lng: 80.1945,
        radiusKm: 130,
        regionScope: 'Mamallapuram, Chengalpattu & Chennai',
        documentedNote: 'Crossed coast near Mamallapuram bringing cyclonic winds and heavy rain to Chennai and Chengalpattu.',
      },
    ],
  },

  // ======================== 2023 ========================
  {
    year: 2023,
    date: '2023-06-15',
    event: 'Cyclone Biparjoy (Very Severe Cyclonic Storm)',
    type: 'cyclone',
    severity: 'Severe',
    sourceRef: 'IMD Cyclone Report 2023',
    zones: [
      {
        lat: 23.242,
        lng: 68.717,
        radiusKm: 220,
        regionScope: 'Kutch & Saurashtra Coast',
        documentedNote: 'Landfall near Jakhau Port with destructive winds and storm surge across Kutch and Saurashtra.',
      },
    ],
  },
  {
    year: 2023,
    date: '2023-07-10',
    event: 'July Himachal, Uttarakhand & Yamuna Floods',
    type: 'flood',
    severity: 'Severe',
    sourceRef: 'IMD / CWC / NDMA 2023',
    zones: [
      {
        lat: 31.7087,
        lng: 77.1095,
        radiusKm: 180,
        regionScope: 'Beas & Sutlej Basins, Himachal Pradesh',
        documentedNote: 'Extreme Western Disturbance + monsoon interaction caused catastrophic Beas/Sutlej river floods.',
      },
      {
        lat: 28.6139,
        lng: 77.209,
        radiusKm: 70,
        regionScope: 'Delhi NCR Yamuna Floodplain',
        documentedNote: 'Yamuna river hit record 208.66m level, flooding low-lying Delhi NCR.',
      },
    ],
  },
  {
    year: 2023,
    date: '2023-12-04',
    event: 'Cyclone Michaung (Severe Cyclonic Storm)',
    type: 'cyclone',
    severity: 'Severe',
    sourceRef: 'IMD Cyclone Report 2023',
    zones: [
      {
        lat: 13.0827,
        lng: 80.2707,
        radiusKm: 160,
        regionScope: 'Chennai, Tiruvallur & Chengalpattu',
        documentedNote: 'Stalled off Chennai coast causing extreme urban flooding before making landfall near Bapatla, AP.',
      },
      {
        lat: 15.9044,
        lng: 80.4675,
        radiusKm: 160,
        regionScope: 'Bapatla, Ongole & Coastal AP',
        documentedNote: 'Severe cyclonic landfall near Bapatla impacting coastal Andhra Pradesh.',
      },
    ],
  },
  {
    year: 2023,
    date: '2023-12-17',
    event: 'December Southern Tamil Nadu Extreme Floods',
    type: 'flood',
    severity: 'Severe',
    sourceRef: 'IMD / TNSDMA 2023',
    zones: [
      {
        lat: 8.7642,
        lng: 78.1348,
        radiusKm: 110,
        regionScope: 'Thoothukudi, Tirunelveli & Tenkasi',
        documentedNote: 'Historic extreme rainfall submerged large parts of the Tamirabarani basin.',
      },
    ],
  },

  // ======================== 2024 ========================
  {
    year: 2024,
    date: '2024-05-26',
    event: 'Cyclone Remal (Severe Cyclonic Storm)',
    type: 'cyclone',
    severity: 'Severe',
    sourceRef: 'IMD Cyclone Report 2024',
    zones: [
      {
        lat: 22.1,
        lng: 88.8,
        radiusKm: 170,
        regionScope: 'Sundarbans & Coastal West Bengal',
        documentedNote: 'Severe cyclonic storm lashed Sundarbans, Kolkata, and coastal West Bengal.',
      },
    ],
  },
  {
    year: 2024,
    date: '2024-07-30',
    event: 'July Wayanad & North Kerala Extreme Floods',
    type: 'flood',
    severity: 'Severe',
    sourceRef: 'KSDMA / NDRF 2024',
    zones: [
      {
        lat: 11.55,
        lng: 76.13,
        radiusKm: 110,
        regionScope: 'Wayanad & Kozhikode',
        documentedNote: 'Extreme overnight cloudburst triggered devastating landslides and floods in Wayanad and Kozhikode.',
      },
    ],
  },
  {
    year: 2024,
    date: '2024-08-27',
    event: 'August Gujarat Deep Depression Floods',
    type: 'flood',
    severity: 'Severe',
    sourceRef: 'IMD / GSDMA 2024',
    zones: [
      {
        lat: 22.3072,
        lng: 73.1812,
        radiusKm: 180,
        regionScope: 'Vadodara, Jamnagar, Rajkot & Dwarka',
        documentedNote: 'Slow-moving deep depression inundated Vadodara, Jamnagar, Rajkot, and Dwarka.',
      },
    ],
  },
  {
    year: 2024,
    date: '2024-09-01',
    event: 'September Krishna–Budameru & Khammam Depression Floods',
    type: 'flood',
    severity: 'Severe',
    sourceRef: 'APSDMA / Telangana SDMA 2024',
    zones: [
      {
        lat: 16.5062,
        lng: 80.648,
        radiusKm: 110,
        regionScope: 'Vijayawada, Guntur & Khammam',
        documentedNote:
          'Bay of Bengal depression caused severe Krishna/Budameru flooding in Vijayawada and Khammam (Hyderabad itself recorded minor rainfall of ~18.5 mm at Hayathnagar).',
      },
    ],
  },
  {
    year: 2024,
    date: '2024-10-25',
    event: 'Cyclone Dana (Severe Cyclonic Storm)',
    type: 'cyclone',
    severity: 'Severe',
    sourceRef: 'IMD Cyclone Report 2024',
    zones: [
      {
        lat: 20.85,
        lng: 86.9,
        radiusKm: 170,
        regionScope: 'Bhitarkanika, Dhamra & Coastal Odisha',
        documentedNote: 'Landfall near Bhitarkanika/Dhamra with severe cyclonic winds across coastal Odisha and WB.',
      },
    ],
  },
  {
    year: 2024,
    date: '2024-11-30',
    event: 'Cyclone Fengal (Cyclonic Storm)',
    type: 'cyclone',
    severity: 'Severe',
    sourceRef: 'IMD Cyclone Report 2024',
    zones: [
      {
        lat: 11.9416,
        lng: 79.8083,
        radiusKm: 130,
        regionScope: 'Puducherry, Villupuram & Cuddalore',
        documentedNote: 'Crossed near Puducherry dumping record rainfall across Puducherry, Villupuram, and Cuddalore.',
      },
    ],
  },
];

module.exports = {
  INDIA_DISASTER_CATALOG,
};
