/**
 * Perform an HTTP/HTTPS check
 * @param host Hostname or IP
 */
export async function runHttpCheck(host: string): Promise<{ isUp: boolean, status: number, latencyMs: number, details: string }> {
    const url = host.startsWith('http') ? host : `https://${host}`;
    const start = Date.now();

    try {
        const controller = new AbortController();
        const id = setTimeout(() => controller.abort(), 3000);

        const response = await fetch(url, { signal: controller.signal, redirect: 'follow' });
        clearTimeout(id);

        return {
            isUp: response.ok,
            status: response.status,
            latencyMs: Date.now() - start,
            details: response.statusText
        };
    } catch (error: any) {
        return {
            isUp: false,
            status: 0,
            latencyMs: Date.now() - start,
            details: error.name === 'AbortError' ? 'Timeout' : error.message
        };
    }
}
