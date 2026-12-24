/**
 * Toplayıcının HTTP katmanı.
 *
 * Üç şeyi garanti eder:
 *   1. Her istekten önce robots.txt kontrol edilir.
 *   2. İstekler arasında en az 1 saniye beklenir.
 *   3. User-Agent açıkça kim olduğumuzu söyler.
 *
 * robots.txt kontrolü ÇALIŞMA ANINDA yapılıyor, bir kerelik elle kontrol
 * olarak değil. Sebebi: bir kaynak politikasını değiştirirse toplayıcı
 * kendiliğinden durmalı. Tarım ve Orman Bakanlığı'nı bu kontrol eledi
 * (bkz. types.ts'teki not); aynı şey seçtiğimiz kaynakların başına
 * gelirse kimsenin fark etmesini beklemeden duracağız.
 */

/** Kim olduğumuzu açıkça söyleyen User-Agent. */
export const USER_AGENT =
    "HanimeliBot/1.0 (+https://github.com/ZerrinSude/hanimeli; bitirme projesi)";

/** robots.txt eşleştirmesinde kullanılan sade ad. */
const UA_TOKEN = "hanimelibot";

/** İstekler arası asgari bekleme. */
const MIN_REQUEST_GAP_MS = 1000;

const REQUEST_TIMEOUT_MS = 20000;

/** 5xx durumunda kaç kez daha denensin. */
const MAX_RETRIES = 2;

export function cleanText(value: string): string {
    return value.replace(/\s+/g, " ").trim();
}

/* ------------------------------------------------------------------ */
/* Hız sınırı                                                          */
/* ------------------------------------------------------------------ */

let lastRequestAt = 0;

function sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Sıradaki isteğe kadar bekler.
 *
 * Global (host başına değil) uygulanıyor: iki kaynak da aynı anda
 * zorlanmasın, toplam yük öngörülebilir kalsın.
 */
async function throttle(): Promise<void> {
    const waitFor = lastRequestAt + MIN_REQUEST_GAP_MS - Date.now();

    if (waitFor > 0) {
        await sleep(waitFor);
    }

    lastRequestAt = Date.now();
}

/* ------------------------------------------------------------------ */
/* robots.txt                                                          */
/* ------------------------------------------------------------------ */

type RobotsRule = { allow: boolean; pattern: RegExp; length: number };

type RobotsGroup = { agents: string[]; rules: RobotsRule[] };

type RobotsPolicy = {
    /** Hiç grup eşleşmiyorsa serbesttir; bu alan o durumda null kalır. */
    group: RobotsGroup | null;
    /** Dosya alınamadıysa doldurulur; o hâlde erişim reddedilir. */
    error: string | null;
};

const robotsCache = new Map<string, RobotsPolicy>();

/**
 * robots.txt yol desenini düzenli ifadeye çevirir.
 *
 * Desteklenenler: `*` (herhangi bir dizi) ve sondaki `$` (dize sonu).
 * Desen her zaman yolun başına sabitlenir.
 */
function pathToRegExp(pattern: string): RegExp {
    const anchoredEnd = pattern.endsWith("$");
    const body = anchoredEnd ? pattern.slice(0, -1) : pattern;

    const escaped = body
        .replace(/[.+?^${}()|[\]\\]/g, "\\$&")
        .replace(/\*/g, ".*");

    return new RegExp(`^${escaped}${anchoredEnd ? "$" : ""}`);
}

function parseRobots(text: string): RobotsGroup[] {
    const groups: RobotsGroup[] = [];
    let current: RobotsGroup | null = null;
    let lastLineWasAgent = false;

    for (const rawLine of text.split(/\r?\n/)) {
        // Yorumları ve BOM'u at.
        const line = rawLine.replace(/^﻿/, "").split("#")[0].trim();

        if (!line) continue;

        const separator = line.indexOf(":");
        if (separator === -1) continue;

        const field = line.slice(0, separator).trim().toLowerCase();
        const value = line.slice(separator + 1).trim();

        if (field === "user-agent") {
            // Arka arkaya gelen user-agent satırları aynı gruba aittir.
            if (!current || !lastLineWasAgent) {
                current = { agents: [], rules: [] };
                groups.push(current);
            }

            current.agents.push(value.toLowerCase());
            lastLineWasAgent = true;
            continue;
        }

        lastLineWasAgent = false;

        if (!current) continue;

        if (field === "allow" || field === "disallow") {
            // "Disallow:" (boş değer) "her şeye izin ver" demektir.
            if (field === "disallow" && value === "") continue;
            if (value === "") continue;

            current.rules.push({
                allow: field === "allow",
                pattern: pathToRegExp(value),
                length: value.length,
            });
        }
    }

    return groups;
}

