/**
 * Fetch the public IP of the Devcontainer/Server
 */
export async function getPublicIp(): Promise<string> {
    try {
        const controller = new AbortController();
        const id = setTimeout(() => controller.abort(), 3000);
        const res = await fetch('https://api.ipify.org?format=json', { signal: controller.signal });
        clearTimeout(id);
        const data = await res.json();
        return data.ip;
    } catch (error) {
        return 'Unknown';
    }
}
