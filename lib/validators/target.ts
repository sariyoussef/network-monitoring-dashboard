import { z } from "zod";

const hostnameRegex = /^(?=.{1,253}$)((?!-)[a-zA-Z0-9-]{1,63}(?<!-)\.)+[a-zA-Z]{2,63}$/;
const ipv4Regex = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
const ipv6Regex = /^(?:[A-F0-9]{1,4}:){7}[A-F0-9]{1,4}$/i;

export const TargetSchema = z.object({
    host: z.string().trim().refine(
        (val) => hostnameRegex.test(val) || ipv4Regex.test(val) || ipv6Regex.test(val) || val === "localhost",
        { message: "Must be a valid hostname, IPv4, or IPv6 address without protocols/ports" }
    ),
    name: z.string().trim().max(100).optional(),
});

export type TargetInput = z.infer<typeof TargetSchema>;
