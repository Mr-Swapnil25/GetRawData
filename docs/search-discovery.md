The production build emits /sitemap.xml, /robots.txt, /llms.txt and /llm.txt. Page metadata is in src/layouts/Base.astro and its shared 1200 × 630 image is public/social.png.

For Bing XML verification, add https://getrawdata.xyz in Bing Webmaster Tools, download its BingSiteAuth.xml and place that exact file in public/ before rebuilding. The example in docs is for reference. Deploy the build to the host serving getrawdata.xyz, verify ownership in Bing and submit https://getrawdata.xyz/sitemap.xml.
