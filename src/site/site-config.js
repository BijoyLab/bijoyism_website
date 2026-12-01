// The English and Chinese markets have separate canonical domains. Language
// changes still use a relative path so the visitor stays on the current host.
export const siteConfig={origin:'https://bijoyism.cc',origins:{en:'https://bijoyism.cc',zh:'https://bijoyism.cn'},supportEmail:'support@bijoyism.cn',reviewedOn:'2026-10-14'};
export const localizedUrl=(lang,route='')=>`${siteConfig.origins[lang]}/${lang}/${route}${route?'/':''}`;
export const languageAlternates=route=>({en:localizedUrl('en',route),'zh-CN':localizedUrl('zh',route),'x-default':localizedUrl('en',route)});
export const hostLocale=host=>String(host||'').split(':')[0].toLowerCase().replace(/^www\./,'')==='bijoyism.cn'?'zh':'en';
export const marketLocale=(host,country='')=>String(country).toUpperCase()==='CN'?'zh':String(country).trim()&&String(country).toUpperCase()!=='XX'?'en':hostLocale(host);
export function languageUrl(lang,route='',search='',hash=''){
 const path=`/${lang}/${route}${route?'/':''}${search}${hash}`;
 // Use a relative URL so language switching never changes the current host.
 return path;
}
