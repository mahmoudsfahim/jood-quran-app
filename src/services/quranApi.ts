import { Ayah, SurahMeta } from '../types';
import { SURAHS_LIST } from '../data/surahsData';
import { OFFLINE_SURAHS_AYAHS } from '../data/sampleSurahsWithAyahs';
import { OFFLINE_TAJWEED_PAGES } from '../data/sampleTajweedPages';
import { cleanTajweedString } from './tajweedParser';

export interface TajweedPageAyah {
  numberInSurah: number;
  surahNumber: number;
  surahName: string;
  surahEnglishName: string;
  numberOfAyahs: number;
  revelationType: string;
  juz: number;
  page: number;
  textTajweed: string;
  textUthmani: string;
}

export interface TajweedPageSurahHeader {
  number: number;
  name: string;
  englishName: string;
  numberOfAyahs: number;
  revelationType: string;
  isStartOnPage: boolean;
}

export interface TajweedPageData {
  pageNumber: number;
  juzNumber: number;
  surahs: TajweedPageSurahHeader[];
  ayahs: TajweedPageAyah[];
}

export interface AyahTafseerResult {
  text: string;
  edition: string;
}

export interface QuranSearchResult {
  surahNumber: number;
  surahName: string;
  ayahNumber: number;
  textUthmani: string;
  pageNumber: number;
  juzNumber: number;
}

export const normalizeArabicSearch = (text: string) => {
  return text
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '')
    .toLowerCase()
    .trim();
};

export interface QuranDataProvider {
  getSurahMeta(surahNumber: number): SurahMeta | undefined;
  getAyahs(surahNumber: number): Promise<Ayah[]>;
  getAllSurahs(): SurahMeta[];
  getPageData(pageNumber: number): Promise<TajweedPageData>;
  getSurahFirstPage(surahNumber: number): number;
  getPageForAyah(surahNumber: number, ayahNumber: number): Promise<number>;
  getAyahTafseer(surahNumber: number, ayahNumber: number): Promise<AyahTafseerResult>;
  searchQuran(query: string): Promise<QuranSearchResult[]>;
}

class QuranApiService implements QuranDataProvider {
  private cache: Map<number, Ayah[]> = new Map();
  private pageCache: Map<number, TajweedPageData> = new Map();
  private ayahPageMap: Map<string, number> = new Map();

  getAllSurahs(): SurahMeta[] {
    return SURAHS_LIST;
  }

  getSurahMeta(surahNumber: number): SurahMeta | undefined {
    return SURAHS_LIST.find(s => s.number === surahNumber);
  }

  getSurahFirstPage(surahNumber: number): number {
    const s = this.getSurahMeta(surahNumber);
    return s ? s.pageNumber : 1;
  }

  async getPageForAyah(surahNumber: number, ayahNumber: number): Promise<number> {
    const key = `${surahNumber}:${ayahNumber}`;
    if (this.ayahPageMap.has(key)) {
      return this.ayahPageMap.get(key)!;
    }

    // 1. Check in-memory pageCache
    for (const [pageNum, page] of this.pageCache.entries()) {
      if (page.ayahs.some(a => a.surahNumber === surahNumber && a.numberInSurah === ayahNumber)) {
        this.ayahPageMap.set(key, pageNum);
        return pageNum;
      }
    }

    // 2. Fetch from Quran.com API
    try {
      const res = await fetch(`https://api.quran.com/api/v4/verses/by_key/${surahNumber}:${ayahNumber}?words=false`);
      if (res.ok) {
        const json = await res.json();
        const pageNum = json?.verse?.page_number;
        if (pageNum && pageNum >= 1 && pageNum <= 604) {
          this.ayahPageMap.set(key, pageNum);
          return pageNum;
        }
      }
    } catch {}

    // 3. Fallback using Surah first page
    const meta = this.getSurahMeta(surahNumber);
    const fallbackPage = meta ? meta.pageNumber : 1;
    this.ayahPageMap.set(key, fallbackPage);
    return fallbackPage;
  }

