import dns from 'node:dns/promises';

/**
 * Perform a DNS Lookup for A and AAAA records
 * @param host Hostname
 */
export async function runDnsCheck(host: string): Promise<{ resolved: boolean, addresses: string[], latencyMs: number, details: string }> {
    const start = Date.now();
    try {
        const results = await dns.resolve(host, 'ANY');
        const addresses = results
            .filter(r => r.type === 'A' || r.type === 'AAAA')
            // @ts-ignore
            .map(r => r.address || r.value);

        return {
            resolved: addresses.length > 0,
            addresses: addresses as string[],
            latencyMs: Date.now() - start,
            details: addresses.length > 0 ? `Resolved to ${addresses.length} addresses` : 'No A/AAAA records found'
        };
    } catch (error: any) {
        try {
            // Fallback to simple lookup if ANY is not supported or fails
            const start2 = Date.now();
            const res = await dns.lookup(host);
            return {
                resolved: true,
                addresses: [res.address],
                latencyMs: Date.now() - start2 + (Date.now() - start),
                details: `Resolved via fallback`
            };
        } catch (fallbackError: any) {
            return {
                resolved: false,
                addresses: [],
                latencyMs: Date.now() - start,
                details: fallbackError.message
            };
        }
    }
}
