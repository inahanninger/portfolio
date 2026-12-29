import type { APIRoute } from 'astro';
import {navigation,path} from '../site';
export const GET: APIRoute = ({site}) => {
  const urls=navigation.map(([,url])=>'<url><loc>'+new URL(path(url),site).href+'</loc></url>');
  return new Response('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.join('\n')+'\n</urlset>',{headers:{'Content-Type':'application/xml'}});
};
