import {
    Source,
    SourceInfo,
    RequestManager,
    MangaStatus,
    LanguageCode,
    ContentRating,
} from "paperback-extensions-common";

const BASE_URL = "https://toongod.com";

const HEADERS = {
    "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36",
    Accept: "text/html",
};

export const toongodSourceInfo: SourceInfo = {
    version: "1.0.0",
    name: "Toongod",
    description: "Toongod source",
    author: "custom",
    authorWebsite: BASE_URL,
    icon: `${BASE_URL}/favicon.ico`,
    websiteBaseURL: BASE_URL,
    contentRating: ContentRating.MATURE,
    language: LanguageCode.ENGLISH,
};

export default class Toongod extends Source {
    requestManager: RequestManager;

    constructor(cheerio: any, requestManager: RequestManager) {
        super(cheerio);
        this.requestManager = requestManager;
    }

    async request(url: string) {
        const req = {
            url,
            method: "GET",
            headers: HEADERS,
        };

        const res = await this.requestManager.schedule(req, 1);
        return res;
    }

    async getSearchResults(query: any) {
        const search = query.title ?? "";

        const res = await this.request(
            `${BASE_URL}/search?q=${encodeURIComponent(search)}`
        );

        const $ = this.cheerio.load(res.data);

        const results = $(".manga-item")
            .toArray()
            .map((m) => ({
                id: $(m).find("a").attr("href") || "",
                title: {
                    text: $(m).find(".title").text().trim(),
                },
                image: $(m).find("img").attr("src") || "",
            }));

        return { results };
    }

    async getMangaDetails(id: string) {
        const res = await this.request(`${BASE_URL}${id}`);
        const $ = this.cheerio.load(res.data);

        return {
            id,
            titles: [$("h1").first().text().trim()],
            image: $(".manga-img img").attr("src") || "",
            author: $(".author a").text().trim(),
            desc:
                $(".desc-text").text().trim() ||
                $(".summary").text().trim(),
            status:
                $(".status").text().toLowerCase().includes("ongoing")
                    ? MangaStatus.ONGOING
                    : MangaStatus.COMPLETED,
        };
    }

    async getChapters(id: string) {
        const res = await this.request(`${BASE_URL}${id}`);
        const $ = this.cheerio.load(res.data);

        return $(".chapter-list li a")
            .toArray()
            .map((c, i) => ({
                id: $(c).attr("href") || "",
                mangaId: id,
                name: $(c).text().trim(),
                chapNum: i,
                langCode: LanguageCode.ENGLISH,
            }));
    }

    async getChapterDetails(mangaId: string, chapterId: string) {
        const res = await this.request(chapterId);
        const $ = this.cheerio.load(res.data);

        const pages = $(".chapter-img img")
            .toArray()
            .map((img) =>
                $(img).attr("src") ||
                $(img).attr("data-src") ||
                ""
            );

        return {
            id: chapterId,
            mangaId,
            pages,
            longStrip: false,
        };
    }
}