  /**
   * Fetch Page-by-Page Quran with Tajweed annotations
   */
  async getPageData(pageNumber: number): Promise<TajweedPageData> {
    const validPage = Math.max(1, Math.min(604, pageNumber));

    // 1. Check in-memory cache
    if (this.pageCache.has(validPage)) {
      return this.pageCache.get(validPage)!;
    }

    // 2. Check localStorage cache
    try {
      const cachedLocal = localStorage.getItem(`jood_page_tajweed_${validPage}`);
      if (cachedLocal) {
        const parsed: TajweedPageData = JSON.parse(cachedLocal);
        this.pageCache.set(validPage, parsed);
        return parsed;
      }
    } catch {
      // ignore storage errors
    }

    // 3. Check bundled offline pages
    if (OFFLINE_TAJWEED_PAGES[validPage]) {
      const rawAyahs = OFFLINE_TAJWEED_PAGES[validPage];
      const pageData = this.buildPageDataFromRaw(validPage, rawAyahs);
      this.pageCache.set(validPage, pageData);
      return pageData;
    }

    // 4. Fetch from AlQuran Cloud Tajweed API
    try {
      const response = await fetch(`https://api.alquran.cloud/v1/page/${validPage}/quran-tajweed`);
      if (response.ok) {
        const json = await response.json();
        if (json.data && json.data.ayahs) {
          const pageData = this.buildPageDataFromRaw(validPage, json.data.ayahs);
          this.pageCache.set(validPage, pageData);
          try {
            localStorage.setItem(`jood_page_tajweed_${validPage}`, JSON.stringify(pageData));
          } catch {
            // ignore
          }
          return pageData;
        }
      }
    } catch (e) {
      console.warn(`Failed to fetch tajweed page ${validPage} from API, using fallback`, e);
    }

    // 5. Fallback generator for offline/network failure
    const fallbackSurah = SURAHS_LIST.find(s => s.pageNumber <= validPage) || SURAHS_LIST[0];
    const fallbackData: TajweedPageData = {
      pageNumber: validPage,
      juzNumber: fallbackSurah.juzNumber,
      surahs: [{
        number: fallbackSurah.number,
        name: fallbackSurah.name,
        englishName: fallbackSurah.englishName,
        numberOfAyahs: fallbackSurah.numberOfAyahs,
        revelationType: fallbackSurah.revelationType,
        isStartOnPage: fallbackSurah.pageNumber === validPage
      }],
      ayahs: [{
        numberInSurah: 1,
        surahNumber: fallbackSurah.number,
        surahName: fallbackSurah.name,
        surahEnglishName: fallbackSurah.englishName,
        numberOfAyahs: fallbackSurah.numberOfAyahs,
        revelationType: fallbackSurah.revelationType,
        juz: fallbackSurah.juzNumber,
        page: validPage,
        textTajweed: `بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ - صفحة ${validPage}`,
        textUthmani: `بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ - صفحة ${validPage}`
      }]
    };

    return fallbackData;
  }

  private buildPageDataFromRaw(pageNumber: number, rawAyahs: any[]): TajweedPageData {
    const surahMap = new Map<number, TajweedPageSurahHeader>();
    let juzNumber = 1;

    const ayahs: TajweedPageAyah[] = rawAyahs.map((item: any) => {
      const s = item.surah;
      juzNumber = item.juz || juzNumber;

      if (!surahMap.has(s.number)) {
        surahMap.set(s.number, {
          number: s.number,
          name: s.name.replace(/^سُورَةُ\s+/, ''),
          englishName: s.englishName,
          numberOfAyahs: s.numberOfAyahs,
          revelationType: s.revelationType === 'Meccan' ? 'مكية' : 'مدنية',
          isStartOnPage: item.numberInSurah === 1
        });
      }

      return {
        numberInSurah: item.numberInSurah,
        surahNumber: s.number,
        surahName: s.name.replace(/^سُورَةُ\s+/, ''),
        surahEnglishName: s.englishName,
        numberOfAyahs: s.numberOfAyahs,
        revelationType: s.revelationType === 'Meccan' ? 'مكية' : 'مدنية',
        juz: item.juz,
        page: pageNumber,
        textTajweed: item.text,
        textUthmani: cleanTajweedString(item.text)
      };
    });

    return {
      pageNumber,
      juzNumber,
      surahs: Array.from(surahMap.values()),
      ayahs
    };
  }

