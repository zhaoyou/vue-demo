import type { Role } from '@/types/permission';

// token 负载模型：演示项目中用于权限与过期判断。
export interface TokenPayload {
  userId: string;
  username: string;
  displayName: string;
  role: Role;
  iat: number;
  exp: number;
}

// Base64URL 编码：用于模拟 JWT 的 header/payload 结构。
function toBase64Url(value: string) {
  const bytes = new TextEncoder().encode(value);
  let binary = '';
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });

  return btoa(binary)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

// Base64URL 解码：解析 token payload。
function fromBase64Url(value: string) {
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

// 生成演示 token（仅用于本地 Mock，不可用于生产安全场景）。
export function createDemoToken(payload: TokenPayload) {
  const header = toBase64Url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = toBase64Url(JSON.stringify(payload));
  return `${header}.${body}.demo-signature`;
}

// 解析 token 中的 payload，用于获取角色和过期时间。
export function parseTokenPayload(token: string): TokenPayload | null {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length < 2) return null;

  try {
    const json = fromBase64Url(parts[1]);
    return JSON.parse(json) as TokenPayload;
  } catch {
    return null;
  }
}
