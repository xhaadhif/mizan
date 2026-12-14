// Mīzān — Comprehensive Directory of Masjids in Colombo (01–15) & Greater Colombo District, Sri Lanka
// Compiled from official Department of Muslim Religious & Cultural Affairs (muslimaffairs.gov.lk) & local directories.
// Default Iqāmah offsets reflect common Colombo Shāfiʿī congregation gaps; every prayer's Iqāmah
// can be customized manually (Offset +min or Fixed HH:MM) in Settings.
(function () {
  'use strict';

  const DEF = { fajr: 20, dhuhr: 15, asr: 15, maghrib: 8, isha: 15 };
  const BIG = { fajr: 25, dhuhr: 15, asr: 15, maghrib: 8, isha: 15 };
  const HAN = { fajr: 25, dhuhr: 20, asr: 20, maghrib: 7, isha: 20 };

  const COLOMBO_MASJIDS = [
    {
      id: 'custom',
      area: 'Custom / Personal',
      name: 'My Local Masjid (Custom Iqāmah)',
      address: 'Set your own Masjid name & exact Iqāmah times',
      iqamah: DEF,
    },

    // Colombo 01 · Fort
    { id: 'fort_jummah', area: 'Colombo 01 · Fort', name: 'Colombo Fort Jumma Mosque', address: '87 Chatham Street, Colombo 01', iqamah: { fajr: 20, dhuhr: 15, asr: 15, maghrib: 7, isha: 15 } },

    // Colombo 02 · Slave Island (Kompannavidiya)
    { id: 'badriya_slave_island', area: 'Colombo 02 · Slave Island', name: 'Masjid ul Badriya Ma\'al Madrasa Jummah Masjid', address: 'Slave Island (Kompannaveediya), Colombo 02', iqamah: BIG },
    { id: 'wekanda_jummah', area: 'Colombo 02 · Slave Island', name: 'Wekanda Jumma Mosque', address: '21 Wekanda Jumma Masjid Mawatha (Church St), Colombo 02', iqamah: BIG },
    { id: 'java_lane_mosque', area: 'Colombo 02 · Slave Island', name: 'Java Lane Mosque (Malay Military Mosque)', address: 'Java Lane, Slave Island, Colombo 02', iqamah: BIG },
    { id: 'masjidul_akbar', area: 'Colombo 02 · Slave Island', name: 'Masjidul Akbar Jumma Mosque (Kew Lane)', address: '157 Kew Road / Kew Lane, Colombo 02', iqamah: BIG },
    { id: 'al_qadir_hanafi_col2', area: 'Colombo 02 · Slave Island', name: 'Al-Qadir Hanafi Jummah Masjid', address: 'Slave Island (Kompannaveediya), Colombo 02', iqamah: HAN },
    { id: 'union_lane_muhiyatheen', area: 'Colombo 02 · Slave Island', name: 'Al-Masjidul Muhiyatheen', address: '55/10 Union Lane, Colombo 02', iqamah: DEF },
    { id: 'shahul_hameedhiya', area: 'Colombo 02 · Slave Island', name: 'Shahul Hameedhiya Jumma Masjid', address: 'Slave Island, Colombo 02', iqamah: DEF },
    { id: 'tholappu_garden', area: 'Colombo 02 · Slave Island', name: 'Tholappu Garden Mosque', address: 'Church Street, Slave Island, Colombo 02', iqamah: DEF },
    { id: 'dawson_street_mosque', area: 'Colombo 02 · Slave Island', name: 'Dawson Street Mosque', address: 'Dawson Street, Colombo 02', iqamah: DEF },
    { id: 'glennie_street_masjid', area: 'Colombo 02 · Slave Island', name: 'Glennie Street Jummah Masjid', address: 'Glennie Street, Slave Island, Colombo 02', iqamah: DEF },
    { id: 'malay_street_masjid', area: 'Colombo 02 · Slave Island', name: 'Malay Street Masjid', address: 'Malay Street, Slave Island, Colombo 02', iqamah: DEF },
    { id: 'justice_akbar_masjid', area: 'Colombo 02 · Slave Island', name: 'Justice Akbar Mawatha Masjid', address: 'Justice Akbar Mawatha, Slave Island, Colombo 02', iqamah: DEF },
    { id: 'vauxhall_street_masjid', area: 'Colombo 02 · Slave Island', name: 'Vauxhall Street Masjid', address: 'Vauxhall Street, Colombo 02', iqamah: DEF },
    { id: 'union_place_musalla', area: 'Colombo 02 · Slave Island', name: 'Union Place Masjid / Muṣallā', address: 'Union Place, Colombo 02', iqamah: DEF },
    { id: 'riffai_thakkiya_col2', area: 'Colombo 02 · Slave Island', name: 'Riffai Thakkiya Masjid (Slave Island)', address: 'Kompannaveediya, Colombo 02', iqamah: DEF },
    { id: 'hidaya_kompannaveediya', area: 'Colombo 02 · Slave Island', name: 'Masjidul Hidaya (Kompannaveediya)', address: 'Kompannaveediya, Slave Island, Colombo 02', iqamah: DEF },
    { id: 'jamiah_slave_island', area: 'Colombo 02 · Slave Island', name: 'Masjidul Jamiah (Slave Island)', address: 'Slave Island, Colombo 02', iqamah: DEF },

    // Colombo 03 · Kollupitiya
    { id: 'kollupitiya_jummah', area: 'Colombo 03 · Kollupitiya', name: 'Kollupitiya Jumma Mosque', address: '61 St. Michael’s Road (Shri Uttarananda Rd), Colombo 03', iqamah: { fajr: 20, dhuhr: 15, asr: 15, maghrib: 7, isha: 15 } },
    { id: 'al_hassan_kollupitiya', area: 'Colombo 03 · Kollupitiya', name: 'Al-Hassan Jumma Masjid', address: '10 Lower Bagatalle Road, Colombo 03', iqamah: DEF },

    // Colombo 04 · Bambalapitiya
    { id: 'bambalapitiya_mohideen', area: 'Colombo 04 · Bambalapitiya', name: 'Bambalapitiya Mohideen Jumma Mosque', address: '55 Bauddhaloka Mawatha (New Bullers Rd), Colombo 04', iqamah: DEF },
    { id: 'nimal_road_khairath', area: 'Colombo 04 · Bambalapitiya', name: 'Majmaul Khairath Mosque (Nimal Road Jumma Masjid)', address: '30/1 Nimal Road, Bambalapitiya, Colombo 04', iqamah: DEF },
    { id: 'marine_drive_bamba', area: 'Colombo 04 · Bambalapitiya', name: 'Bambalapitiya Marine Drive Masjid', address: 'Marine Drive, Bambalapitiya, Colombo 04', iqamah: DEF },

    // Colombo 05 · Narahenpita / Havelock Town
    { id: 'narahenpita_rahmath', area: 'Colombo 05 · Narahenpita', name: 'Al-Masjidur Rahmath', address: '5/8 Muhandiram E.D. Dabare Road, Narahenpita, Colombo 05', iqamah: DEF },
    { id: 'siddhartha_bilal', area: 'Colombo 05 · Kirulapone / Havelock', name: 'Al-Madrasathul Hijriya / Bilal Masjid', address: 'Sri Siddhartha Road, Colombo 05', iqamah: DEF },

    // Colombo 06 · Wellawatte / Havelock Town / Kirulapana
    { id: 'wellawatte_jummah', area: 'Colombo 06 · Wellawatte', name: 'Wellawatte Jumma Mosque', address: '48 Galle Road, Wellawatte, Colombo 06', iqamah: DEF },
    { id: 'havelock_muhiyadeen', area: 'Colombo 06 · Havelock Town', name: 'Muhiyadeen Jumma Masjid (Mayura Place)', address: '45 Mayura Place, Havelock Town, Colombo 06', iqamah: DEF },
    { id: 'kirulapana_thaqwa', area: 'Colombo 06 · Kirulapana', name: 'Kirulapana Jumma Mosque (Masjid Ut-Taqwa)', address: '6 Jumma Masjid Road, Kirulapana, Colombo 06', iqamah: DEF },
    { id: 'wellawatte_makbool', area: 'Colombo 06 · Wellawatte', name: 'Masjidul Al-Makbool (Maqbool Memon Mosque)', address: 'W.A. Silva Mawatha / Rajasinghe Road, Wellawatte, Colombo 06', iqamah: HAN },
    { id: 'wellawatte_kanzul_eiman', area: 'Colombo 06 · Wellawatte', name: 'Faizan-e-Kanzul Eiman Masjid', address: '43 Rajasinghe Road, Wellawatte, Colombo 06', iqamah: DEF },

    // Colombo 07 · Cinnamon Gardens / Town Hall
    { id: 'jawatte_jummah', area: 'Colombo 07 · Cinnamon Gardens', name: 'Jawatte Jumma Masjid', address: '50 Torrington Lane (Torrington Avenue), Colombo 07', iqamah: DEF },
    { id: 'dewatagaha_jummah', area: 'Colombo 07 · Cinnamon Gardens', name: 'Dewatagaha Jumma Masjid', address: 'Dr. C.W.W. Kannangara Mawatha (Lipton Circus), Colombo 07', iqamah: BIG },
    { id: 'col7_masjidun_noor', area: 'Colombo 07 · Cinnamon Gardens', name: 'Masjidun Noor Jumma Mosque', address: '404/10 Bauddhaloka Mawatha, Colombo 07', iqamah: DEF },
    { id: 'col7_ashraff_mawatha', area: 'Colombo 07 · Cinnamon Gardens', name: 'Ashraff Mawatha Jumma Masjid', address: 'Ashraff Mawatha, Colombo 07', iqamah: DEF },
    { id: 'bmich_musalla', area: 'Colombo 07 · Cinnamon Gardens', name: 'BMICH Muslim Prayer Hall (Muṣallā)', address: 'Bauddhaloka Mawatha, Colombo 07', iqamah: DEF },

    // Colombo 08 · Borella
    { id: 'borella_abdeen', area: 'Colombo 08 · Borella', name: 'Borella Abdeen Jumma Masjid', address: '110 Borella Cross Road, Colombo 08', iqamah: DEF },

    // Colombo 09 · Dematagoda
    { id: 'dematagoda_casimiya', area: 'Colombo 09 · Dematagoda', name: 'Ghaneemathul Casimiya Jumma Masjid', address: '10 Dematagoda Place, Colombo 09', iqamah: BIG },
    { id: 'dematagoda_minan', area: 'Colombo 09 · Dematagoda', name: 'Dematagoda Muhiyadeen (Minan) Jumma Mosque', address: '331 N.M.M. Ishak Mawatha (Dematagoda Rd), Colombo 09', iqamah: BIG },
    { id: 'dematagoda_clifton', area: 'Colombo 09 · Dematagoda', name: 'Katakalamarathady Thakkiya Masjid', address: '32 Clifton Lane, Dematagoda, Colombo 09', iqamah: DEF },
    { id: 'dematagoda_temple_rd', area: 'Colombo 09 · Dematagoda', name: 'Sheikh Freed Thakkiya Masjid', address: '95 Temple Road, Dematagoda, Colombo 09', iqamah: DEF },

    // Colombo 10 · Maradana / Maligawatte / Panchikawatte
    { id: 'maradana_jummah', area: 'Colombo 10 · Maradana', name: 'Maradana Jumma Mosque', address: 'Orabi Pasha Mawatha, Maradana, Colombo 10', iqamah: { fajr: 20, dhuhr: 15, asr: 15, maghrib: 7, isha: 15 } },
    { id: 'maradana_small_jummah', area: 'Colombo 10 · Maradana', name: 'Maradana Small Jumma Mosque', address: '16 Ven. Baddegama Wimalawansa Mawatha, Colombo 10', iqamah: DEF },
    { id: 'maligawatte_jummah', area: 'Colombo 10 · Maligawatte', name: 'Maligawatte Jumma Mosque', address: '273 Jumma Masjid Road, Maligawatte, Colombo 10', iqamah: BIG },
    { id: 'maligawatte_salam', area: 'Colombo 10 · Maligawatte', name: 'Masjidus Salam Jumma Mosque', address: '56 Maligawatte Lane, Maligawatte, Colombo 10', iqamah: BIG },
    { id: 'maradana_buhary', area: 'Colombo 10 · Maradana', name: 'Al-Masjidul Buhary (Buhary Thakkiya)', address: '25 Imamul Aroos Mawatha / Forbes Lane, Maradana, Colombo 10', iqamah: DEF },
    { id: 'panchikawatte_muhiyideen', area: 'Colombo 10 · Panchikawatte', name: 'Muhiyideen Thakkiya Masjid', address: '223–227 Mohideen Masjid Road, Panchikawatte, Colombo 10', iqamah: DEF },
    { id: 'panchikawatte_abu_salih', area: 'Colombo 10 · Panchikawatte', name: 'Abu Salih Thakkiya Masjid', address: '251 Mohideen Masjid Road, Colombo 10', iqamah: DEF },
    { id: 'panchikawatte_shathulee', area: 'Colombo 10 · Panchikawatte', name: 'Laha Noorush Shathulee Zavia', address: 'Panchikawatte Road, Colombo 10', iqamah: DEF },
    { id: 'maradana_mariyakade', area: 'Colombo 10 · Maradana', name: 'Mariyakade Zavia Masjid', address: '528/12, 2nd Division, Maradana, Colombo 10', iqamah: DEF },
    { id: 'maligawatte_markaz', area: 'Colombo 10 · Maligawatte', name: 'Tabligh Markaz Masjid (Lukmanjee Square)', address: '186 Lukmanjee Square, Maligawatte, Colombo 10', iqamah: BIG },

    // Colombo 11 · Pettah
    { id: 'jami_ul_alfar', area: 'Colombo 11 · Pettah', name: 'Jami Ul-Alfar Mosque (Red Mosque)', address: '228 Second Cross Street, Pettah, Colombo 11', iqamah: { fajr: 25, dhuhr: 15, asr: 15, maghrib: 7, isha: 15 } },
    { id: 'pettah_sammankodu', area: 'Colombo 11 · Pettah', name: 'Sammankodu Pallivasal (Old Jumma Mosque)', address: '59 Bankshall Street / 2nd Cross Street, Pettah, Colombo 11', iqamah: BIG },
    { id: 'memon_hanafi', area: 'Colombo 11 · Pettah', name: 'Memon Hanafi Masjid', address: '45 Third Cross Street, Pettah, Colombo 11', iqamah: HAN },

    // Colombo 12 · New Moor Street / Aluthkade / Keselwatte / Hulftsdorp
    { id: 'colombo_grand_mosque', area: 'Colombo 12 · New Moor St', name: 'Colombo Grand Mosque', address: '151 New Moor Street, Colombo 12', iqamah: BIG },
    { id: 'aluthkade_muhiyideen', area: 'Colombo 12 · Aluthkade', name: 'Aluthkade Muhiyideen Jumma Masjid', address: '113 Abdul Hameed Street, Colombo 12', iqamah: BIG },
    { id: 'meeraniya_jummah', area: 'Colombo 12 · Hulftsdorp', name: 'Meeraniya Jumma Masjid', address: '263 Meeraniya Street, Colombo 12', iqamah: BIG },
    { id: 'keselwatta_najmi', area: 'Colombo 12 · Keselwatte', name: 'Al-Masjidun Najmi (Keselwatte Jumma Mosque)', address: '55 Marties Lane / Muhandiram’s Road, Keselwatte, Colombo 12', iqamah: BIG },
    { id: 'belmont_asharaff', area: 'Colombo 12 · Hulftsdorp', name: 'Jamiul Asharaff Mosque', address: '99 Belmont Street, Colombo 12', iqamah: DEF },
    { id: 'wolfendhal_lafir', area: 'Colombo 12 · Hulftsdorp', name: 'Al-Masjidul Lafir', address: '122 Wolfendhal Street, Colombo 12', iqamah: DEF },
    { id: 'peer_saibo', area: 'Colombo 12 · New Bazaar', name: 'Peer Saibo Masjid', address: '64 Peer Sahib Street, Colombo 12', iqamah: DEF },
    { id: 'messenger_st_muhiyideen', area: 'Colombo 12 · New Bazaar', name: 'Messenger Street Muhiyideen Thakkiya', address: '27 Messenger Street, Colombo 12', iqamah: DEF },
    { id: 'kiluriya_col12', area: 'Colombo 12 · New Bazaar', name: 'Al-Masjidul Kiluriya', address: '118/6 Maithri Bodhirajah Mawatha, Colombo 12', iqamah: DEF },

    // Colombo 13 · Kotahena / Bloemendhal
    { id: 'kotahena_jummah', area: 'Colombo 13 · Kotahena', name: 'Kotahena Muhiyadeen Jumma Masjid', address: 'Kotahena, Colombo 13', iqamah: BIG },
    { id: 'kotahena_rahmaniyya', area: 'Colombo 13 · Kotahena', name: 'Al-Masjidur Rahmaniyya Mosque', address: '80/82 Newaham Square, Colombo 13', iqamah: BIG },
    { id: 'kotahena_dheeniyah', area: 'Colombo 13 · Kotahena', name: 'Al-Masjidul Dheeniyah', address: '257/63 Wolfendhal Street, Colombo 13', iqamah: DEF },

    // Colombo 14 · Grandpass / Madampitiya / Layards Broadway
    { id: 'grandpass_rahmaniya', area: 'Colombo 14 · Grandpass', name: 'Rahmaniya Jumma Mosque', address: '196–200 Grandpass Road, Colombo 14', iqamah: BIG },
    { id: 'grandpass_jamiul_falah', area: 'Colombo 14 · Grandpass', name: 'Jamiul Falah Jumma Mosque', address: '178 Layard’s Broadway, Colombo 14', iqamah: BIG },
    { id: 'madampitiya_hidayath', area: 'Colombo 14 · Madampitiya', name: 'Masjidul Hidayath Madampitiya Jumma Mosque', address: '300 Mahawatte Road, Colombo 14', iqamah: BIG },
    { id: 'grandpass_falah', area: 'Colombo 14 · Grandpass', name: 'Masjidhul Falah Jumma Mosque (Stadiumgama)', address: '475/145 Sirima Bandaranayake Mawatha, Colombo 14', iqamah: BIG },
    { id: 'grandpass_khairath', area: 'Colombo 14 · Grandpass', name: 'Al-Khairath Jumma Mosque', address: '132/319 Demelwatte, Grandpass Road, Colombo 14', iqamah: BIG },
    { id: 'grandpass_muhiyadeen', area: 'Colombo 14 · Grandpass', name: 'Muhiyadeen Jumma Mosque (St. Joseph’s St)', address: '61 St. Joseph’s Street, Colombo 14', iqamah: BIG },
    { id: 'grandpass_markaz', area: 'Colombo 14 · Grandpass', name: 'Grandpass Grand Markaz Masjid', address: 'Grandpass, Colombo 14', iqamah: BIG },

    // Colombo 15 · Mutwal / Modera / Mattakkuliya
    { id: 'mattakkuliya_jummah', area: 'Colombo 15 · Mattakkuliya', name: 'Mattakkuliya Grand Jumma Masjid', address: 'Mattakkuliya Centre Road, Colombo 15', iqamah: BIG },
    { id: 'mutwal_jummah', area: 'Colombo 15 · Mutwal / Modera', name: 'Mutwal Jumma Mosque', address: '74 Mutuwella Mawatha, Colombo 15', iqamah: BIG },
    { id: 'mutwal_muhiyadeen', area: 'Colombo 15 · Mutwal / Modera', name: 'Masjid Muhiyadeen Thakkiya (Mutwal)', address: '67 Dr. S.D. Fernando Mawatha, Mutwal, Colombo 15', iqamah: DEF },
    { id: 'kimbula_ela_islahiyya', area: 'Colombo 15 · Madampitiya', name: 'Al-Masjidul Islahiyya Jumma Mosque', address: '162/488 Kimbula-ela, Madampitiya Rd, Colombo 15', iqamah: BIG },
    { id: 'henemulla_baduriya', area: 'Colombo 15 · Madampitiya', name: 'Al-Masjidul Baduriya', address: '233/221 Henemulla, Madampitiya, Colombo 15', iqamah: DEF },
    { id: 'mattakkuliya_dheeniya', area: 'Colombo 15 · Mattakkuliya', name: 'Al-Masjidul Dheeniya (Mattakkuliya)', address: 'Kalyani Gangarama Mawatha, Mattakkuliya, Colombo 15', iqamah: DEF },

    // Dehiwala & Kalubowila
    { id: 'dehiwala_grand', area: 'Dehiwala & Kalubowila', name: 'Dehiwala Muhiyadeen Grand Jumma Masjid', address: '6 Mosque Road (Off Hospital Rd), Dehiwala', iqamah: BIG },
    { id: 'dehiwala_kawdana', area: 'Dehiwala & Kalubowila', name: 'Kawdana Jumma Mosque', address: 'Kawdana Road, Dehiwala', iqamah: DEF },
    { id: 'dehiwala_rahman', area: 'Dehiwala & Kalubowila', name: 'Masjidur Rahman Jumma Masjid', address: 'Ebenezer Place, Dehiwala', iqamah: DEF },
    { id: 'mt_lavinia_shafie', area: 'Dehiwala & Kalubowila', name: 'Masjid Dharus Shafie Jumma Masjid', address: '38 Kadawatha Road, Dehiwala', iqamah: DEF },
    { id: 'dehiwala_darul_taqwa', area: 'Dehiwala & Kalubowila', name: 'Masjid Darul Taqwa', address: 'Parakum Mawatha, Dehiwala', iqamah: DEF },
    { id: 'mt_lavinia_bilal', area: 'Dehiwala & Kalubowila', name: 'Bilal Masjid (Abeysekara Road)', address: '118/A Abeysekara Road, Dehiwala', iqamah: DEF },
    { id: 'kalubowila_noor', area: 'Dehiwala & Kalubowila', name: 'Masjidun Noor (Kalubowila)', address: 'Canal Bank Road, Kalubowila, Dehiwala', iqamah: DEF },
    { id: 'dehiwala_darun_noor', area: 'Dehiwala & Kalubowila', name: 'Darun Noor Masjid', address: 'Initium Road, Dehiwala West', iqamah: DEF },
    { id: 'dehiwala_bhathiya', area: 'Dehiwala & Kalubowila', name: 'Bhathiya Mawatha Mosque', address: 'Sri Maha Vihara Road, Dehiwala', iqamah: DEF },

    // Mount Lavinia & Ratmalana
    { id: 'mt_lavinia_grand', area: 'Mount Lavinia & Ratmalana', name: 'Mount Lavinia Grand Masjid (Watarappala Fakhira)', address: 'Mosque Lane, off Watarappala Road, Mount Lavinia', iqamah: BIG },
    { id: 'dehiwala_zainab', area: 'Mount Lavinia & Ratmalana', name: 'Zainab Jumma Masjid', address: '24 Samagi Mawatha, Mount Lavinia', iqamah: DEF },
    { id: 'mt_lavinia_lillian_noor', area: 'Mount Lavinia & Ratmalana', name: 'Al-Masjidun Noor (Lillian Avenue)', address: 'Lillian Avenue, Mount Lavinia', iqamah: DEF },
    { id: 'mt_lavinia_kandawala', area: 'Mount Lavinia & Ratmalana', name: 'Kandawala Jumma Masjid', address: '94/96 Kandawala Road, Mount Lavinia', iqamah: DEF },
    { id: 'mt_lavinia_badovita', area: 'Mount Lavinia & Ratmalana', name: 'Badovita Masjid', address: 'First Stage, Badovita, Mount Lavinia', iqamah: DEF },
    { id: 'ratmalana_jummah', area: 'Mount Lavinia & Ratmalana', name: 'Ratmalana Jumma Masjid', address: '1st Lane, Ratmalana', iqamah: DEF },
    { id: 'ratmalana_attidiya_hiba', area: 'Mount Lavinia & Ratmalana', name: 'Masjidul Hiba (Attidiya)', address: 'Attidiya, Ratmalana', iqamah: DEF },

    // Kolonnawa, Wellampitiya & Gothatuwa
    { id: 'kolonnawa_jummah', area: 'Kolonnawa & Wellampitiya', name: 'Kolonnawa Jumma Mosque', address: '151 Kolonnawa Road / Nagahamulla Lane, Kolonnawa', iqamah: BIG },
    { id: 'wellampitiya_darul_salam', area: 'Kolonnawa & Wellampitiya', name: 'Masjidul Darul Salam (Zaras Garden)', address: 'Zaras Garden, Megoda Kolonnawa, Wellampitiya', iqamah: DEF },
    { id: 'wellampitiya_rahman', area: 'Kolonnawa & Wellampitiya', name: 'Al-Masjidur Rahman (Megoda Kolonnawa)', address: 'Paswana Road, Megoda Kolonnawa, Wellampitiya', iqamah: DEF },
    { id: 'kohilawatte_jummah', area: 'Kolonnawa & Wellampitiya', name: 'Kohilawatte Jumma Mosque', address: '63/17 Ambatale Road, Kohilawatte, Wellampitiya', iqamah: DEF },
    { id: 'wellampitiya_safa', area: 'Kolonnawa & Wellampitiya', name: 'Masjidus Safa Jumma Mosque', address: 'Avissawella Road, Wellampitiya', iqamah: DEF },
    { id: 'wellampitiya_aboo_bakr', area: 'Kolonnawa & Wellampitiya', name: 'Masjid Aboo Bakr', address: 'Megoda Kolonnawa, Wellampitiya', iqamah: DEF },
    { id: 'wellampitiya_adnan', area: 'Kolonnawa & Wellampitiya', name: 'Adnan Jumma Masjid', address: 'Brandiyawatta, Wellampitiya', iqamah: DEF },
    { id: 'wellampitiya_nooraniya', area: 'Kolonnawa & Wellampitiya', name: 'Al-Nooraniya Jumma Masjid', address: 'Kokamulla, Megoda Kolonnawa Rd, Wellampitiya', iqamah: DEF },
    { id: 'wellampitiya_polwatta_noor', area: 'Kolonnawa & Wellampitiya', name: 'Masjidun Noor Jumuʿah Masjid (Polwatta)', address: 'Polwatta, Wellampitiya', iqamah: DEF },
    { id: 'wellampitiya_ammar', area: 'Kolonnawa & Wellampitiya', name: 'Masjid Ammar ibn Yāsir', address: 'Gothami Lane, Welewatta, Wellampitiya', iqamah: DEF },
    { id: 'gothatuwa_jabbar', area: 'Kolonnawa & Wellampitiya', name: 'Masjidul Jabbār (Gothatuwa Jumma Mosque)', address: 'Gothatuwa New Town', iqamah: DEF },

    // Rajagiriya, Nawala, Battaramulla, Maharagama & Moratuwa
    { id: 'nawala_jummah', area: 'Rajagiriya, Nawala & Kotte', name: 'Nooraniya Jumma Masjid (Nawala / Rajagiriya)', address: '163 Mosque Lane, Nawala Road, Rajagiriya', iqamah: DEF },
    { id: 'nawala_jinadasa', area: 'Rajagiriya, Nawala & Kotte', name: 'Rajagiriya / Nawala Jumma Masjid', address: 'Jinadasa Niyathapala Mawatha, Nawala', iqamah: DEF },
    { id: 'battaramulla_jummah', area: 'Battaramulla & Suburbs', name: 'Battaramulla Jumma Masjid', address: 'Pannipitiya / Kanatte Road, Battaramulla', iqamah: DEF },
    { id: 'jayawadanagama_jummah', area: 'Battaramulla & Suburbs', name: 'Jayawadanagama Jumma Masjid', address: 'Wickramasinghapura Road, Battaramulla', iqamah: DEF },
    { id: 'maharagama_pamunuwa', area: 'Maharagama & Moratuwa', name: 'Pamunuwa Jumma Mosque', address: 'Pamunuwa Road, Maharagama', iqamah: DEF },
    { id: 'maharagama_azhariya', area: 'Maharagama & Moratuwa', name: 'Masjidul Azhariya (Maharagama Jumma Masjid)', address: 'Azhar Place, Maharagama South', iqamah: DEF },
    { id: 'maharagama_nooraniya', area: 'Maharagama & Moratuwa', name: 'Al-Nooraniya Mosque (Pamunuwa)', address: 'Off Pamunuwa Road, Maharagama', iqamah: DEF },
    { id: 'moratuwa_hasanath', area: 'Maharagama & Moratuwa', name: 'Al-Masjidul Hasanath Jumma Mosque', address: 'Mosque Lane, Modera, Moratuwa', iqamah: DEF },
    { id: 'moratuwa_soysapura', area: 'Maharagama & Moratuwa', name: 'Soysapura Mosque', address: 'Soysapura Housing Scheme, Moratuwa', iqamah: DEF },
    { id: 'moratuwella_north', area: 'Maharagama & Moratuwa', name: 'Moratuwella North Jumma Mosque', address: 'Moratuwella, Moratuwa', iqamah: DEF },
    { id: 'homagama_jummah', area: 'Colombo Suburbs · Homagama & Kaduwela', name: 'Homagama Jumma Masjid', address: 'High Level Road, Homagama', iqamah: DEF },
    { id: 'avissawella_jummah', area: 'Colombo Suburbs · Homagama & Kaduwela', name: 'Avissawella Grand Jumma Mosque', address: 'Main Street, Avissawella', iqamah: DEF },
    { id: 'kaduwela_jummah', area: 'Colombo Suburbs · Homagama & Kaduwela', name: 'Kaduwela Jumma Masjid', address: 'New Kandy Road, Kaduwela', iqamah: DEF },
    { id: 'malabe_jummah', area: 'Colombo Suburbs · Homagama & Kaduwela', name: 'Malabe Masjidun Noor', address: 'Kaduwela Road, Malabe', iqamah: DEF },
    { id: 'piliyandala_jummah', area: 'Colombo Suburbs · Homagama & Kaduwela', name: 'Piliyandala Jumma Masjid', address: 'Horana Road, Piliyandala', iqamah: DEF },

    // =========================================================================
    // GAMPAHA DISTRICT (Western Province)
    // =========================================================================
    { id: 'negombo_grand', area: 'Gampaha · Negombo', name: 'Negombo Grand Mosque (Periyamulla Jumma Masjid)', address: 'Jumma Masjid Road, Periyamulla, Negombo', iqamah: BIG },
    { id: 'negombo_udayar', area: 'Gampaha · Negombo', name: 'Udayar Thoppuwa Jumma Mosque', address: 'Udayar Thoppuwa, Negombo', iqamah: DEF },
    { id: 'negombo_poruthota', area: 'Gampaha · Negombo', name: 'Poruthota Jumma Masjid', address: 'Poruthota, Kochchikade, Negombo', iqamah: DEF },
    { id: 'negombo_kattuwa', area: 'Gampaha · Negombo', name: 'Kattuwa Muhiyadeen Jumma Masjid', address: 'Kattuwa, Negombo', iqamah: DEF },
    { id: 'wattala_jummah', area: 'Gampaha · Wattala & Mabole', name: 'Wattala Grand Jumma Masjid', address: 'Negombo Road, Wattala', iqamah: BIG },
    { id: 'wattala_akbartown', area: 'Gampaha · Wattala & Mabole', name: 'Akbartown Jumma Mosque', address: 'Akbar Town, Wattala', iqamah: BIG },
    { id: 'mabole_grand', area: 'Gampaha · Wattala & Mabole', name: 'Mabole Grand Jumma Masjid', address: 'Negombo Road, Mabole, Wattala', iqamah: BIG },
    { id: 'hendala_jummah', area: 'Gampaha · Wattala & Mabole', name: 'Hendala Jumma Masjid', address: 'Alwis Town, Hendala, Wattala', iqamah: DEF },
    { id: 'hunupitiya_jummah', area: 'Gampaha · Wattala & Mabole', name: 'Hunupitiya Jumma Masjid', address: 'Hunupitiya, Wattala', iqamah: DEF },
    { id: 'malwana_rakshapana', area: 'Gampaha · Malwana & Biyagama', name: 'Rakshapana Jumma Mosque (Malwana)', address: 'Rakshapana, Malwana', iqamah: BIG },
    { id: 'malwana_grand', area: 'Gampaha · Malwana & Biyagama', name: 'Malwana Grand Jumma Masjid', address: 'Main Street, Malwana', iqamah: BIG },
    { id: 'malwana_ul_ahad', area: 'Gampaha · Malwana & Biyagama', name: 'Malwana Town Masjidul Rahma', address: 'Biyagama Road, Malwana', iqamah: DEF },
    { id: 'kalagedihena_rawla', area: 'Gampaha · Nittambuwa & Thihariya', name: 'Al-Masjidul Rawla Jumma Mosque', address: 'Kandy Road, Kalagedihena', iqamah: BIG },
    { id: 'thihariya_grand', area: 'Gampaha · Nittambuwa & Thihariya', name: 'Thihariya Grand Jumma Masjid', address: 'Kandy Road, Thihariya, Kalagedihena', iqamah: BIG },
    { id: 'thihariya_ameeniya', area: 'Gampaha · Nittambuwa & Thihariya', name: 'Masjidul Ameeniya Jumma Masjid (Thihariya North)', address: 'Thihariya North, Attanagalla', iqamah: DEF },
    { id: 'nittambuwa_jummah', area: 'Gampaha · Nittambuwa & Thihariya', name: 'Nittambuwa Jumma Masjid', address: 'Kandy Road, Nittambuwa', iqamah: DEF },
    { id: 'minuwangoda_jummah', area: 'Gampaha · Minuwangoda & Kelaniya', name: 'Minuwangoda Muslim Jumma Mosque', address: 'Colombo Road, Minuwangoda', iqamah: BIG },
    { id: 'gampaha_town_jummah', area: 'Gampaha · Minuwangoda & Kelaniya', name: 'Gampaha Town Jumma Masjid', address: 'Gampaha Town', iqamah: DEF },
    { id: 'kelaniya_peliyagoda', area: 'Gampaha · Minuwangoda & Kelaniya', name: 'Peliyagoda Jumma Masjid', address: 'Negombo Road, Peliyagoda, Kelaniya', iqamah: DEF },
    { id: 'kadawatha_jummah', area: 'Gampaha · Minuwangoda & Kelaniya', name: 'Kadawatha Jumma Masjid', address: 'Kandy Road, Kadawatha', iqamah: DEF },
    { id: 'ja_ela_jummah', area: 'Gampaha · Minuwangoda & Kelaniya', name: 'Ja-Ela Town Jumma Masjid', address: 'Negombo Road, Ja-Ela', iqamah: DEF },

    // =========================================================================
    // KALUTARA DISTRICT (Western Province)
    // =========================================================================
    { id: 'beruwala_abrar', area: 'Kalutara · Beruwala', name: 'Masjid al-Abrar (Maradana Grand Mosque, 920 CE)', address: 'Maradana, Beruwala (Oldest Mosque in Sri Lanka)', iqamah: BIG },
    { id: 'beruwala_kechchimalai', area: 'Kalutara · Beruwala', name: 'Kechchimalai Historic Mosque', address: 'Kechchimalai Point, Beruwala', iqamah: BIG },
    { id: 'beruwala_china_fort', area: 'Kalutara · Beruwala', name: 'China Fort (Cheenakotuwa) Grand Jumma Masjid', address: 'China Fort, Beruwala', iqamah: BIG },
    { id: 'beruwala_bukhari', area: 'Kalutara · Beruwala', name: 'Masjidul Bukhari Jumma Mosque', address: 'Beruwala Town', iqamah: DEF },
    { id: 'beruwala_mahagoda', area: 'Kalutara · Beruwala', name: 'Mahagoda Zavia Jumma Masjid', address: 'Mahagoda, Beruwala', iqamah: BIG },
    { id: 'beruwala_naleemiya', area: 'Kalutara · Beruwala', name: 'Jamiah Naleemiah Jumma Masjid', address: 'Beruwala', iqamah: BIG },
    { id: 'beruwala_ahmed', area: 'Kalutara · Beruwala', name: 'Ahmed Masjid (Beruwala)', address: 'Beruwala', iqamah: DEF },
    { id: 'dharga_town_grand', area: 'Kalutara · Dharga Town & Aluthgama', name: 'Muhiyaddeen Grand Jumma Masjid (Dharga Town)', address: 'Main Street, Dharga Town, Aluthgama', iqamah: BIG },
    { id: 'dharga_town_meera', area: 'Kalutara · Dharga Town & Aluthgama', name: 'Meera Masjid (Zavia Road, Dharga Town)', address: 'Zavia Road, Dharga Town, Aluthgama', iqamah: DEF },
    { id: 'dharga_town_fath', area: 'Kalutara · Dharga Town & Aluthgama', name: 'Aanakola Masjid (Masjidul Fath)', address: 'Dharga Town, Aluthgama', iqamah: DEF },
    { id: 'dharga_town_darulhuda', area: 'Kalutara · Dharga Town & Aluthgama', name: 'Darul Huda Mosque (Dharga Town)', address: 'Dharga Town, Aluthgama', iqamah: DEF },
    { id: 'dharga_town_rahman', area: 'Kalutara · Dharga Town & Aluthgama', name: 'Masjidur Rahman Jumma Masjid', address: 'Dharga Town, Aluthgama', iqamah: DEF },
    { id: 'aluthgama_seenawatta', area: 'Kalutara · Dharga Town & Aluthgama', name: 'Seenawatta Jumma Masjid (Aluthgama)', address: 'Seenawatta, Aluthgama', iqamah: DEF },
    { id: 'aluthgama_jummah', area: 'Kalutara · Dharga Town & Aluthgama', name: 'Aluthgama Town Jumma Masjid', address: 'Galle Road, Aluthgama', iqamah: DEF },
    { id: 'panadura_jummah', area: 'Kalutara · Panadura & Kalutara', name: 'Panadura Grand Jumma Masjid', address: 'Galle Road, Panadura', iqamah: BIG },
    { id: 'panadura_gorakana', area: 'Kalutara · Panadura & Kalutara', name: 'Gorakana Jumma Masjid', address: 'Gorakana, Panadura', iqamah: DEF },
    { id: 'panadura_eluwila', area: 'Kalutara · Panadura & Kalutara', name: 'Eluwila Jumma Masjid', address: 'Eluwila, Panadura', iqamah: DEF },
    { id: 'kalutara_grand', area: 'Kalutara · Panadura & Kalutara', name: 'Kalutara South Grand Jumma Masjid', address: 'Galle Road, Kalutara South', iqamah: BIG },
    { id: 'kalutara_katukurunda', area: 'Kalutara · Panadura & Kalutara', name: 'Katukurunda Jumma Masjid', address: 'Katukurunda, Kalutara', iqamah: DEF },
    { id: 'maggona_jummah', area: 'Kalutara · Panadura & Kalutara', name: 'Maggona Grand Jumma Masjid', address: 'Galle Road, Maggona', iqamah: BIG },
    { id: 'horana_jummah', area: 'Kalutara · Panadura & Kalutara', name: 'Horana Town Jumma Masjid', address: 'Horana Town', iqamah: DEF },

    // =========================================================================
    // KANDY, MATALE & NUWARA ELIYA DISTRICTS (Central Province)
    // =========================================================================
    { id: 'kandy_meera_maccam', area: 'Kandy · City & Suburbs', name: 'Meera Maccam Grand Mosque', address: 'Anagarika Dharmapala Mw (near Kandy Lake), Kandy', iqamah: BIG },
    { id: 'kandy_hanafi_red', area: 'Kandy · City & Suburbs', name: 'Hanafi Red Mosque (Line Mosque)', address: 'E.L. Senanayake Veediya, Kandy', iqamah: BIG },
    { id: 'kandy_katukelle', area: 'Kandy · City & Suburbs', name: 'Katukelle Jumma Masjid', address: 'Peradeniya Road, Katukelle, Kandy', iqamah: BIG },
    { id: 'kandy_mahaiyawa', area: 'Kandy · City & Suburbs', name: 'Jamiul Khairath Jumma Masjid (Mahaiyawa Grand)', address: 'Mahaiyawa, Kandy', iqamah: BIG },
    { id: 'kandy_katugastota', area: 'Kandy · City & Suburbs', name: 'Katugastota Mohideen Jumma Mosque', address: 'Katugastota, Kandy', iqamah: BIG },
    { id: 'kandy_dangolla', area: 'Kandy · City & Suburbs', name: 'Dangolla Jumma Mosque', address: 'Dangolla, Peradeniya, Kandy', iqamah: DEF },
    { id: 'kandy_peradeniya_uni', area: 'Kandy · City & Suburbs', name: 'University of Peradeniya Masjid (Galaha)', address: 'Peradeniya, Kandy', iqamah: DEF },
    { id: 'kandy_gelioya', area: 'Kandy · City & Suburbs', name: 'Gelioya Town Jumma Masjid', address: 'Gampola Road, Gelioya, Kandy', iqamah: DEF },
    { id: 'kandy_digana', area: 'Kandy · City & Suburbs', name: 'Digana Town Jumma Masjid', address: 'Digana, Kandy', iqamah: DEF },
    { id: 'akurana_grand', area: 'Kandy · Akurana & Madawala', name: 'Akurana Grand Mosque', address: 'Grand Mosque Road, Akurana', iqamah: BIG },
    { id: 'akurana_7th_mile', area: 'Kandy · Akurana & Madawala', name: 'Akurana 7th Mile Post Jumma Mosque', address: 'A9 Highway, 7th Mile Post, Akurana', iqamah: BIG },
    { id: 'akurana_telumbugahawatte', area: 'Kandy · Akurana & Madawala', name: 'Telumbugahawatte Jumma Masjid', address: 'Akurana', iqamah: DEF },
    { id: 'akurana_meezan', area: 'Kandy · Akurana & Madawala', name: 'Al-Meezan Masjid (Akurana)', address: 'Akurana', iqamah: DEF },
    { id: 'akurana_kasawatta_huda', area: 'Kandy · Akurana & Madawala', name: 'Masjidul Huda Jumma Mosque (Kasawatta)', address: 'Kasawatta, Akurana', iqamah: DEF },
    { id: 'akurana_delgastenna', area: 'Kandy · Akurana & Madawala', name: 'Delgastenna Habeeb Jumma Masjid', address: 'Delgastenna, Akurana', iqamah: DEF },
    { id: 'akurana_kurugoda', area: 'Kandy · Akurana & Madawala', name: 'Kurugoda Jumma Mosque', address: 'Kurugoda, Akurana', iqamah: DEF },
    { id: 'udatalawinna_madige', area: 'Kandy · Akurana & Madawala', name: 'Udatalawinna Madige Jumma Mosque', address: 'Udatalawinna, Katugastota', iqamah: BIG },
    { id: 'madawala_bazaar', area: 'Kandy · Akurana & Madawala', name: 'Madawala Bazaar Grand Jumma Masjid', address: 'Madawala Bazaar, Kandy', iqamah: BIG },
    { id: 'gampola_kahatapitiya', area: 'Kandy · Gampola & Nawalapitiya', name: 'Kahatapitiya Historic Jumma Mosque', address: 'Kahatapitiya, Gampola', iqamah: BIG },
    { id: 'gampola_grand', area: 'Kandy · Gampola & Nawalapitiya', name: 'Gampola Town Grand Jumma Masjid', address: 'Kandy Road, Gampola', iqamah: BIG },
    { id: 'nawalapitiya_jummah', area: 'Kandy · Gampola & Nawalapitiya', name: 'Nawalapitiya Grand Jumma Masjid', address: 'Nawalapitiya Town', iqamah: DEF },
    { id: 'kadugannawa_jummah', area: 'Kandy · Gampola & Nawalapitiya', name: 'Kadugannawa Jumma Masjid', address: 'Colombo–Kandy Road, Kadugannawa', iqamah: DEF },
    { id: 'matale_gongawela', area: 'Matale District', name: 'Gongawela Grand Jumma Mosque', address: 'Gongawela, Matale', iqamah: BIG },
    { id: 'matale_town_grand', area: 'Matale District', name: 'Matale Town Jumma Masjid', address: 'Main Street, Matale', iqamah: BIG },
    { id: 'matale_ukuwela', area: 'Matale District', name: 'Ukuwela Jumma Masjid', address: 'Ukuwela, Matale', iqamah: DEF },
    { id: 'matale_dambulla', area: 'Matale District', name: 'Dambulla Town Jumma Masjid', address: 'Anuradhapura Road, Dambulla', iqamah: DEF },
    { id: 'nuwara_eliya_grand', area: 'Nuwara Eliya District', name: 'Nuwara Eliya Grand Jumma Masjid', address: 'New Bazaar Street, Nuwara Eliya', iqamah: BIG },
    { id: 'hatton_jummah', area: 'Nuwara Eliya District', name: 'Hatton Town Jumma Masjid', address: 'Dunbar Road, Hatton', iqamah: DEF },
    { id: 'talawakelle_jummah', area: 'Nuwara Eliya District', name: 'Talawakelle Jumma Masjid', address: 'Talawakelle Town', iqamah: DEF },
    { id: 'maskeliya_jummah', area: 'Nuwara Eliya District', name: 'Maskeliya Jumma Masjid', address: 'Maskeliya Town', iqamah: DEF },

    // =========================================================================
    // GALLE, MATARA & HAMBANTOTA DISTRICTS (Southern Province)
    // =========================================================================
    { id: 'galle_fort_meeran', area: 'Galle District', name: 'Meeran Jumma Mosque (Galle Fort)', address: 'Hospital Street, Galle Fort (UNESCO)', iqamah: BIG },
    { id: 'galle_china_garden', area: 'Galle District', name: 'China Garden (Katugoda) Grand Jumma Masjid', address: 'China Garden, Galle', iqamah: BIG },
    { id: 'galle_thalapitiya', area: 'Galle District', name: 'Thalapitiya Grand Jumma Masjid', address: 'Thalapitiya, Galle', iqamah: BIG },
    { id: 'galle_kongaha', area: 'Galle District', name: 'Kongaha Jumma Masjid', address: 'Galle Town', iqamah: DEF },
    { id: 'galle_gintota', area: 'Galle District', name: 'Gintota Muhiyiddeen Grand Jumma Mosque', address: 'Kurunduwatta, Galle Road, Gintota', iqamah: DEF },
    { id: 'galle_hirimbura_taqwa', area: 'Galle District', name: 'Ath-Thaqwa Jumma Masjid (Hirimbura Road)', address: 'Hirimbura Road, Galle', iqamah: DEF },
    { id: 'galle_hirimbura_jummah', area: 'Galle District', name: 'Hirimbura Jumma Mosque', address: 'Hirimbura, Galle', iqamah: DEF },
    { id: 'galle_milidduwa_noor', area: 'Galle District', name: 'Masjidun Noor Jumma Mosque (Milidduwa)', address: 'Milidduwa, Galle', iqamah: DEF },
    { id: 'galle_makuluwa', area: 'Galle District', name: 'Muhideen Jumma Masjid (Makuluwa)', address: 'Makuluwa, Galle', iqamah: DEF },
    { id: 'galle_ahangama', area: 'Galle District', name: 'Ahangama Jumma Masjid', address: 'Galle Road, Ahangama', iqamah: DEF },
    { id: 'matara_white_masjid', area: 'Matara District', name: 'Muhiyaddeen Jumma Masjid (Matara White Mosque)', address: 'Kotuwegoda, near Nilwala Bridge, Matara', iqamah: BIG },
    { id: 'matara_fort_jummah', area: 'Matara District', name: 'Matara Fort Jumma Masjid', address: 'Matara Fort', iqamah: DEF },
    { id: 'weligama_grand', area: 'Matara District', name: 'Weligama Muhiyaddeen Grand Mosque', address: 'Main Street, Weligama', iqamah: BIG },
    { id: 'weligama_kapparatota', area: 'Matara District', name: 'Kapparatota Jumma Masjid', address: 'Weligama', iqamah: DEF },
    { id: 'dickwella_yonakapura', area: 'Matara District', name: 'Yonakapura Grand Jumma Masjid (Dickwella)', address: 'Yonakapura, Dickwella', iqamah: BIG },
    { id: 'akuressa_jummah', area: 'Matara District', name: 'Akuressa Jumma Masjid', address: 'Akuressa, Matara', iqamah: DEF },
    { id: 'hambantota_grand', area: 'Hambantota District', name: 'Hambantota Grand Jumma Masjid', address: 'Main Street, Hambantota', iqamah: BIG },
    { id: 'tangalle_jummah', area: 'Hambantota District', name: 'Tangalle Jumma Masjid', address: 'Tangalle Town', iqamah: DEF },
    { id: 'ambalantota_jummah', area: 'Hambantota District', name: 'Ambalantota Jumma Masjid', address: 'Ambalantota', iqamah: DEF },
    { id: 'kirinda_jummah', area: 'Hambantota District', name: 'Kirinda Coastal Jumma Masjid', address: 'Kirinda, Tissamaharama', iqamah: DEF },

    // =========================================================================
    // AMPARA, BATTICALOA & TRINCOMALEE DISTRICTS (Eastern Province)
    // =========================================================================
    { id: 'kalmunai_grand', area: 'Ampara · Kalmunai & Sainthamaruthu', name: 'Kalmunai Muhiyiddeen Grand Jumma Masjid', address: 'Main Street, Kalmunai', iqamah: BIG },
    { id: 'sainthamaruthu_grand', area: 'Ampara · Kalmunai & Sainthamaruthu', name: 'Sainthamaruthu Grand Jumma Masjid', address: 'Main Street, Sainthamaruthu', iqamah: BIG },
    { id: 'sainthamaruthu_islah', area: 'Ampara · Kalmunai & Sainthamaruthu', name: 'Jamiul Islah Jumma Mosque (Sainthamaruthu 15)', address: 'Sainthamaruthu 15, Ampara', iqamah: DEF },
    { id: 'maruthamunai_kabeer', area: 'Ampara · Kalmunai & Sainthamaruthu', name: 'Masjidul Kabeer Grand Jumma Mosque', address: 'Maruthamunai, Kalmunai', iqamah: BIG },
    { id: 'nintavur_grand', area: 'Ampara · Nintavur, Sammanthurai & Akkaraipattu', name: 'Nintavur Grand Jumma Mosque', address: 'Main Street, Nintavur', iqamah: BIG },
    { id: 'sammanthurai_grand', area: 'Ampara · Nintavur, Sammanthurai & Akkaraipattu', name: 'Sammanthurai Grand Jumma Masjid', address: 'Sammanthurai Town', iqamah: BIG },
    { id: 'akkaraipattu_grand', area: 'Ampara · Nintavur, Sammanthurai & Akkaraipattu', name: 'Akkaraipattu Grand Jumma Mosque', address: 'Main Street, Akkaraipattu', iqamah: BIG },
    { id: 'akkaraipattu_kathiriya', area: 'Ampara · Nintavur, Sammanthurai & Akkaraipattu', name: 'Kathiriya Jumma Mosque (Akkaraipattu 14)', address: 'Akkaraipattu 14, Ampara', iqamah: DEF },
    { id: 'akkaraipattu_ahlus_sunnah', area: 'Ampara · Nintavur, Sammanthurai & Akkaraipattu', name: 'Ahlus Sunnah Jumma Mosque (Akkaraipattu 12)', address: 'Akkaraipattu 12, Ampara', iqamah: DEF },
    { id: 'akkaraipattu_pallikudiyiruppu', area: 'Ampara · Nintavur, Sammanthurai & Akkaraipattu', name: 'Pallikudiyiruppu Jumma Mosque', address: 'Pallikudiyiruppu 01, Akkaraipattu', iqamah: DEF },
    { id: 'addalaichenai_grand', area: 'Ampara · Nintavur, Sammanthurai & Akkaraipattu', name: 'Addalaichenai Grand Jumma Masjid', address: 'Addalaichenai', iqamah: BIG },
    { id: 'pottuvil_grand', area: 'Ampara · Nintavur, Sammanthurai & Akkaraipattu', name: 'Pottuvil Grand Jumma Masjid', address: 'Main Street, Pottuvil (near Arugam Bay)', iqamah: BIG },
    { id: 'oluwil_uni_masjid', area: 'Ampara · Nintavur, Sammanthurai & Akkaraipattu', name: 'South Eastern University Mosque (Oluvil)', address: 'Oluvil, Ampara', iqamah: DEF },
    { id: 'ampara_town_jummah', area: 'Ampara · Nintavur, Sammanthurai & Akkaraipattu', name: 'Ampara Town Jumma Masjid', address: 'Ampara Town', iqamah: DEF },
    { id: 'kattankudy_aqsa', area: 'Batticaloa · Kattankudy', name: 'Al-Aqsa Grand Jumma Masjid (Kattankudy)', address: 'Main Street, Kattankudy', iqamah: BIG },
    { id: 'kattankudy_meera', area: 'Batticaloa · Kattankudy', name: 'Grand Meera Jumma Mosque (Kattankudy)', address: 'Kattankudy', iqamah: BIG },
    { id: 'kattankudy_nooraniya', area: 'Batticaloa · Kattankudy', name: 'Nooraniya Jumma Masjid (Kattankudy)', address: 'Kattankudy', iqamah: BIG },
    { id: 'kattankudy_siharam', area: 'Batticaloa · Kattankudy', name: 'Siharam Jumma Mosque (Kattankudy)', address: 'Kattankudy', iqamah: DEF },
    { id: 'kattankudy_new', area: 'Batticaloa · Kattankudy', name: 'New Kattankudy Jumma Masjid', address: 'New Kattankudy', iqamah: DEF },
    { id: 'kattankudy_badr', area: 'Batticaloa · Kattankudy', name: 'Masjidul Badr Jumma Mosque', address: 'Kattankudy', iqamah: BIG },
    { id: 'kattankudy_palamunai', area: 'Batticaloa · Kattankudy', name: 'Palamunai Naduvodai Meera Jumma Masjid', address: 'Palamunai, Batticaloa', iqamah: DEF },
    { id: 'eravur_muhiyideen', area: 'Batticaloa · Eravur & Valaichenai', name: 'Eravur Muhiyideen Grand Jumma Mosque', address: 'Main Street, Eravur', iqamah: BIG },
    { id: 'oddamavadi_grand', area: 'Batticaloa · Eravur & Valaichenai', name: 'Oddamavadi Grand Jumma Mosque', address: 'Oddamavadi, Valaichenai', iqamah: BIG },
    { id: 'valaichenai_jummah', area: 'Batticaloa · Eravur & Valaichenai', name: 'Valaichenai Grand Jumma Masjid', address: 'Valaichenai', iqamah: BIG },
    { id: 'batticaloa_town_jummah', area: 'Batticaloa · Eravur & Valaichenai', name: 'Batticaloa Town Jumma Masjid', address: 'Batticaloa Town', iqamah: DEF },
    { id: 'trinco_grand', area: 'Trincomalee District', name: 'Trincomalee Grand Mosque', address: 'Grand Mosque Road, Trincomalee', iqamah: BIG },
    { id: 'trinco_muhiyideen', area: 'Trincomalee District', name: 'Trincomalee Muhiyideen Jumma Mosque', address: 'Central Road, Trincomalee', iqamah: BIG },
    { id: 'kinniya_grand', area: 'Trincomalee District', name: 'Kinniya Grand Jumma Mosque', address: 'Main Street, Kinniya', iqamah: BIG },
    { id: 'mutur_muhiyideen', area: 'Trincomalee District', name: 'Mutur Muhiyideen Grand Jumma Mosque', address: 'Main Street, Mutur', iqamah: BIG },
    { id: 'pulmoddai_ilahiya', area: 'Trincomalee District', name: 'Pulmoddai Masjidul Ilahiya Jumma Mosque', address: 'Pulmoddai, Trincomalee', iqamah: DEF },
    { id: 'kantale_jummah', area: 'Trincomalee District', name: 'Kantale Town Jumma Masjid', address: 'Kantale, Trincomalee', iqamah: DEF },
    { id: 'thoppur_grand', area: 'Trincomalee District', name: 'Thoppur Grand Jumma Masjid', address: 'Thoppur, Mutur', iqamah: DEF },

    // =========================================================================
    // KURUNEGALA & PUTTALAM DISTRICTS (North Western Province)
    // =========================================================================
    { id: 'kurunegala_grand', area: 'Kurunegala District', name: 'Kurunegala Grand Jumma Masjid', address: 'Colombo Road, Kurunegala Town', iqamah: BIG },
    { id: 'kurunegala_malay', area: 'Kurunegala District', name: 'Malay Jumma Mosque (Main Street Bazaar)', address: 'Main Street, Kurunegala', iqamah: BIG },
    { id: 'kurunegala_teliyagonna', area: 'Kurunegala District', name: 'Teliyagonna Grand Jumma Masjid', address: 'Kurunegala–Kandy Road, Teliyagonna', iqamah: BIG },
    { id: 'kurunegala_malkaduwawa', area: 'Kurunegala District', name: 'Muhammedya Jumma Mosque (Malkaduwawa)', address: 'Malkaduwawa North, Kurunegala', iqamah: DEF },
    { id: 'kurunegala_kuliyapitiya', area: 'Kurunegala District', name: 'Kuliyapitiya Grand Jumma Masjid', address: 'Kuliyapitiya Town', iqamah: DEF },
    { id: 'kurunegala_narammala', area: 'Kurunegala District', name: 'Narammala Jumma Masjid', address: 'Narammala', iqamah: DEF },
    { id: 'kurunegala_ibbagamuwa', area: 'Kurunegala District', name: 'Ibbagamuwa Jumma Masjid', address: 'Dambulla Road, Ibbagamuwa', iqamah: DEF },
    { id: 'kurunegala_maho', area: 'Kurunegala District', name: 'Maho Town Jumma Masjid', address: 'Maho, Kurunegala', iqamah: DEF },
    { id: 'kurunegala_wariyapola', area: 'Kurunegala District', name: 'Wariyapola Jumma Masjid', address: 'Wariyapola, Kurunegala', iqamah: DEF },
    { id: 'kurunegala_polgahawela', area: 'Kurunegala District', name: 'Polgahawela Jumma Masjid', address: 'Polgahawela', iqamah: DEF },
    { id: 'puttalam_grand', area: 'Puttalam District', name: 'Puttalam Grand Mosque (Town Jumma Masjid)', address: 'Puttalam Town', iqamah: BIG },
    { id: 'puttalam_kottantivu', area: 'Puttalam District', name: 'Mohideen Jumma Mosque (Kottantivu)', address: 'Kottantivu, Puttalam', iqamah: DEF },
    { id: 'kalpitiya_grand', area: 'Puttalam District', name: 'Kalpitiya Grand Jumma Masjid', address: 'Kalpitiya Town', iqamah: BIG },
    { id: 'chilaw_grand', area: 'Puttalam District', name: 'Chilaw Grand Jumma Masjid', address: 'Chilaw Town', iqamah: BIG },
    { id: 'madampe_jummah', area: 'Puttalam District', name: 'Madampe Jumma Masjid', address: 'Madampe, Puttalam', iqamah: DEF },
    { id: 'nattandiya_jummah', area: 'Puttalam District', name: 'Nattandiya Jumma Masjid', address: 'Nattandiya, Puttalam', iqamah: DEF },
    { id: 'mundel_jummah', area: 'Puttalam District', name: 'Mundel Jumma Masjid', address: 'Mundel, Puttalam', iqamah: DEF },
    { id: 'marawila_jummah', area: 'Puttalam District', name: 'Marawila Jumma Masjid', address: 'Marawila, Puttalam', iqamah: DEF },

    // =========================================================================
    // KEGALLE & RATNAPURA DISTRICTS (Sabaragamuwa Province)
    // =========================================================================
    { id: 'mawanella_jennah', area: 'Kegalle · Mawanella & Danagama', name: 'Masjidul Jannah (Masjid Jennah) Jumma Mosque', address: 'Mahawatta, Rambukkana–Mawanella Road, Mawanella', iqamah: BIG },
    { id: 'danagama_hakam', area: 'Kegalle · Mawanella & Danagama', name: 'Masjidhul Hakam Jumuah Masjid (Danagama Mosque)', address: 'Danagama, Mawanella', iqamah: BIG },
    { id: 'mawanella_hudha', area: 'Kegalle · Mawanella & Danagama', name: 'Masjidhul Hudha Jumma Masjid (Zahira Road)', address: 'Zahira Road / Hinguloya, Mawanella', iqamah: BIG },
    { id: 'mawanella_grand', area: 'Kegalle · Mawanella & Danagama', name: 'Mawanella Town Grand Jumma Masjid', address: 'Colombo–Kandy Road, Mawanella', iqamah: BIG },
    { id: 'mawanella_hameedia', area: 'Kegalle · Mawanella & Danagama', name: 'Hameedia Jumma Masjid', address: 'Mawanella Town', iqamah: DEF },
    { id: 'mawanella_fowzan', area: 'Kegalle · Mawanella & Danagama', name: 'Al-Fowzan Jummah Masjid', address: 'Hondenigoda Road, Mawanella', iqamah: DEF },
    { id: 'mawanella_sharafiya', area: 'Kegalle · Mawanella & Danagama', name: 'Sharafiya Masjid', address: 'Mawanella Town', iqamah: DEF },
    { id: 'mawanella_salam', area: 'Kegalle · Mawanella & Danagama', name: 'Masjidus Salam (8th Lane)', address: '8th Lane, Mawanella', iqamah: DEF },
    { id: 'mawanella_aksa', area: 'Kegalle · Mawanella & Danagama', name: 'Masjidul Aqsa (Muruthawala Road)', address: 'Muruthawala Road, Mawanella', iqamah: DEF },
    { id: 'mawanella_kiringadeniya', area: 'Kegalle · Mawanella & Danagama', name: 'Masjidun Noor Jumma Mosque (Kiringadeniya)', address: 'Kiringadeniya, Mawanella', iqamah: DEF },
    { id: 'mawanella_dewanagala_abrar', area: 'Kegalle · Mawanella & Danagama', name: 'Masjidul Abrar Jumma Mosque (Dewanagala)', address: 'Uyanwatte, Dewanagala, Mawanella', iqamah: DEF },
    { id: 'mawanella_town_thakkiya', area: 'Kegalle · Mawanella & Danagama', name: 'Mawanella Town Thakkiya', address: 'Mawanella Town', iqamah: DEF },
    { id: 'mawanella_ishda', area: 'Kegalle · Mawanella & Danagama', name: 'Ishda Islamic Center Masjid', address: 'Courts Road, Mawanella', iqamah: DEF },
    { id: 'mawanella_hingula', area: 'Kegalle · Mawanella & Danagama', name: 'Hingula Jumma Masjid', address: 'Hingula, Mawanella', iqamah: DEF },
    { id: 'hemmathagama_grand', area: 'Kegalle · Hemmathagama & Aranayake', name: 'Hemmathagama Grand Mosque', address: 'Ginihappitiya West, Hemmathagama', iqamah: BIG },
    { id: 'hemmathagama_town', area: 'Kegalle · Hemmathagama & Aranayake', name: 'Hemmathagama Town Masjid', address: 'Ginihappitiya East, Hemmathagama', iqamah: DEF },
    { id: 'hemmathagama_rasheed', area: 'Kegalle · Hemmathagama & Aranayake', name: 'Rasheed Town Masjid', address: 'Hemmathagama', iqamah: DEF },
    { id: 'aranayake_mawathagoda', area: 'Kegalle · Hemmathagama & Aranayake', name: 'Mawathagoda Jumma Mosque', address: 'Aranayake, Kegalle', iqamah: DEF },
    { id: 'thalgaspitiya_jummah', area: 'Kegalle · Hemmathagama & Aranayake', name: 'Thalgaspitiya Jumma Mosque', address: 'Thalgaspitiya, Aranayake', iqamah: DEF },
    { id: 'kegalle_muhiyideen', area: 'Kegalle District', name: 'Muhiyideen Jumma Mosque (Kegalle Town)', address: 'Main Street, Kegalle', iqamah: BIG },
    { id: 'warakapola_grand', area: 'Kegalle District', name: 'Warakapola Grand Jumma Mosque', address: 'Colombo–Kandy Road, Warakapola', iqamah: BIG },
    { id: 'rambukkana_jummah', area: 'Kegalle District', name: 'Rambukkana Jumma Masjid', address: 'Rambukkana, Kegalle', iqamah: DEF },
    { id: 'ruwanwella_jummah', area: 'Kegalle District', name: 'Ruwanwella Jumma Masjid', address: 'Ruwanwella, Kegalle', iqamah: DEF },
    { id: 'ratnapura_grand', area: 'Ratnapura District', name: 'Ratnapura Grand Jumma Masjid', address: 'Main Street, Ratnapura', iqamah: BIG },
    { id: 'balangoda_grand', area: 'Ratnapura District', name: 'Balangoda Grand Jumma Masjid', address: 'Balangoda Town', iqamah: BIG },
    { id: 'pelmadulla_jummah', area: 'Ratnapura District', name: 'Pelmadulla Jumma Masjid', address: 'Pelmadulla, Ratnapura', iqamah: DEF },
    { id: 'kahawatta_jummah', area: 'Ratnapura District', name: 'Kahawatta Jumma Masjid', address: 'Kahawatta, Ratnapura', iqamah: DEF },
    { id: 'rakwana_jummah', area: 'Ratnapura District', name: 'Rakwana Jumma Masjid', address: 'Rakwana, Ratnapura', iqamah: DEF },
    { id: 'embilipitiya_jummah', area: 'Ratnapura District', name: 'Embilipitiya Jumma Masjid', address: 'Embilipitiya', iqamah: DEF },

    // =========================================================================
    // ANURADHAPURA & POLONNARUWA DISTRICTS (North Central Province)
    // =========================================================================
    { id: 'anuradhapura_grand', area: 'Anuradhapura District', name: 'Anuradhapura Grand Jumma Mosque', address: 'Anuradhapura New Town', iqamah: BIG },
    { id: 'kekirawa_jummah', area: 'Anuradhapura District', name: 'Kekirawa Grand Jumma Mosque', address: 'Kekirawa Town', iqamah: BIG },
    { id: 'paththawa_mohiyadeen', area: 'Anuradhapura District', name: 'Mohiyadeen Jumma Mosque (Paththawa)', address: 'Paththawa, Anuradhapura', iqamah: DEF },
    { id: 'medawachchiya_jummah', area: 'Anuradhapura District', name: 'Medawachchiya Jumma Masjid', address: 'Medawachchiya', iqamah: DEF },
    { id: 'horowpathana_jummah', area: 'Anuradhapura District', name: 'Horowpathana Jumma Masjid', address: 'Horowpathana, Anuradhapura', iqamah: DEF },
    { id: 'kahatagasdigiliya_jummah', area: 'Anuradhapura District', name: 'Kahatagasdigiliya Jumma Masjid', address: 'Kahatagasdigiliya', iqamah: DEF },
    { id: 'kaduruwela_grand', area: 'Polonnaruwa District', name: 'Kaduruwela Muslim Grand Jumma Mosque', address: 'Kaduruwela, Polonnaruwa', iqamah: BIG },
    { id: 'onegama_meera', area: 'Polonnaruwa District', name: 'Meera Sahib Andavar Mosque (Onegama)', address: 'Onegama, Polonnaruwa', iqamah: DEF },
    { id: 'kattuwanwila_grand', area: 'Polonnaruwa District', name: 'Kattuwanwila Grand Mosque', address: 'Kattuwanwila, Polonnaruwa', iqamah: DEF },
    { id: 'sungawila_jummah', area: 'Polonnaruwa District', name: 'Sungawila Jumma Masjid', address: 'Sungawila, Polonnaruwa', iqamah: DEF },
    { id: 'welikanda_jummah', area: 'Polonnaruwa District', name: 'Welikanda Jumma Masjid', address: 'Welikanda, Polonnaruwa', iqamah: DEF },

    // =========================================================================
    // BADULLA & MONARAGALA DISTRICTS (Uva Province)
    // =========================================================================
    { id: 'badulla_grand', area: 'Badulla District', name: 'Badulla Town Grand Jumma Mosque', address: 'Lower Street, Badulla', iqamah: BIG },
    { id: 'badulla_badulupitiya', area: 'Badulla District', name: 'Badulupitiya Jumma Mosque', address: 'Badulupitiya, Badulla', iqamah: DEF },
    { id: 'bandarawela_grand', area: 'Badulla District', name: 'Bandarawela Grand Jumma Mosque', address: 'Main Street, Bandarawela', iqamah: BIG },
    { id: 'welimada_grand', area: 'Badulla District', name: 'Welimada Grand Jumma Masjid', address: 'Welimada Town', iqamah: BIG },
    { id: 'passara_jummah', area: 'Badulla District', name: 'Passara Jumma Mosque', address: 'Passara, Badulla', iqamah: DEF },
    { id: 'haputale_jummah', area: 'Badulla District', name: 'Haputale Jumma Masjid', address: 'Haputale, Badulla', iqamah: DEF },
    { id: 'hali_ela_jummah', area: 'Badulla District', name: 'Hali-Ela Jumma Masjid', address: 'Hali-Ela, Badulla', iqamah: DEF },
    { id: 'monaragala_jummah', area: 'Monaragala District', name: 'Monaragala Town Jumma Masjid', address: 'Monaragala Town', iqamah: DEF },
    { id: 'wellawaya_jummah', area: 'Monaragala District', name: 'Wellawaya Jumma Masjid', address: 'Wellawaya, Monaragala', iqamah: DEF },
    { id: 'bibile_jummah', area: 'Monaragala District', name: 'Bibile Jumma Masjid', address: 'Bibile, Monaragala', iqamah: DEF },

    // =========================================================================
    // MANNAR, JAFFNA, VAVUNIYA, KILINOCHCHI & MULLAITIVU (Northern Province)
    // =========================================================================
    { id: 'mannar_grand', area: 'Mannar District', name: 'Mannar Grand Jumma Mosque', address: 'Mannar Town', iqamah: BIG },
    { id: 'mannar_erukkalampiddy', area: 'Mannar District', name: 'Erukkalampiddy Grand Jumma Masjid', address: 'Erukkalampiddy, Mannar', iqamah: BIG },
    { id: 'mannar_musali', area: 'Mannar District', name: 'Musali Jumma Masjid', address: 'Musali, Mannar', iqamah: DEF },
    { id: 'jaffna_grand', area: 'Jaffna District', name: 'Jaffna Grand Mosque', address: 'Manipay Road, Moor Street, Jaffna', iqamah: BIG },
    { id: 'jaffna_osmania', area: 'Jaffna District', name: 'Osmania Jumma Mosque (Jaffna)', address: 'Jaffna Town', iqamah: BIG },
    { id: 'jaffna_nainativu', area: 'Jaffna District', name: 'Nainativu Jumma Masjid', address: 'Nainativu, Jaffna', iqamah: DEF },
    { id: 'vavuniya_grand', area: 'Vavuniya, Kilinochchi & Mullaitivu', name: 'Vavuniya Grand Jumma Masjid', address: 'Vavuniya Town', iqamah: BIG },
    { id: 'kilinochchi_jummah', area: 'Vavuniya, Kilinochchi & Mullaitivu', name: 'Kilinochchi Town Jumma Masjid', address: 'A9 Road, Kilinochchi', iqamah: DEF },
    { id: 'mullaitivu_neeraviyadi', area: 'Vavuniya, Kilinochchi & Mullaitivu', name: 'Mullaitivu Town Jumma Masjid', address: 'Mullaitivu', iqamah: DEF },
  ];

  function getRegion(m) {
    if (!m || m.id === 'custom') return 'Custom';
    const a = String(m.area || '');
    if (a.startsWith('Colombo') || a.startsWith('Dehiwala') || a.startsWith('Mount Lavinia') || a.startsWith('Kolonnawa') || a.startsWith('Rajagiriya') || a.startsWith('Battaramulla') || a.startsWith('Maharagama')) return 'Colombo';
    if (a.startsWith('Gampaha')) return 'Gampaha';
    if (a.startsWith('Kalutara')) return 'Kalutara';
    if (a.startsWith('Kandy')) return 'Kandy';
    if (a.startsWith('Matale')) return 'Matale';
    if (a.startsWith('Nuwara Eliya')) return 'Nuwara Eliya';
    if (a.startsWith('Galle')) return 'Galle';
    if (a.startsWith('Matara')) return 'Matara';
    if (a.startsWith('Hambantota')) return 'Hambantota';
    if (a.startsWith('Ampara')) return 'Ampara';
    if (a.startsWith('Batticaloa')) return 'Batticaloa';
    if (a.startsWith('Trincomalee')) return 'Trincomalee';
    if (a.startsWith('Kurunegala')) return 'Kurunegala';
    if (a.startsWith('Puttalam')) return 'Puttalam';
    if (a.startsWith('Kegalle')) return 'Kegalle';
    if (a.startsWith('Ratnapura')) return 'Ratnapura';
    if (a.startsWith('Anuradhapura')) return 'Anuradhapura';
    if (a.startsWith('Polonnaruwa')) return 'Polonnaruwa';
    if (a.startsWith('Badulla')) return 'Badulla';
    if (a.startsWith('Monaragala')) return 'Monaragala';
    if (a.startsWith('Mannar')) return 'Mannar';
    if (a.startsWith('Jaffna')) return 'Jaffna';
    return 'Northern';
  }

  window.MizanMasjids = {
    LIST: COLOMBO_MASJIDS,
    getRegion,
    getRegions() {
      const seen = new Set();
      const out = [];
      for (const m of COLOMBO_MASJIDS) {
        if (m.id === 'custom') continue;
        const r = getRegion(m);
        if (!seen.has(r)) { seen.add(r); out.push(r); }
      }
      return out;
    },
    getById(id) {
      return COLOMBO_MASJIDS.find(m => m.id === id) || COLOMBO_MASJIDS[0];
    },
  };
})();
