import type { APIRoute } from 'astro';
import {path} from '../site';
export const GET: APIRoute=({site})=>new Response('User-agent: *\nAllow: /\nSitemap: '+new URL(path('sitemap.xml'),site)+'\n');
