import { describe, it, expect } from 'vitest';
import { TargetSchema } from './target';

describe('TargetSchema Validator', () => {
    it('validates correct hostnames', () => {
        expect(TargetSchema.safeParse({ host: 'example.com' }).success).toBe(true);
        expect(TargetSchema.safeParse({ host: 'localhost' }).success).toBe(true);
        expect(TargetSchema.safeParse({ host: 'sub.domain.co.uk' }).success).toBe(true);
    });

    it('validates correct IP addresses', () => {
        expect(TargetSchema.safeParse({ host: '192.168.1.1' }).success).toBe(true);
        expect(TargetSchema.safeParse({ host: '8.8.8.8' }).success).toBe(true);
        expect(TargetSchema.safeParse({ host: '2606:4700:4700::1111' }).success).toBe(true);
    });

    it('rejects invalid domains/IPs', () => {
        expect(TargetSchema.safeParse({ host: 'http://example.com' }).success).toBe(false);
        expect(TargetSchema.safeParse({ host: 'example.com/path' }).success).toBe(false);
        expect(TargetSchema.safeParse({ host: '192.168.1.999' }).success).toBe(false);
        expect(TargetSchema.safeParse({ host: 'invalid domain' }).success).toBe(false);
        expect(TargetSchema.safeParse({ host: 'a; rm -rf /' }).success).toBe(false); // check injection pattern
    });
});