  async getAyahs(surahNumber: number): Promise<Ayah[]> {
    if (this.cache.has(surahNumber)) {
      return this.cache.get(surahNumber)!;
    }

    if (OFFLINE_SURAHS_AYAHS[surahNumber]) {
      const offlineData = OFFLINE_SURAHS_AYAHS[surahNumber];
      this.cache.set(surahNumber, offlineData);
      return offlineData;
    }

    try {
      const response = await fetch(`https://api.alquran.cloud/v1/surah/${surahNumber}/quran-uthmani`);
      if (response.ok) {
        const json = await response.json();
        if (json.data && json.data.ayahs) {
          const ayahs: Ayah[] = json.data.ayahs.map((item: any) => {
            const ayahNum = item.numberInSurah;
            const wordsList = item.text.trim().split(/\s+/).map((w: string, wIdx: number) => ({
              id: wIdx + 1,
              position: wIdx + 1,
              textUthmani: w,
              textSimple: w.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, ''),
            }));

            return {
              numberInSurah: ayahNum,
              surahNumber: surahNumber,
              numberInQuran: item.number,
              textUthmani: item.text,
              textSimple: item.text.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, ''),
              juz: item.juz,
              page: item.page,
              hizbQuarter: item.hizbQuarter,
              sajda: item.sajda || false,
              words: wordsList,
              timings: wordsList.map((w: any, i: number) => ({
                wordIndex: i,
                word: w.textUthmani,
                startMs: i * 800,
                endMs: (i + 1) * 800
              }))
            };
          });

          this.cache.set(surahNumber, ayahs);
          return ayahs;
        }
      }
    } catch (e) {
      console.warn('API network error, fallback to built-in datasets', e);
    }

    const meta = this.getSurahMeta(surahNumber);
    const count = meta ? meta.numberOfAyahs : 7;
    const fallbackAyahs: Ayah[] = Array.from({ length: Math.min(count, 10) }, (_, i) => ({
      numberInSurah: i + 1,
      surahNumber: surahNumber,
      numberInQuran: 1000 + i,
      textUthmani: `آية رقم ${i + 1} من سورة ${meta?.name || ''}`,
      textSimple: `آية رقم ${i + 1}`,
      juz: meta?.juzNumber || 1,
      page: meta?.pageNumber || 1,
      hizbQuarter: 1,
      sajda: false
    }));

    return fallbackAyahs;
  }

  async getAyahTafseer(surahNumber: number, ayahNumber: number): Promise<AyahTafseerResult> {
    const cacheKey = `jood_tafseer_${surahNumber}_${ayahNumber}`;
    try {
      const cached = localStorage.getItem(cacheKey);
      if (cached) {
        return JSON.parse(cached);
      }
    } catch {}

    try {
      const res = await fetch(`https://api.alquran.cloud/v1/ayah/${surahNumber}:${ayahNumber}/ar.muyassar`);
      if (res.ok) {
        const json = await res.json();
        if (json.data && json.data.text) {
          const result: AyahTafseerResult = {
            text: json.data.text,
            edition: json.data.edition?.name || 'التفسير الميسر (مجمع الملك فهد لطباعة المصحف الشريف)'
          };
          try {
            localStorage.setItem(cacheKey, JSON.stringify(result));
          } catch {}
          return result;
        }
      }
    } catch (e) {
      console.warn('Failed to fetch Tafseer', e);
    }

    return {
      text: 'يتعذر جلب التفسير حالياً لعدم توفر اتصال بالشبكة، يرجى التحقق من اتصال الإنترنت.',
      edition: 'التفسير الميسر'
    };
  }

  async searchQuran(query: string): Promise<QuranSearchResult[]> {
    const trimmed = query.trim();
    if (!trimmed || trimmed.length < 2) return [];

    const normQuery = normalizeArabicSearch(trimmed);
    const results: QuranSearchResult[] = [];
    const seenKeys = new Set<string>();

    // 1. Search in offline loaded surahs
    for (const [surahNumStr, ayahs] of Object.entries(OFFLINE_SURAHS_AYAHS)) {
      const sNum = parseInt(surahNumStr);
      const meta = this.getSurahMeta(sNum);
      for (const a of ayahs) {
        const simple = normalizeArabicSearch(a.textSimple || a.textUthmani);
        if (simple.includes(normQuery)) {
          const key = `${sNum}:${a.numberInSurah}`;
          if (!seenKeys.has(key)) {
            seenKeys.add(key);
            results.push({
              surahNumber: sNum,
              surahName: meta?.name || `سورة ${sNum}`,
              ayahNumber: a.numberInSurah,
              textUthmani: a.textUthmani,
              pageNumber: a.page || meta?.pageNumber || 1,
              juzNumber: a.juz || meta?.juzNumber || 1
            });
          }
        }
      }
    }

    // 2. Query AlQuran Cloud Search API across all 6,236 Ayahs
    try {
      const res = await fetch(`https://api.alquran.cloud/v1/search/${encodeURIComponent(trimmed)}/all/quran-uthmani`);
      if (res.ok) {
        const json = await res.json();
        if (json.data && Array.isArray(json.data.matches)) {
          for (const match of json.data.matches.slice(0, 40)) {
            const sNum = match.surah?.number;
            const aNum = match.numberInSurah;
            const key = `${sNum}:${aNum}`;
            if (!seenKeys.has(key)) {
              seenKeys.add(key);
              const meta = this.getSurahMeta(sNum);
              let page = meta?.pageNumber || 1;
              const cacheKey = `${sNum}:${aNum}`;
              if (this.ayahPageMap.has(cacheKey)) {
                page = this.ayahPageMap.get(cacheKey)!;
              }
              results.push({
                surahNumber: sNum,
                surahName: meta?.name || match.surah?.name?.replace(/^سُورَةُ\s+/, '') || `سورة ${sNum}`,
                ayahNumber: aNum,
                textUthmani: match.text,
                pageNumber: page,
                juzNumber: meta?.juzNumber || 1
              });
            }
          }
        }
      }
    } catch (e) {
      console.warn('AlQuran Cloud Search offline/failed', e);
    }

    return results;
  }
}

export const quranApi = new QuranApiService();
