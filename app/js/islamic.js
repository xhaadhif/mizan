// Mizan — Shāfiʿī Jurisprudence Definitions, ACJU Sri Lanka Prayer Times & Hijri Calendar Engine
(function () {
  'use strict';

  const FARD_PRAYERS = [
    { id: 'fajr', name: 'Fajr', arabic: 'الفَجْر', rakahs: 2, acjuIdx: 0 },
    { id: 'dhuhr', name: 'Ẓuhr', arabic: 'الظُّهْر', fridayName: 'Jumuʿah', fridayArabic: 'الجُمُعَة', rakahs: 4, fridayRakahs: 2, acjuIdx: 2 },
    { id: 'asr', name: 'ʿAṣr', arabic: 'العَصْر', rakahs: 4, acjuIdx: 3 },
    { id: 'maghrib', name: 'Maghrib', arabic: 'المَغْرِب', rakahs: 3, acjuIdx: 4 },
    { id: 'isha', name: 'ʿIshāʾ', arabic: 'العِشَاء', rakahs: 4, acjuIdx: 5 },
  ];

  // Official Shāfiʿī Muʿtamad Rawātib Breakdown:
  // 10 Muʾakkadah (Emphasized) + Ghayr Muʾakkadah (Additional Recommended)
  const SHAFI_RAWATIB = [
    { id: 'fajr_pre', prayer: 'fajr', timing: 'before', label: '2 before Fajr', short: '2 Pre', rakahs: 2, emphasis: 'muakkadah', note: 'Most emphasized Sunnah in the Shāfiʿī madhhab' },
    { id: 'dhuhr_pre_m', prayer: 'dhuhr', timing: 'before', label: '2 before Ẓuhr', short: '2 Pre', rakahs: 2, emphasis: 'muakkadah' },
    { id: 'dhuhr_pre_g', prayer: 'dhuhr', timing: 'before', label: '+2 extra before Ẓuhr', short: '+2 Pre', rakahs: 2, emphasis: 'ghayr' },
    { id: 'dhuhr_post_m', prayer: 'dhuhr', timing: 'after', label: '2 after Ẓuhr', short: '2 Post', rakahs: 2, emphasis: 'muakkadah' },
    { id: 'dhuhr_post_g', prayer: 'dhuhr', timing: 'after', label: '+2 extra after Ẓuhr', short: '+2 Post', rakahs: 2, emphasis: 'ghayr' },
    { id: 'asr_pre_g', prayer: 'asr', timing: 'before', label: '4 before ʿAṣr (2+2)', short: '4 Pre', rakahs: 4, emphasis: 'ghayr' },
    { id: 'maghrib_pre_g', prayer: 'maghrib', timing: 'before', label: '2 before Maghrib', short: '2 Pre', rakahs: 2, emphasis: 'ghayr' },
    { id: 'maghrib_post_m', prayer: 'maghrib', timing: 'after', label: '2 after Maghrib', short: '2 Post', rakahs: 2, emphasis: 'muakkadah' },
    { id: 'isha_pre_g', prayer: 'isha', timing: 'before', label: '2 before ʿIshāʾ', short: '2 Pre', rakahs: 2, emphasis: 'ghayr' },
    { id: 'isha_post_m', prayer: 'isha', timing: 'after', label: '2 after ʿIshāʾ', short: '2 Post', rakahs: 2, emphasis: 'muakkadah' },
  ];

  const INDEPENDENT_NAFL = [
    { id: 'witr', name: 'Witr', arabic: 'الوِتْر', defaultRakahs: 3, min: 1, max: 11, step: 2, emphasis: 'Highly Emphasized', desc: 'Closes the night prayers (1, 3, or odd rakʿahs)' },
    { id: 'duha', name: 'Ṣalāt al-Ḍuḥā', arabic: 'الضُّحَى', defaultRakahs: 2, min: 2, max: 8, step: 2, emphasis: 'Sunnah Muʾakkadah', desc: 'Forenoon prayer (Sunrise +15m until before Ẓuhr)' },
    { id: 'tahajjud', name: 'Tahajjud · Qiyām', arabic: 'التَّهَجُّد', defaultRakahs: 2, min: 2, max: 12, step: 2, emphasis: 'Sunnah', desc: 'Night vigil performed after sleeping' },
    { id: 'tahiyyat', name: 'Taḥiyyat al-Masjid', arabic: 'تَحِيَّةُ المَسْجِد', defaultRakahs: 2, min: 2, max: 6, step: 2, emphasis: 'Sunnah Muʾakkadah', desc: '2 rakʿahs upon entering the masjid (Sunnah Muʾakkadah)' },
  ];

  const PRAYER_STATUSES = [
    { id: 'jamaah', label: 'Jamāʿah', short: 'Jamāʿah', icon: 'status_jamaah', desc: 'Prayed in congregation (27× reward)' },
    { id: 'ontime', label: 'Alone · On Time', short: 'Alone', icon: 'status_alone', desc: 'Prayed individually within its time (Adāʾ)' },
    { id: 'late', label: 'Late · Qaḍāʾ', short: 'Late', icon: 'status_late', desc: 'Prayed after time expired (made up)' },
    { id: 'missed', label: 'Missed', short: 'Missed', icon: 'status_missed', desc: 'Not yet prayed — adds to Qaḍāʾ queue' },
    { id: 'excused', label: 'Excused', short: 'Excused', icon: 'status_excused', desc: 'Valid Islamic exemption (ʿUdhr)' },
  ];

  const MISSED_REASONS = [
    'Overslept',
    'Work / Study',
    'Travelling / Traffic',
    'Forgot / Lost track',
    'Low energy / Overwhelmed',
    'Distracted (Phone / Screen)',
    'Unwell / Fatigue',
    'Other',
  ];

  const JUMUAH_SUNNAHS = [
    { id: 'kahf', title: 'Recite Sūrat al-Kahf', arabic: 'سُورَةُ الكَهْف' },
    { id: 'ghusl', title: 'Jumuʿah Ghusl & Clean Attire', arabic: 'الغُسْلُ وَالتَّطَيُّب' },
    { id: 'salawat_fri', title: 'Abundant Ṣalawāt upon the Prophet ﷺ', arabic: 'الصَّلَاةُ عَلَى النَّبِيّ ﷺ' },
    { id: 'early_masjid', title: 'Arrive early & listen attentively to Khuṭbah', arabic: 'التَّبْكِيرُ لِلْجُمُعَة' },
    { id: 'dua_hour', title: 'Duʿāʾ in the final hour before Maghrib', arabic: 'سَاعَةُ الإِجَابَة' },
  ];

  const TASBIH_PRESETS = [
    { id: 'post_subhan', title: 'SubḥānAllāh', arabic: 'سُبْحَانَ اللَّهِ', target: 33, group: 'Post-Ṣalāh' },
    { id: 'post_hamd', title: 'Alḥamdulillāh', arabic: 'الْحَمْدُ لِلَّهِ', target: 33, group: 'Post-Ṣalāh' },
    { id: 'post_akbar', title: 'Allāhu Akbar', arabic: 'اللَّهُ أَكْبَرُ', target: 34, group: 'Post-Ṣalāh' },
    { id: 'istighfar', title: 'Astaghfirullāh al-ʿAẓīm', arabic: 'أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ', target: 100, group: 'Daily' },
    { id: 'salawat', title: 'Ṣalawāt upon the Prophet ﷺ', arabic: 'اللَّهُمَّ صَلِّ عَلَى سَيِّدِنَا مُحَمَّدٍ', target: 100, group: 'Daily' },
    { id: 'tahlil', title: 'Lā ilāha illAllāhu waḥdahu…', arabic: 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ', target: 100, group: 'Morning / Evening' },
    { id: 'hawqala', title: 'Lā ḥawla wa lā quwwata illā billāh', arabic: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ', target: 33, group: 'Sakīnah' },
    { id: 'hasbunallah', title: 'ḤasbunAllāhu wa niʿmal-Wakīl', arabic: 'حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ', target: 7, group: 'Sakīnah' },
  ];

  const HIJRI_MONTHS = [
    'Muḥarram', 'Ṣafar', 'Rabīʿ al-Awwal', 'Rabīʿ al-Thānī',
    'Jumādā al-Ūlā', 'Jumādā al-Ākhirah', 'Rajab', 'Shaʿbān',
    'Ramaḍān', 'Shawwāl', 'Dhū al-Qaʿdah', 'Dhū al-Ḥijjah'
  ];

  const HIJRI_MONTHS_AR = [
    'مُحَرَّم', 'صَفَر', 'رَبِيعُ الأَوَّل', 'رَبِيعُ الثَّانِي',
    'جُمَادَى الأُولَى', 'جُمَادَى الآخِرَة', 'رَجَب', 'شَعْبَان',
    'رَمَضَان', 'شَوَّال', 'ذُو القَعْدَة', 'ذُو الحِجَّة'
  ];

  function toArabicDigits(num) {
    const map = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
    return String(num).replace(/\d/g, d => map[d]);
  }

  function toDateStr(d) {
    const dt = d instanceof Date ? d : new Date(d);
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const day = String(dt.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function parseDateStr(str) {
    const [y, m, d] = str.split('-').map(Number);
    return new Date(y, m - 1, d, 12, 0, 0, 0);
  }

  function addDays(dateStr, delta) {
    const dt = parseDateStr(dateStr);
    dt.setDate(dt.getDate() + delta);
    return toDateStr(dt);
  }

  const WORLD_CALC_METHODS = [
    { id: 'mwl', name: 'Muslim World League (MWL)', fajr: 18, isha: 17, ishaMin: null },
    { id: 'makkah', name: 'Umm al-Qura (Makkah)', fajr: 18.5, isha: null, ishaMin: 90 },
    { id: 'singapore', name: 'MUIS Singapore / Malaysia (JAKIM)', fajr: 20, isha: 18, ishaMin: null },
    { id: 'karachi', name: 'Univ. of Islamic Sciences, Karachi', fajr: 18, isha: 18, ishaMin: null },
    { id: 'egypt', name: 'Egyptian General Authority', fajr: 19.5, isha: 17.5, ishaMin: null },
    { id: 'isna', name: 'ISNA (North America)', fajr: 15, isha: 15, ishaMin: null },
    { id: 'diyanet', name: 'Diyanet (Türkiye)', fajr: 18, isha: 17, ishaMin: null },
    { id: 'custom', name: 'Custom Fajr & ʿIshāʾ Angles', fajr: 18, isha: 17, ishaMin: null },
  ];

  const WORLD_CITIES = [
    { id: 'makkah', name: 'Makkah al-Mukarramah', country: 'Saudi Arabia', lat: 21.4225, lng: 39.8262, tz: 3, method: 'makkah' },
    { id: 'madinah', name: 'Al-Madīnah al-Munawwarah', country: 'Saudi Arabia', lat: 24.4672, lng: 39.6111, tz: 3, method: 'makkah' },
    { id: 'riyadh', name: 'Riyadh', country: 'Saudi Arabia', lat: 24.7136, lng: 46.6753, tz: 3, method: 'makkah' },
    { id: 'jeddah', name: 'Jeddah', country: 'Saudi Arabia', lat: 21.4858, lng: 39.1925, tz: 3, method: 'makkah' },
    { id: 'dubai', name: 'Dubai', country: 'UAE', lat: 25.2048, lng: 55.2708, tz: 4, method: 'makkah' },
    { id: 'abudhabi', name: 'Abu Dhabi', country: 'UAE', lat: 24.4539, lng: 54.3773, tz: 4, method: 'makkah' },
    { id: 'doha', name: 'Doha', country: 'Qatar', lat: 25.2854, lng: 51.5310, tz: 3, method: 'makkah' },
    { id: 'kuwait', name: 'Kuwait City', country: 'Kuwait', lat: 29.3759, lng: 47.9774, tz: 3, method: 'makkah' },
    { id: 'muscat', name: 'Muscat', country: 'Oman', lat: 23.5880, lng: 58.3829, tz: 4, method: 'makkah' },
    { id: 'male', name: 'Malé', country: 'Maldives', lat: 4.1755, lng: 73.5093, tz: 5, method: 'singapore' },
    { id: 'singapore', name: 'Singapore', country: 'Singapore', lat: 1.3521, lng: 103.8198, tz: 8, method: 'singapore' },
    { id: 'kl', name: 'Kuala Lumpur', country: 'Malaysia', lat: 3.1390, lng: 101.6869, tz: 8, method: 'singapore' },
    { id: 'jakarta', name: 'Jakarta', country: 'Indonesia', lat: -6.2088, lng: 106.8456, tz: 7, method: 'singapore' },
    { id: 'chennai', name: 'Chennai', country: 'India', lat: 13.0827, lng: 80.2707, tz: 5.5, method: 'karachi' },
    { id: 'mumbai', name: 'Mumbai', country: 'India', lat: 19.0760, lng: 72.8777, tz: 5.5, method: 'karachi' },
    { id: 'delhi', name: 'New Delhi', country: 'India', lat: 28.6139, lng: 77.2090, tz: 5.5, method: 'karachi' },
    { id: 'hyderabad', name: 'Hyderabad', country: 'India', lat: 17.3850, lng: 78.4867, tz: 5.5, method: 'karachi' },
    { id: 'karachi', name: 'Karachi', country: 'Pakistan', lat: 24.8607, lng: 67.0011, tz: 5, method: 'karachi' },
    { id: 'lahore', name: 'Lahore', country: 'Pakistan', lat: 31.5204, lng: 74.3587, tz: 5, method: 'karachi' },
    { id: 'dhaka', name: 'Dhaka', country: 'Bangladesh', lat: 23.8103, lng: 90.4125, tz: 6, method: 'karachi' },
    { id: 'istanbul', name: 'Istanbul', country: 'Türkiye', lat: 41.0082, lng: 28.9784, tz: 3, method: 'diyanet' },
    { id: 'cairo', name: 'Cairo', country: 'Egypt', lat: 30.0444, lng: 31.2357, tz: 2, method: 'egypt' },
    { id: 'amman', name: 'Amman', country: 'Jordan', lat: 31.9454, lng: 35.9284, tz: 3, method: 'mwl' },
    { id: 'casablanca', name: 'Casablanca', country: 'Morocco', lat: 33.5731, lng: -7.5898, tz: 1, method: 'mwl' },
    { id: 'london', name: 'London', country: 'United Kingdom', lat: 51.5074, lng: -0.1278, tz: 0, method: 'mwl' },
    { id: 'birmingham', name: 'Birmingham', country: 'United Kingdom', lat: 52.4862, lng: -1.8904, tz: 0, method: 'mwl' },
    { id: 'manchester', name: 'Manchester', country: 'United Kingdom', lat: 53.4808, lng: -2.2426, tz: 0, method: 'mwl' },
    { id: 'paris', name: 'Paris', country: 'France', lat: 48.8566, lng: 2.3522, tz: 1, method: 'mwl' },
    { id: 'berlin', name: 'Berlin', country: 'Germany', lat: 52.5200, lng: 13.4050, tz: 1, method: 'mwl' },
    { id: 'newyork', name: 'New York', country: 'USA', lat: 40.7128, lng: -74.0060, tz: -5, method: 'isna' },
    { id: 'chicago', name: 'Chicago', country: 'USA', lat: 41.8781, lng: -87.6298, tz: -6, method: 'isna' },
    { id: 'houston', name: 'Houston', country: 'USA', lat: 29.7604, lng: -95.3698, tz: -6, method: 'isna' },
    { id: 'losangeles', name: 'Los Angeles', country: 'USA', lat: 34.0522, lng: -118.2437, tz: -8, method: 'isna' },
    { id: 'toronto', name: 'Toronto', country: 'Canada', lat: 43.6532, lng: -79.3832, tz: -5, method: 'isna' },
    { id: 'sydney', name: 'Sydney', country: 'Australia', lat: -33.8688, lng: 151.2093, tz: 10, method: 'mwl' },
    { id: 'melbourne', name: 'Melbourne', country: 'Australia', lat: -37.8136, lng: 144.9631, tz: 10, method: 'mwl' },
    { id: 'auckland', name: 'Auckland', country: 'New Zealand', lat: -36.8485, lng: 174.7633, tz: 12, method: 'mwl' },
    { id: 'capetown', name: 'Cape Town', country: 'South Africa', lat: -33.9249, lng: 18.4241, tz: 2, method: 'mwl' },
    { id: 'johannesburg', name: 'Johannesburg', country: 'South Africa', lat: -26.2041, lng: 28.0473, tz: 2, method: 'mwl' },
    { id: 'tokyo', name: 'Tokyo', country: 'Japan', lat: 35.6762, lng: 139.6503, tz: 9, method: 'mwl' },
  ];

  // Offline Jean Meeus / PrayTimes Astronomical Prayer Calculator (Worldwide Shāfiʿī / Ḥanafī)
  function computeWorldPrayerTimes(dateStr, settings, highRiseTier, prayerOffsets) {
    const s = settings || {};
    const dt = parseDateStr(dateStr);
    const lat = Number.isFinite(Number(s.worldLat)) ? Number(s.worldLat) : 51.5074;
    const lng = Number.isFinite(Number(s.worldLng)) ? Number(s.worldLng) : -0.1278;
    const tz = Number.isFinite(Number(s.worldTz)) ? Number(s.worldTz) : (-new Date(dt.getFullYear(), dt.getMonth(), dt.getDate()).getTimezoneOffset() / 60);
    const methodDef = WORLD_CALC_METHODS.find(m => m.id === s.worldMethod) || WORLD_CALC_METHODS[0];
    const fajrAngle = methodDef.id === 'custom'
      ? (Number.isFinite(Number(s.worldCustomFajr)) ? Number(s.worldCustomFajr) : 18)
      : methodDef.fajr;
    const ishaAngle = methodDef.id === 'custom'
      ? (Number.isFinite(Number(s.worldCustomIsha)) ? Number(s.worldCustomIsha) : 17)
      : methodDef.isha;
    const asrFactor = Number(s.asrShadow) === 2 ? 2 : 1; // 1 = Shāfiʿī/Mālikī/Ḥanbalī, 2 = Ḥanafī

    const rad = Math.PI / 180;
    const deg = 180 / Math.PI;
    // Julian Date at 12:00 UT
    const y0 = dt.getFullYear();
    const m0 = dt.getMonth() + 1;
    const d0 = dt.getDate();
    let y = y0, m = m0;
    if (m <= 2) { y -= 1; m += 12; }
    const A = Math.floor(y / 100);
    const B = 2 - A + Math.floor(A / 4);
    const jd = Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d0 + B - 1524.5;
    const D = jd - 2451545.0;

    const g = (357.529 + 0.98560028 * D) % 360;
    const q = (280.459 + 0.98564736 * D) % 360;
    const L = (q + 1.915 * Math.sin(g * rad) + 0.020 * Math.sin(2 * g * rad)) % 360;
    const e = 23.439 - 0.00000036 * D;
    const ra = Math.atan2(Math.cos(e * rad) * Math.sin(L * rad), Math.cos(L * rad)) * deg / 15;
    const eqT = (q / 15) - ((ra % 24 + 24) % 24);
    const eqtAdj = eqT > 12 ? eqT - 24 : eqT < -12 ? eqT + 24 : eqT;
    const decl = Math.asin(Math.sin(e * rad) * Math.sin(L * rad));
    const latR = lat * rad;

    const noonHr = 12 + tz - (lng / 15) - eqtAdj;
    const hourAngle = (altDeg) => {
      const cosH = (Math.sin(altDeg * rad) - Math.sin(latR) * Math.sin(decl)) / (Math.cos(latR) * Math.cos(decl));
      if (cosH >= 1 || cosH <= -1 || Number.isNaN(cosH)) return null;
      return (Math.acos(cosH) * deg) / 15;
    };

    const riseH = hourAngle(-0.833) || 6;
    const sunriseHr = noonHr - riseH;
    const maghribHr = noonHr + riseH;
    const nightLenHr = (24 - maghribHr) + sunriseHr;

    const fajrH = hourAngle(-fajrAngle);
    const fajrHr = fajrH != null ? (noonHr - fajrH) : (sunriseHr - nightLenHr / 7);

    const asrAlt = Math.atan(1 / (asrFactor + Math.tan(Math.abs(latR - decl)))) * deg;
    const asrH = hourAngle(asrAlt) || 3.5;
    const asrHr = noonHr + asrH;

    let ishaHr;
    if (methodDef.ishaMin != null) {
      ishaHr = maghribHr + (methodDef.ishaMin / 60);
    } else {
      const ishaH = hourAngle(-ishaAngle);
      ishaHr = ishaH != null ? (noonHr + ishaH) : (maghribHr + nightLenHr / 7);
    }

    const toMin = (hr) => Math.round(((hr % 24 + 24) % 24) * 60) % 1440;
    const elev = highRiseTier === '2' ? 2 : highRiseTier === '1' ? 1 : 0;
    const off = prayerOffsets || s.prayerOffsets || {};
    const o = (k) => {
      const v = parseInt(off[k], 10);
      return Number.isFinite(v) ? Math.max(-30, Math.min(30, v)) : 0;
    };

    const fajr = toMin(fajrHr) - elev + o('fajr');
    const sunrise = toMin(sunriseHr) - elev + o('sunrise');
    const dhuhr = toMin(noonHr) + 1 + o('dhuhr');
    const asr = toMin(asrHr) + o('asr');
    const maghrib = toMin(maghribHr) + elev + o('maghrib');
    const isha = toMin(ishaHr) + elev + o('isha');

    return {
      district: {
        id: 'world',
        name: (s.worldCityName || 'Custom Location').trim(),
        zone: methodDef.id.toUpperCase(),
      },
      saharEnd: fajr - 2,
      fajr,
      sunrise,
      duhaStart: sunrise + 15,
      duhaEnd: dhuhr - 10,
      dhuhr,
      asr,
      maghrib,
      isha,
      lastThirdStart: calcLastThird(maghrib, fajr),
    };
  }

  function getACJUTimes(dateStr, districtId, highRiseTier, prayerOffsets) {
    const settings = (window.MizanStore && window.MizanStore.getSettings) ? window.MizanStore.getSettings() : null;
    if (settings && settings.locationMode === 'world') {
      return computeWorldPrayerTimes(dateStr, settings, highRiseTier != null ? highRiseTier : settings.highRiseTier, prayerOffsets || settings.prayerOffsets);
    }
    const acju = window.ACJU_DATA;
    if (!acju) return null;
    const dist = acju.districts.find(d => d.id === districtId) || acju.districts[0];
    const table = acju.tables[dist.table];
    if (!table) return null;

    const dt = parseDateStr(dateStr);
    const monthIdx = dt.getMonth();
    const dayIdx = dt.getDate() - 1;
    const monthArr = table[monthIdx];
    if (!monthArr) return null;
    const raw = monthArr[Math.min(dayIdx, monthArr.length - 1)];
    if (!raw || raw.length < 6) return null;

    const elev = highRiseTier === '2' ? 2 : highRiseTier === '1' ? 1 : 0;
    const off = prayerOffsets || (window.MizanStore && window.MizanStore.getSettings ? window.MizanStore.getSettings().prayerOffsets : null) || {};
    const o = (k) => {
      const v = parseInt(off[k], 10);
      return Number.isFinite(v) ? Math.max(-30, Math.min(30, v)) : 0;
    };

    const fajr = raw[0] - elev + o('fajr');
    const sunrise = raw[1] - elev + o('sunrise');
    const dhuhr = raw[2] + o('dhuhr');
    const asr = raw[3] + o('asr');
    const maghrib = raw[4] + elev + o('maghrib');
    const isha = raw[5] + elev + o('isha');

    return {
      district: dist,
      saharEnd: fajr - 2,
      fajr,
      sunrise,
      duhaStart: sunrise + 15,
      duhaEnd: dhuhr - 10,
      dhuhr,
      asr,
      maghrib,
      isha,
      lastThirdStart: calcLastThird(maghrib, fajr),
    };
  }

  function parseHHMMToMin(str, fallbackMin) {
    if (!str || typeof str !== 'string' || !str.includes(':')) return fallbackMin;
    const parts = str.split(':');
    const h = parseInt(parts[0], 10);
    const m = parseInt(parts[1], 10);
    if (!Number.isFinite(h) || !Number.isFinite(m)) return fallbackMin;
    return ((h * 60 + m) % 1440 + 1440) % 1440;
  }

  function getIqamahTimes(times, settings) {
    if (!times) return null;
    const s = settings || {};
    const iq = s.iqamah || {};
    const defaults = { fajr: 20, dhuhr: 15, asr: 15, maghrib: 8, isha: 15 };
    const out = {};
    for (const p of ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha']) {
      const cfg = iq[p] || {};
      const adhanMin = times[p];
      if (cfg.mode === 'fixed' && cfg.fixed) {
        out[p] = parseHHMMToMin(cfg.fixed, adhanMin + defaults[p]);
      } else {
        const off = Number.isFinite(Number(cfg.offset)) ? Math.max(0, Math.min(90, Number(cfg.offset))) : defaults[p];
        out[p] = (adhanMin + off) % 1440;
      }
    }
    const tarOff = (s.displayConfig && Number.isFinite(Number(s.displayConfig.taraweehOffsetMin)))
      ? Number(s.displayConfig.taraweehOffsetMin) : 15;
    out.taraweeh = (out.isha + Math.max(0, tarOff)) % 1440;
    return out;
  }

  function calcLastThird(maghribMin, fajrMin) {
    const nightLen = (1440 - maghribMin) + fajrMin;
    return (maghribMin + Math.round((nightLen * 2) / 3)) % 1440;
  }

  function formatMinutes(totalMin, use24h) {
    const m = ((totalMin % 1440) + 1440) % 1440;
    const h = Math.floor(m / 60);
    const mn = m % 60;
    const mm = String(mn).padStart(2, '0');
    if (use24h) return `${String(h).padStart(2, '0')}:${mm}`;
    const ap = h < 12 ? 'AM' : 'PM';
    const h12 = h % 12 === 0 ? 12 : h % 12;
    return `${h12}:${mm} ${ap}`;
  }

  function getNextPrayerInfo(times, nowDate) {
    if (!times) return null;
    const now = nowDate || new Date();
    const curMin = now.getHours() * 60 + now.getMinutes();
    const curSec = now.getSeconds();
    const isFri = now.getDay() === 5;

    const slots = [
      { id: 'fajr', name: 'Fajr', min: times.fajr },
      { id: 'sunrise', name: 'Sunrise', min: times.sunrise, isWindow: true },
      { id: 'dhuhr', name: isFri ? 'Jumuʿah' : 'Ẓuhr', min: times.dhuhr },
      { id: 'asr', name: 'ʿAṣr', min: times.asr },
      { id: 'maghrib', name: 'Maghrib', min: times.maghrib },
      { id: 'isha', name: 'ʿIshāʾ', min: times.isha },
    ];

    let current = { id: 'isha', name: 'Night · ʿIshāʾ' };
    let next = null;
    for (let i = 0; i < slots.length; i++) {
      if (curMin < slots[i].min) {
        next = slots[i];
        current = i === 0 ? { id: 'isha', name: 'Late Night' } : slots[i - 1];
        break;
      }
    }
    let diffSec;
    if (!next) {
      next = { id: 'fajr', name: 'Fajr', min: times.fajr, tomorrow: true };
      current = slots[slots.length - 1];
      diffSec = ((1440 - curMin) + times.fajr) * 60 - curSec;
    } else {
      diffSec = (next.min - curMin) * 60 - curSec;
    }
    if (diffSec < 0) diffSec = 0;

    const hrs = Math.floor(diffSec / 3600);
    const mins = Math.floor((diffSec % 3600) / 60);
    const countdown = hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;
    const inDuha = curMin >= times.duhaStart && curMin <= times.duhaEnd;
    const inLastThird = curMin >= times.lastThirdStart || curMin < times.fajr;

    return { current, next, countdown, inDuha, inLastThird, afterMaghrib: curMin >= times.maghrib };
  }

  function gregorianToHijriFallback(date) {
    let day = date.getDate();
    let month = date.getMonth() + 1;
    let year = date.getFullYear();
    if (month < 3) {
      year -= 1;
      month += 12;
    }
    const a = Math.floor(year / 100);
    const b = 2 - a + Math.floor(a / 4);
    const jd = Math.floor(365.25 * (year + 4716)) + Math.floor(30.6001 * (month + 1)) + day + b - 1524;
    const l0 = jd - 1948440 + 10632;
    const n = Math.floor((l0 - 1) / 10631);
    const l1 = l0 - 10631 * n + 354;
    const j = (Math.floor((10985 - l1) / 5316)) * (Math.floor((50 * l1) / 17719)) + (Math.floor(l1 / 5670)) * (Math.floor((43 * l1) / 15238));
    const l2 = l1 - (Math.floor((30 - j) / 15)) * (Math.floor((17719 * j) / 50)) - (Math.floor(j / 16)) * (Math.floor((15238 * j) / 43)) + 29;
    const hMonth = Math.floor((24 * l2) / 709);
    const hDay = l2 - Math.floor((709 * hMonth) / 24);
    const hYear = 30 * n + j - 30;
    return { day: hDay, month: hMonth, year: hYear };
  }

  // Determines the active "Today" date string:
  // When hijriMaghribShift is enabled (default), the new Islamic day enters at Maghrib!
  // This ensures every dateStr maps monotonically 1-to-1 to its exact Hijri date so
  // clicking "< Yesterday" ALWAYS moves exactly 1 day back — never 2 days!
  function getActiveTodayInfo(settings, nowDate) {
    const s = settings || {};
    const now = nowDate || new Date();
    const civilToday = toDateStr(now);
    const civilTimes = getACJUTimes(civilToday, s.districtId || 'colombo', s.highRiseTier || '0', s.prayerOffsets);
    const curMin = now.getHours() * 60 + now.getMinutes();
    const afterMaghrib = Boolean(civilTimes && curMin >= civilTimes.maghrib);
    const maghribRollsDay = s.hijriMaghribShift !== false;
    const isMaghribEve = maghribRollsDay && afterMaghrib;
    const activeToday = isMaghribEve ? addDays(civilToday, 1) : civilToday;
    return {
      activeToday,
      civilToday,
      civilTimes,
      afterMaghrib,
      isMaghribEve,
    };
  }

  function getActiveTodayStr(settings, nowDate) {
    return getActiveTodayInfo(settings, nowDate).activeToday;
  }

  // Perf: constructing Intl.DateTimeFormat is very expensive (dominant cost of Stats & Calendar renders),
  // so the formatter is created once and every (date, offset) result is memoized.
  let hijriFmt = null;
  const hijriMemo = new Map();

  function getHijriDate(dateStr, offsetDays) {
    const totalShift = Number.isFinite(offsetDays) ? offsetDays : -1;
    const memoKey = `${dateStr}|${totalShift}`;
    const hit = hijriMemo.get(memoKey);
    if (hit) return Object.assign({}, hit);
    const res = computeHijriDate(dateStr, totalShift);
    if (hijriMemo.size > 4000) hijriMemo.clear();
    hijriMemo.set(memoKey, res);
    return Object.assign({}, res);
  }

  function computeHijriDate(dateStr, totalShift) {
    const dt = parseDateStr(dateStr);
    dt.setDate(dt.getDate() + totalShift);

    let day, month, year;
    try {
      if (!hijriFmt) {
        hijriFmt = new Intl.DateTimeFormat('en-TN-u-ca-islamic', {
          day: 'numeric',
          month: 'numeric',
          year: 'numeric',
        });
      }
      const parts = hijriFmt.formatToParts(dt);
      for (const p of parts) {
        if (p.type === 'day') day = parseInt(p.value, 10);
        else if (p.type === 'month') month = parseInt(p.value, 10);
        else if (p.type === 'year') year = parseInt(p.value, 10);
      }
      if (!day || !month || !year || Number.isNaN(day)) throw new Error('Invalid Intl hijri');
    } catch (_) {
      const fb = gregorianToHijriFallback(dt);
      day = fb.day;
      month = fb.month;
      year = fb.year;
    }

    const mIdx = Math.max(0, Math.min(11, month - 1));
    return {
      day,
      month,
      year,
      monthName: HIJRI_MONTHS[mIdx],
      monthArabic: HIJRI_MONTHS_AR[mIdx],
      formatted: `${day} ${HIJRI_MONTHS[mIdx]} ${year} AH`,
      formattedArabic: `${toArabicDigits(day)} ${HIJRI_MONTHS_AR[mIdx]} ${toArabicDigits(year)} هـ`,
      short: `${day} ${HIJRI_MONTHS[mIdx]}`,
    };
  }

  // Authentic Shāfiʿī Fasting Calendar Engine:
  // - Strictly excludes the 5 Ḥarām fasting days (1 Shawwāl ʿĪd al-Fiṭr & 10–13 Dhū al-Ḥijjah ʿĪd al-Aḍḥā + Tashrīq)
  // - Ramaḍān obligatory fast ONLY in Hijri month 9
  // - Sunnah fasts ONLY on actual valid Sunnah fasting dates outside Ramaḍān & forbidden days
  function getFastingInfo(dateStr, hijri) {
    const dt = parseDateStr(dateStr);
    const dow = dt.getDay();
    const isEidFitr = hijri.month === 10 && hijri.day === 1;
    const isEidAdha = hijri.month === 12 && hijri.day === 10;
    const isTashriq = hijri.month === 12 && hijri.day >= 11 && hijri.day <= 13;
    const isForbidden = isEidFitr || isEidAdha || isTashriq;
    const isRamadan = hijri.month === 9;

    const reasons = [];
    let isSunnahFast = false;
    let isShawwalWindow = false;

    if (!isForbidden && !isRamadan) {
      if (hijri.month === 12 && hijri.day === 9) {
        isSunnahFast = true;
        reasons.push('Day of ʿArafah');
      }
      if (hijri.month === 1 && hijri.day === 10) {
        isSunnahFast = true;
        reasons.push('Day of ʿĀshūrāʾ');
      } else if (hijri.month === 1 && hijri.day === 9) {
        isSunnahFast = true;
        reasons.push('Tāsūʿāʾ (9th Muḥarram)');
      }
      if (hijri.day === 13 || hijri.day === 14 || hijri.day === 15) {
        isSunnahFast = true;
        reasons.push(`Ayyām al-Bīḍ (Day ${hijri.day})`);
      }
      if (dow === 1 || dow === 4) {
        isSunnahFast = true;
        reasons.push(dow === 1 ? 'Monday Sunnah' : 'Thursday Sunnah');
      }
      if (hijri.month === 10 && hijri.day >= 2) {
        isShawwalWindow = true;
      }
    }

    return {
      isEidFitr,
      isEidAdha,
      isTashriq,
      isForbidden,
      isRamadan,
      isSunnahFast,
      isShawwalWindow,
      reasons,
      reasonLabel: isRamadan
        ? `Ramaḍān Day ${hijri.day} · Obligatory Fast`
        : reasons.join(' · '),
    };
  }

  function isDeedScheduledOn(deed, dateStr, hijri) {
    if (!deed || !deed.enabled) return false;
    const dt = parseDateStr(dateStr);
    const dow = dt.getDay();
    const fastInfo = getFastingInfo(dateStr, hijri);
    const idLower = (deed.id || '').toLowerCase();
    const titleLower = (deed.title || '').toLowerCase();

    // Ramaḍān Fast: ONLY appears during actual Ramaḍān (Month 9)
    if (deed.fastType === 'ramadan' || idLower === 'deed_ramadan_fast' || (titleLower.includes('rama') && titleLower.includes('fast'))) {
      return fastInfo.isRamadan;
    }

    // Sunnah Fast: ONLY appears on actual valid Sunnah fasting dates (never during Ramaḍān, never on ʿĪd/Tashrīq)
    if (deed.fastType === 'sunnah' || idLower === 'deed_fast') {
      return fastInfo.isSunnahFast;
    }

    const days = Array.isArray(deed.days) ? deed.days : [0, 1, 2, 3, 4, 5, 6];
    const isWhite = !fastInfo.isForbidden && !fastInfo.isRamadan && (hijri.day === 13 || hijri.day === 14 || hijri.day === 15);
    return days.includes(dow) || Boolean(deed.whiteDays && isWhite);
  }

  function getIslamicDayBadges(dateStr, hijri) {
    const dt = parseDateStr(dateStr);
    const dow = dt.getDay();
    const fast = getFastingInfo(dateStr, hijri);
    const badges = [];

    if (dow === 5) badges.push({ id: 'jumuah', label: 'Jumuʿah · Sūrat al-Kahf & Ṣalawāt', accent: true });

    if (fast.isEidFitr) {
      badges.push({ id: 'eid_fitr', label: 'ʿĪd al-Fiṭr Mubārak (Fasting Ḥarām)', accent: true });
      return badges;
    }
    if (fast.isEidAdha) {
      badges.push({ id: 'eid_adha', label: 'ʿĪd al-Aḍḥā Mubārak (Fasting Ḥarām)', accent: true });
      return badges;
    }
    if (fast.isTashriq) {
      badges.push({ id: 'tashriq', label: `Ayyām al-Tashrīq · Day ${hijri.day} Dhū al-Ḥijjah (No Fasting)`, accent: true });
      return badges;
    }

    if (fast.isRamadan) {
      badges.push({ id: 'ramadan', label: `Ramaḍān · Day ${hijri.day} (Obligatory Fast)`, accent: true });
      if (hijri.day >= 21 && hijri.day % 2 === 1) {
        badges.push({ id: 'qadr', label: 'Odd Night · Seek Laylat al-Qadr', fast: true });
      }
      return badges;
    }

    if (hijri.month === 12 && hijri.day === 9) {
      badges.push({ id: 'arafah', label: 'Day of ʿArafah · Sunnah Fast', fast: true, accent: true });
    } else if (hijri.month === 12 && hijri.day >= 1 && hijri.day <= 8) {
      badges.push({ id: 'dhul_hijjah', label: `Blessed 10 Days of Dhū al-Ḥijjah · Day ${hijri.day}` });
    }

    if (hijri.month === 1 && (hijri.day === 9 || hijri.day === 10)) {
      badges.push({ id: 'ashura', label: hijri.day === 10 ? 'Day of ʿĀshūrāʾ · Sunnah Fast' : 'Tāsūʿāʾ · 9th Muḥarram Fast', fast: true, accent: true });
    }

    if (dow === 1 || dow === 4) {
      badges.push({ id: 'sunnah_fast', label: `${dow === 1 ? 'Monday' : 'Thursday'} Sunnah Fast`, fast: true });
    }
    if (hijri.day === 13 || hijri.day === 14 || hijri.day === 15) {
      badges.push({ id: 'white_days', label: `Ayyām al-Bīḍ · White Day ${hijri.day}`, fast: true });
    }
    if (fast.isShawwalWindow) {
      badges.push({ id: 'shawwal', label: '6 Days of Shawwāl Window', fast: true });
    }
    return badges;
  }

  // Authentic Ḥadīth Connected to Each Obligatory Prayer (for Notifications & Display)
  const SALAH_HADITHS = {
    fajr: {
      title: 'Fajr Time · الفَجْر',
      text: 'The Messenger of Allāh ﷺ said: "Whoever prays the dawn prayer (Fajr) is under the protection of Allāh."',
      source: 'Ṣaḥīḥ Muslim 657',
    },
    dhuhr: {
      title: 'Ẓuhr Time · الظُّهْر',
      text: 'The Prophet ﷺ said: "The gates of heaven are opened when the sun passes its zenith, and I love for a righteous deed to ascend for me in that hour."',
      source: 'Sunan al-Tirmidhī 478',
    },
    jumuah: {
      title: 'Jumuʿah Time · الجُمُعَة',
      text: 'The Prophet ﷺ said: "The best day upon which the sun has risen is Friday — send abundant ṣalawāt upon me on this day."',
      source: 'Ṣaḥīḥ Muslim 854 · Abū Dāwūd 1047',
    },
    asr: {
      title: 'ʿAṣr Time · العَصْر',
      text: 'The Messenger of Allāh ﷺ said: "Whoever prays the two cool prayers (Fajr and ʿAṣr) will enter Paradise."',
      source: 'Ṣaḥīḥ al-Bukhārī 574 · Muslim 635',
    },
    maghrib: {
      title: 'Maghrib Time · المَغْرِب',
      text: 'The Prophet ﷺ said: "My Ummah will remain upon goodness as long as they do not delay Maghrib until the stars multiply."',
      source: 'Sunan Abī Dāwūd 418',
    },
    isha: {
      title: 'ʿIshāʾ Time · العِشَاء',
      text: 'The Messenger of Allāh ﷺ said: "Whoever prays ʿIshāʾ in congregation, it is as if he stood in prayer for half the night."',
      source: 'Ṣaḥīḥ Muslim 656',
    },
  };

  // Approximate Sri Lankan District Coordinates for Exact Great-Circle Qiblah Bearing
  const DISTRICT_COORDS = {
    colombo: [6.9271, 79.8612],
    gampaha: [7.0917, 79.9999],
    kalutara: [6.5854, 79.9607],
    jaffna: [9.6615, 80.0255],
    nallur: [9.6744, 80.0294],
    mullaitivu: [9.2671, 80.8142],
    kilinochchi: [9.3803, 80.3770],
    vavuniya: [8.7542, 80.4982],
    mannar: [8.9810, 79.9044],
    puttalam: [8.0362, 79.8283],
    anuradhapura: [8.3114, 80.4037],
    polonnaruwa: [7.9403, 81.0188],
    kurunegala: [7.4863, 80.3647],
    kandy: [7.2906, 80.6337],
    matale: [7.4675, 80.6234],
    nuwara_eliya: [6.9497, 80.7891],
    batticaloa: [7.7310, 81.6747],
    ampara: [7.2975, 81.6820],
    trincomalee: [8.5874, 81.2152],
    badulla: [6.9934, 81.0550],
    monaragala: [6.8728, 81.3507],
    hambantota: [6.1429, 81.1212],
    ratnapura: [6.6828, 80.3992],
    kegalle: [7.2513, 80.3464],
    galle: [6.0535, 80.2210],
    matara: [5.9549, 80.5550],
  };

  function getDistrictCoords(districtId) {
    const settings = (window.MizanStore && window.MizanStore.getSettings) ? window.MizanStore.getSettings() : null;
    if (settings && settings.locationMode === 'world' && Number.isFinite(Number(settings.worldLat)) && Number.isFinite(Number(settings.worldLng))) {
      return [Number(settings.worldLat), Number(settings.worldLng)];
    }
    const k = String(districtId || 'colombo').toLowerCase().replace(/[^a-z_]/g, '_');
    return DISTRICT_COORDS[k] || DISTRICT_COORDS.colombo;
  }

  // Exact Great-Circle Bearing & Distance to the Holy Kaʿbah (21.422487°N, 39.826206°E)
  function getQiblahInfo(lat, lng) {
    const kaabahLat = 21.422487 * Math.PI / 180;
    const kaabahLng = 39.826206 * Math.PI / 180;
    const p1 = lat * Math.PI / 180;
    const l1 = lng * Math.PI / 180;
    const dL = kaabahLng - l1;
    const y = Math.sin(dL) * Math.cos(kaabahLat);
    const x = Math.cos(p1) * Math.sin(kaabahLat) - Math.sin(p1) * Math.cos(kaabahLat) * Math.cos(dL);
    const bearing = ((Math.atan2(y, x) * 180 / Math.PI) + 360) % 360;

    // Haversine distance (km)
    const dLat = kaabahLat - p1;
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(p1) * Math.cos(kaabahLat) * Math.sin(dL / 2) ** 2;
    const distKm = Math.round(6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));

    const dirs = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
    const cardinal = dirs[Math.round(bearing / 22.5) % 16];
    return { bearing: Math.round(bearing * 10) / 10, cardinal, distKm };
  }

  function getMonthCalendar(year, monthIdx, settings) {
    const s = settings || {};
    const first = new Date(year, monthIdx, 1, 12, 0, 0, 0);
    const startDow = first.getDay();
    const daysInMonth = new Date(year, monthIdx + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < startDow; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      const ds = `${year}-${String(monthIdx + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const hijri = getHijriDate(ds, s.hijriOffset);
      const fast = getFastingInfo(ds, hijri);
      const dow = new Date(year, monthIdx, d, 12, 0, 0, 0).getDay();
      cells.push({
        dateStr: ds,
        gregDay: d,
        dow,
        hijri,
        hijriDayAr: toArabicDigits(hijri.day),
        fast,
        isFriday: dow === 5,
      });
    }
    const mid = cells.find(Boolean);
    const last = cells[cells.length - 1];
    const hijriRange = mid && last
      ? (mid.hijri.month === last.hijri.month
        ? `${mid.hijri.monthName} ${mid.hijri.year} AH`
        : `${mid.hijri.monthName} – ${last.hijri.monthName} ${last.hijri.year} AH`)
      : '';
    return { year, monthIdx, cells, hijriRange };
  }

  function getUpcomingMilestones(todayStr, settings) {
    const s = settings || {};
    const found = [];
    const seen = new Set();
    for (let i = 0; i <= 360 && found.length < 6; i++) {
      const ds = addDays(todayStr, i);
      const h = getHijriDate(ds, s.hijriOffset);
      const add = (key, title, ar, badge) => {
        if (seen.has(key)) return;
        seen.add(key);
        found.push({ key, title, ar, badge, dateStr: ds, daysAway: i, hijri: h });
      };
      if (h.day === 13 && !(h.month === 12)) add('white_days', 'Next Ayyām al-Bīḍ (White Days 13–15)', 'أَيَّامُ البِيض', 'Sunnah Fast');
      if (h.month === 9 && h.day === 1) add('ramadan', 'Start of Ramaḍān', 'شَهْرُ رَمَضَان', 'Obligatory');
      if (h.month === 10 && h.day === 1) add('eid_fitr', 'ʿĪd al-Fiṭr', 'عِيدُ الفِطْر', 'ʿĪd');
      if (h.month === 12 && h.day === 9) add('arafah', 'Day of ʿArafah', 'يَوْمُ عَرَفَة', 'Sunnah Fast');
      if (h.month === 12 && h.day === 10) add('eid_adha', 'ʿĪd al-Aḍḥā', 'عِيدُ الأَضْحَى', 'ʿĪd');
      if (h.month === 1 && h.day === 10) add('ashura', 'Day of ʿĀshūrāʾ (10 Muḥarram)', 'يَوْمُ عَاشُورَاء', 'Sunnah Fast');
    }
    return found.sort((a, b) => a.daysAway - b.daysAway);
  }

  window.MizanIslamic = {
    FARD_PRAYERS,
    SHAFI_RAWATIB,
    INDEPENDENT_NAFL,
    PRAYER_STATUSES,
    MISSED_REASONS,
    JUMUAH_SUNNAHS,
    TASBIH_PRESETS,
    HIJRI_MONTHS,
    HIJRI_MONTHS_AR,
    SALAH_HADITHS,
    WORLD_CALC_METHODS,
    WORLD_CITIES,
    computeWorldPrayerTimes,
    toArabicDigits,
    toDateStr,
    parseDateStr,
    addDays,
    getACJUTimes,
    getIqamahTimes,
    formatMinutes,
    getNextPrayerInfo,
    getActiveTodayInfo,
    getActiveTodayStr,
    getHijriDate,
    getFastingInfo,
    isDeedScheduledOn,
    getIslamicDayBadges,
    getDistrictCoords,
    getQiblahInfo,
    getMonthCalendar,
    getUpcomingMilestones,
  };
})();