/**
 * Bizi ilgilendiren grubu seçer.
 *
 * Önce adımızı anan grup, yoksa `*` grubu. İkisi de yoksa null döner ve
 * erişim serbest sayılır (standart böyle: eşleşen grup yoksa kısıt yok).
 */
function selectGroup(groups: RobotsGroup[]): RobotsGroup | null {
    const named = groups.find((group) =>
        group.agents.some(
            (agent) => agent !== "*" && UA_TOKEN.includes(agent)
        )
    );

    if (named) return named;

    return groups.find((group) => group.agents.includes("*")) ?? null;
}

async function loadRobots(origin: string): Promise<RobotsPolicy> {
    const cached = robotsCache.get(origin);
    if (cached) return cached;

    let policy: RobotsPolicy;

    try {
        const response = await fetch(`${origin}/robots.txt`, {
            headers: { "User-Agent": USER_AGENT, Accept: "text/plain" },
            signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        });

        if (response.status === 404 || response.status === 410) {
            // robots.txt yok: kısıt da yok.
            policy = { group: null, error: null };
        } else if (response.ok) {
            const groups = parseRobots(await response.text());
            policy = { group: selectGroup(groups), error: null };
        } else {
            // 403, 5xx vb. BELİRSİZ durumda erişmemeyi seçiyoruz.
            policy = {
                group: null,
                error: `robots.txt okunamadı (HTTP ${response.status})`,
            };
        }
    } catch (error) {
        policy = {
            group: null,
            error:
                "robots.txt alınamadı: " +
                (error instanceof Error ? error.message : String(error)),
        };
    }

    robotsCache.set(origin, policy);
    return policy;
}

export type RobotsVerdict = {
    allowed: boolean;
    reason: string;
};

/** Bir adresin robots.txt'ye göre çekilebilir olup olmadığını söyler. */
export async function checkRobots(
    targetUrl: string
): Promise<RobotsVerdict> {
    const url = new URL(targetUrl);
    const policy = await loadRobots(url.origin);

    if (policy.error) {
        return { allowed: false, reason: policy.error };
    }

    if (!policy.group) {
        return {
            allowed: true,
            reason: "robots.txt bizi kapsayan bir kural içermiyor",
        };
    }

    const path = url.pathname + url.search;

    // Standart: en UZUN eşleşen kural kazanır, eşitlikte Allow öncelikli.
    let best: RobotsRule | null = null;

    for (const rule of policy.group.rules) {
        if (!rule.pattern.test(path)) continue;

        if (
            !best ||
            rule.length > best.length ||
            (rule.length === best.length && rule.allow && !best.allow)
        ) {
            best = rule;
        }
    }

    if (!best) {
        return { allowed: true, reason: "eşleşen kural yok" };
    }

    return best.allow
        ? { allowed: true, reason: "Allow kuralı eşleşti" }
        : { allowed: false, reason: "Disallow kuralı eşleşti" };
}

/* ------------------------------------------------------------------ */
/* Sayfa çekme                                                         */
/* ------------------------------------------------------------------ */

export class RobotsDisallowedError extends Error {
    constructor(url: string, reason: string) {
        super(`robots.txt izin vermiyor: ${url} (${reason})`);
        this.name = "RobotsDisallowedError";
    }
}

/**
 * robots.txt'yi doğrulayıp, hız sınırına uyarak HTML çeker.
 *
 * 5xx durumunda üstel geri çekilmeyle yeniden dener; 4xx'te denemez,
 * çünkü tekrar denemek sonucu değiştirmez.
 */
export async function fetchHtml(url: string): Promise<string> {
    const verdict = await checkRobots(url);

    if (!verdict.allowed) {
        throw new RobotsDisallowedError(url, verdict.reason);
    }

    let lastError: unknown;

    for (let attempt = 0; attempt <= MAX_RETRIES; attempt += 1) {
        await throttle();

        try {
            const response = await fetch(url, {
                headers: {
                    "User-Agent": USER_AGENT,
                    Accept: "text/html,application/xhtml+xml",
                    "Accept-Language": "tr-TR,tr;q=0.9",
                },
                signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
            });

            if (response.ok) {
                return response.text();
            }

            if (response.status < 500) {
                throw new Error(`HTTP ${response.status}`);
            }

            lastError = new Error(`HTTP ${response.status}`);
        } catch (error) {
            lastError = error;

            // Zaman aşımı ve ağ hataları yeniden denemeye değer.
            if (error instanceof Error && error.message.startsWith("HTTP 4")) {
                throw error;
            }
        }

        if (attempt < MAX_RETRIES) {
            await sleep(1000 * 2 ** attempt);
        }
    }

    throw lastError instanceof Error
        ? lastError
        : new Error(String(lastError));
}
