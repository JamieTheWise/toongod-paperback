"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.toongodSourceInfo = void 0;
const paperback_extensions_common_1 = require("paperback-extensions-common");
const BASE_URL = "https://toongod.com";
const HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36",
    Accept: "text/html",
};
exports.toongodSourceInfo = {
    version: "1.0.0",
    name: "Toongod",
    description: "Toongod source",
    author: "custom",
    authorWebsite: BASE_URL,
    icon: `${BASE_URL}/favicon.ico`,
    websiteBaseURL: BASE_URL,
    contentRating: paperback_extensions_common_1.ContentRating.MATURE,
    language: paperback_extensions_common_1.LanguageCode.ENGLISH,
};
class Toongod extends paperback_extensions_common_1.Source {
    constructor(cheerio, requestManager) {
        super(cheerio);
        this.requestManager = requestManager;
    }
    async request(url) {
        const req = {
            url,
            method: "GET",
            headers: HEADERS,
        };
        const res = await this.requestManager.schedule(req, 1);
        return res;
    }
    async getSearchResults(query) {
        var _a;
        const search = (_a = query.title) !== null && _a !== void 0 ? _a : "";
        const res = await this.request(`${BASE_URL}/search?q=${encodeURIComponent(search)}`);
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
    async getMangaDetails(id) {
        const res = await this.request(`${BASE_URL}${id}`);
        const $ = this.cheerio.load(res.data);
        return {
            id,
            titles: [$("h1").first().text().trim()],
            image: $(".manga-img img").attr("src") || "",
            author: $(".author a").text().trim(),
            desc: $(".desc-text").text().trim() ||
                $(".summary").text().trim(),
            status: $(".status").text().toLowerCase().includes("ongoing")
                ? paperback_extensions_common_1.MangaStatus.ONGOING
                : paperback_extensions_common_1.MangaStatus.COMPLETED,
        };
    }
    async getChapters(id) {
        const res = await this.request(`${BASE_URL}${id}`);
        const $ = this.cheerio.load(res.data);
        return $(".chapter-list li a")
            .toArray()
            .map((c, i) => ({
            id: $(c).attr("href") || "",
            mangaId: id,
            name: $(c).text().trim(),
            chapNum: i,
            langCode: paperback_extensions_common_1.LanguageCode.ENGLISH,
        }));
    }
    async getChapterDetails(mangaId, chapterId) {
        const res = await this.request(chapterId);
        const $ = this.cheerio.load(res.data);
        const pages = $(".chapter-img img")
            .toArray()
            .map((img) => $(img).attr("src") ||
            $(img).attr("data-src") ||
            "");
        return {
            id: chapterId,
            mangaId,
            pages,
            longStrip: false,
        };
    }
}
exports.default = Toongod;
