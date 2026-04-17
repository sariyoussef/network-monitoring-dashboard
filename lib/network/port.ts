import net from 'net';

/**
 * Perform a TCP port check
 * @param host Hostname or IP
 * @param port Port to check
 * @param timeoutMs Timeout in ms
 */
export async function runPortCheck(host: string, port: number, timeoutMs = 2000): Promise<{ isOpen: boolean, latencyMs: number }> {
    return new Promise((resolve) => {
        const start = Date.now();
        const socket = new net.Socket();
        let isResolved = false;

        const finalize = (isOpen: boolean) => {
            if (isResolved) return;
            isResolved = true;
            socket.destroy();
            resolve({ isOpen, latencyMs: Date.now() - start });
        };

        socket.setTimeout(timeoutMs);

        socket.on('connect', () => finalize(true));
        socket.on('timeout', () => finalize(false));
        socket.on('error', () => finalize(false));

        socket.connect(port, host);
    });
}
