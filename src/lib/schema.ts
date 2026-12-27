import { origin } from "@/lib/articles";
import { site } from "@/lib/site";

export const organizationId = origin + "/#organization";

/** Uses only details already published on the contact page. */
export const organization = {
  "@type": "EducationalOrganization",
  "@id": organizationId,
  name: site.name,
  url: origin + "/",
  logo: origin + "/images/logo-original.png",
  telephone: site.phone,
  email: site.email,
  address: {
    "@type": "PostalAddress",
    streetAddress: site.addressLines[0],
    addressLocality: "Singapore",
    postalCode: "188979",
    addressCountry: "SG",
  },
  sameAs: [site.instagram, site.linkedin],
};

export function breadcrumbs(items: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: origin + item.path,
    })),
  };
}
