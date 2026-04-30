// Mock for uuid package
export const v4 = () => 'mock-uuid-1234';
export const MAX = '6ba7b810-9dad-11d1-80b4-00c04fd430c8';
export const NIL = '00000000-0000-0000-0000-000000000000';
export const parse = (uuid: string) => Buffer.from(uuid.replace(/-/g, ''), 'hex');
export const stringify = (buf: Buffer) => {
  const str = buf.toString('hex');
  return `${str.slice(0, 8)}-${str.slice(8, 12)}-${str.slice(12, 16)}-${str.slice(16, 20)}-${str.slice(20)}`;
};
export const validate = (uuid: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(uuid);
export const version = (uuid: string) => 4;
export const v1 = () => 'mock-uuid-v1';
export const v3 = () => 'mock-uuid-v3';
export const v5 = () => 'mock-uuid-v5';

export default { v4, v1, v3, v5, MAX, NIL, parse, stringify, validate, version };
