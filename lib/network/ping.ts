import ping from 'ping';
import net from 'net';

/**
 * Perform a TCP reachability check (ping fallback)
 * @param host Hostname or IP
 * @param port Port to check (default 80)
 * @param timeoutMs Timeout in ms
 */
export async function checkTcpConnect(host: string, port = 80, timeoutMs = 2000): Promise<{ alive: boolean, time: number }> {
    return new Promise((resolve) => {
        const start = Date.now();
        const socket = new net.Socket();
        let isResolved = false;

        const finalize = (alive: boolean) => {
            if (isResolved) return;
            isResolved = true;
            socket.destroy();
            resolve({ alive, time: Date.now() - start });
        };

        socket.setTimeout(timeoutMs);

        socket.on('connect', () => finalize(true));
        socket.on('timeout', () => finalize(false));
        socket.on('error', () => finalize(false));

        socket.connect(port, host);
    });
}

/**
 * Perform an ICMP ping securely using 'ping' package
 * If ICMP requires root privileges or fails, falls back to TCP 80 connect
 */
export async function runPingCheck(host: string): Promise<{ alive: boolean, latencyMs: number, usedFallback: boolean }> {
    try {
        const res = await ping.promise.probe(host, {
            timeout: 2,
            extra: ['-c', '1']
        });

        if (res.alive) {
            return { alive: true, latencyMs: parseInt(res.time as string, 10) || 0, usedFallback: false };
        }
    } catch (err) {
        console.error(`ICMP Ping failed for ${host}, trying fallback`, err);
    }

    // Fallback to TCP port 80 if ICMP is down or failed (e.g. permission issues in Devcontainer)
    console.log(`Using TCP fallback for ${host}`);
    const tcpRes = await checkTcpConnect(host, 80, 2000);

    if (tcpRes.alive) {
        return { alive: true, latencyMs: tcpRes.time, usedFallback: true };
    }

    // Try 443 just in case
    const tcpResSsl = await checkTcpConnect(host, 443, 2000);
    return { alive: tcpResSsl.alive, latencyMs: tcpResSsl.time, usedFallback: true };
}
