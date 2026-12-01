import { HtmlBasePlugin } from "@11ty/eleventy";
import site from "./src/_data/site.js";

export default function (eleventyConfig) {
  eleventyConfig.addPlugin(HtmlBasePlugin);
  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });
  eleventyConfig.addPassthroughCopy("src/*.txt");
  eleventyConfig.addWatchTarget("data/cities/");

  eleventyConfig.addFilter("displayDate", (value) => {
    if (!value) return "";
    const d = new Date(`${String(value).slice(0, 10)}T12:00:00`);
    if (Number.isNaN(d.getTime())) return String(value);
    return d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
  });
  eleventyConfig.addFilter("cityPath", (city) => `/${city.state.toLowerCase()}/${city.citySlug}/`);
  // Absolute URL on the canonical site (site.url already includes the project path).
  eleventyConfig.addFilter("absoluteUrl", (p, base) => {
    const root = String(base || site.url).replace(/\/$/, "");
    return root + (String(p).startsWith("/") ? p : `/${p}`);
  });
  eleventyConfig.addFilter("slugifyId", (name) =>
    String(name).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")
  );
  eleventyConfig.addFilter("jsonLd", (obj) => JSON.stringify(obj).replace(/</g, "\\u003c"));

  eleventyConfig.addFilter("breadcrumbJsonLd", (crumbs) => ({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: site.url + c.url,
    })),
  }));

  eleventyConfig.addFilter("cityJsonLd", (city) => ({
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `${site.listingNoun} in ${city.city}, ${city.state}`,
    url: `${site.url}/${city.state.toLowerCase()}/${city.citySlug}/`,
    dateModified: city.lastUpdated,
    numberOfItems: city.listings.length,
    itemListElement: city.listings.map((l, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": site.schemaType || "LocalBusiness",
        name: l.name,
        url: l.website || (l.sources[0] && l.sources[0].url),
        telephone: l.phone || undefined,
        address: l.address
          ? { "@type": "PostalAddress", streetAddress: l.address.street, addressLocality: l.address.locality, addressRegion: l.address.region, postalCode: l.address.postalCode, addressCountry: "US" }
          : undefined,
      },
    })),
  }));

  eleventyConfig.addFilter("faqJsonLd", (faqs) => ({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  }));

  return {
    dir: { input: "src", includes: "_includes", data: "_data", output: "dist" },
    pathPrefix: site.pathPrefix,
    templateFormats: ["njk", "md", "html"],
    htmlTemplateEngine: "njk",
    markdownTemplateEngine: "njk",
  };
}
