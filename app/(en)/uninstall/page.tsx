import type { Metadata } from "next";
import UninstallContent from "./uninstall-content";
import { en } from "@/app/i18n/pages/uninstall";
import { pageMetadata } from "@/app/i18n/page-metadata";
import { LOCALE_CODES } from "@/app/i18n/config";

export const metadata: Metadata = pageMetadata({
  path: "/uninstall",
  locale: "en",
  ...en.meta,
  noindex: true,
});

// The extension always opens /uninstall (English). Before React starts, send
// the user to the uninstall page in their Chrome language, keeping the query
// (uid, v, …): `bl` is the extension's navigator.language, and the tab's own
// navigator.languages is the fallback (links from brand-new installs lack bl).
// Running before hydration means this page never logs the uninstall, so the
// localized page logs it once. English, and languages the site doesn't have,
// stay here.
const pickLocaleScript = `(function(){try{
var L=${JSON.stringify(LOCALE_CODES)};
var q=new URLSearchParams(location.search);
var c=[q.get("bl")].concat(navigator.languages||[],navigator.language);
function m(t){if(!t)return null;t=String(t).replace("_","-");var x=t.toLowerCase();
if(x.indexOf("en")===0)return x==="en-gb"?"en-GB":"en";
if(x.indexOf("zh")===0)return /tw|hk|mo|hant/.test(x)?"zh-TW":"zh-CN";
if(x.indexOf("pt")===0)return x==="pt-pt"?"pt-PT":"pt-BR";
if(x==="nb"||x==="nn"||x.indexOf("nb-")===0||x.indexOf("nn-")===0)return "no";
if(x==="iw")return "he";
var b=x.split("-")[0];for(var i=0;i<L.length;i++){if(L[i].toLowerCase()===b)return L[i];}return null;}
for(var i=0;i<c.length;i++){var l=m(c[i]);if(l){if(l!=="en"){window.__funlingoUninstallRedirect=true;location.replace("/"+l+"/uninstall"+location.search+location.hash);}return;}}
}catch(e){}})();`;

export default function UninstallPage() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: pickLocaleScript }} />
      <UninstallContent s={en} />
    </>
  );
}
