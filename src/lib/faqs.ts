import type { Brand, Faq, Industry, Platform, Product, ProductCategory } from "./types";
import { ADDRESS_LINE, SITE } from "./site";

const five = (list: Faq[], where: string): Faq[] => {
  if (list.length !== 5) throw new Error(`${where}: expected exactly 5 FAQs, got ${list.length}`);
  return list;
};
const f = (q: string, a: string): Faq => ({ q, a });
const join = (xs: string[]) => (xs.length > 1 ? `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}` : xs[0] ?? "");

export const HOME_FAQS = five([
  f("What does Turbospare supply?", "Turbospare is a Houston, Texas supplier that handles quotation requests for aircraft, aircraft engine and gas turbine spare parts. Our catalogue is organised into product categories, engine platforms and manufacturer references. We are an independent supplier, not a manufacturer, and manufacturer names on this site are used only to identify parts."),
  f("How do I request a quote for an aircraft spare part?", "Use the Request a Quote button or the quote form and provide the part number, equipment model, quantity, required condition and delivery location. Our sales team checks sourcing and replies by email with availability, condition, documentation and commercial terms."),
  f("Can I buy parts online or see prices on this website?", "No. Turbospare is a quotation-based business, so there is no cart or online checkout. Pricing and availability depend on the part, its condition and the documentation you need, and they are confirmed in a written quotation."),
  f("What information do you need to quote a part accurately?", "The manufacturer part number, the engine, turbine or aircraft model, the quantity, the condition and release documents you require, and your delivery location. Serial numbers, NSN and CAGE code are useful when you have them."),
  f("Can I send an NSN or CAGE code instead of a part number?", "Yes. You can submit an NSN, CAGE code, drawing number or part number, and we will check what the request resolves to. Where identifiers conflict, we will say so in our reply before the quote proceeds."),
], "home");

export const ABOUT_FAQS = five([
  f("Where is Turbospare located?", `Our office is at ${ADDRESS_LINE}. You can reach the sales team by phone on ${SITE.phone} or by email at ${SITE.email}.`),
  f("Is Turbospare an OEM or an authorised distributor?", "Turbospare is an independent supplier. We do not claim to be a manufacturer, and we do not state any manufacturer authorisation on this website. If a particular part is offered under a specific approval or traceability route, the quotation will say so."),
  f("Which industries does Turbospare support?", "We handle requests from power generation, oil and gas, marine and offshore, commercial aviation and MRO, helicopter and rotorcraft, business aviation, government supply and industrial operators."),
  f("How can I contact the sales team?", `Email ${SITE.email}, call ${SITE.phone}, or use the quote form. For urgent aircraft-on-ground needs, call and mark the written request as AOG.`),
  f("Do you work with buyers outside the United States?", "Yes, we accept enquiries from buyers anywhere. Shipping method, export documentation and any export-control steps are agreed for each order and depend on the part and destination."),
], "about");

export const PRODUCTS_FAQS = five([
  f("What product categories does Turbospare cover?", "Thirteen categories, including aircraft engine parts, turbine engine components, APU components, fuel system, hydraulic, electrical, avionics and landing gear components, aircraft and engine accessories, consumables and a Hot Stock group of frequently requested turbine parts."),
  f("Does a product listing mean the part is in stock?", "No. Listings are catalogue references that help you identify a part and start a request. Availability, condition and lead time are confirmed by quote."),
  f("How are products organised on this site?", "By category, by part type, and by manufacturer reference. Each product page carries the part number, type, related parts and a quote form that already contains the part details."),
  f("What do FSG and FSC mean?", "Federal Supply Group (FSG) and Federal Supply Class (FSC) are the first two and four digits of the classification system used in government cataloguing. They group parts by function and appear at the start of every NSN."),
  f("Can I request a part that is not listed?", "Yes. The catalogue is a starting point. Send the part number and equipment details through the quote form and we will check whether the part can be sourced."),
], "products");

export const CATEGORIES_FAQS = five([
  f("How are the spare part categories organised?", "Categories are grouped by what buyers search for: aero-derivative and heavy-duty gas turbine platforms, aircraft engines, hot gas path hardware, control and monitoring, rotating and support components, power generation auxiliaries, procurement services, aviation test equipment and broad turbine spare part families."),
  f("Does a category page show stock or prices?", "No. Turbospare is quotation based. Category pages list part numbers so you can identify what you need. Availability, condition, documentation and commercial terms are confirmed in a written quotation."),
  f("What if my part is not in the category I expected?", "Send the part number and equipment model through the quote form. Many parts are requested under more than one platform or part group, and we check the request against manufacturer data rather than the category it was found in."),
  f("Can I search by NSN, CAGE code or a cross-reference?", "Yes. The Procurement Services group covers NSN-referenced, CAGE code, obsolete and cross-reference requests. Send whichever identifier you have and we will check what it resolves to."),
  f("Does a category page confirm that a part fits my engine?", "No. Category pages describe how requests are structured for each family. Fitment is confirmed by comparing your part number and equipment configuration with manufacturer data during quotation."),
], "categories");

export const PLATFORMS_FAQS = five([
  f("Which engine and turbine platforms can I request parts for?", "The category pages cover aero-derivative turbines such as the LM2500, LM6000, FT8 and RB211, heavy-duty industrial turbines such as GE Frame 5, 6B and 7EA and Solar units, and aircraft engines such as the PT6A, CFM56, JT8D and T56."),
  f("What is the difference between aero-derivative, industrial and aircraft engines?", "Aero-derivative turbines adapt an aircraft engine design for power generation, marine or mechanical drive. Heavy-duty industrial turbines are designed for stationary service from the start. Aircraft engines are certified for flight and maintained to aviation regulations."),
  f("Does a category page confirm that a part fits my engine?", "No. Category pages describe how requests are structured for each engine family. Fitment is confirmed by comparing your part number and engine configuration with manufacturer data during quotation."),
  f("What do I need to send for an engine part request?", "The engine model and series, serial number if the part is configuration dependent, part number, stage or position, quantity, condition and documentation requirements."),
  f("Can you quote parts for an engine that is not listed?", "Yes. The list shows common families, not limits. Send the engine model and part number and we will check the request."),
], "platforms");

export const BRANDS_FAQS = five([
  f("Is Turbospare an authorised distributor of these manufacturers?", "No authorisation is claimed on this site. Manufacturer names identify the family of part numbers a request refers to. If a quotation involves a manufacturer-approved source, the quotation will state it."),
  f("Why are manufacturer names listed on this website?", "Buyers search by manufacturer and part number, so names are used for identification only. All trademarks belong to their owners, and Turbospare is not affiliated with them."),
  f("What is the difference between OEM parts and PMA parts?", "OEM parts are made by or for the original manufacturer. PMA parts are produced by other companies under an FAA Parts Manufacturer Approval. Which is acceptable depends on your regulator and your maintenance programme, so state your requirement in the request."),
  f("Can I ask for a specific manufacturer's part?", "Yes. Give the manufacturer part number, and say whether alternates are acceptable. We will only offer an alternate with supporting documentation for you to assess."),
  f("Where can I find official manufacturer information?", "Each brand page links to the manufacturer's official website. For technical data, use the manufacturer's manuals and service documents."),
], "brands");

export const INDUSTRIES_FAQS = five([
  f("Which industries does Turbospare serve?", "Power generation, oil and gas, marine and offshore, commercial aviation and MRO, helicopter and rotorcraft, business and general aviation, government and defense supply, and industrial mechanical drive."),
  f("Do requirements differ between aviation and industrial customers?", "Yes. Aviation buyers often need regulatory release documents for each part, while industrial buyers focus on outage schedules, OEM part numbers and inspection reports. State your requirements in the request."),
  f("Can one request cover parts for several machines?", "Yes. Use the bulk order option and list each part number with its equipment model and quantity."),
  f("How should I flag an urgent requirement?", "Mark the request urgent or AOG, state the deadline and call the sales team. The reply will state what can realistically be achieved."),
  f("Do you handle export-controlled or government requirements?", "We can discuss them. Export controls, end-use statements and similar steps may apply, and they are agreed before any order proceeds."),
], "industries");

export const QUALITY_FAQS = five([
  f("What certifications does Turbospare hold?", `We do not publish certification claims on this website until they are verified. To receive our current capability statement and any quality-system documentation, email ${SITE.email}.`),
  f("What documents can accompany a part?", "Typical examples are a certificate of conformance, an authorised release certificate such as FAA Form 8130-3 or EASA Form 1, and overhaul or test records for repaired items. What is available is confirmed for each part."),
  f("What is traceability and why do I need it?", "Traceability is the documented chain of custody from manufacture to delivery. It is critical for life-limited parts and for proving airworthiness."),
  f("How do you check that the part number is correct?", "We compare the requested part number, equipment model and any serial or configuration data with the identifiers in the request. If anything conflicts, we raise it before quoting."),
  f("What if the delivered part does not match the paperwork?", "Return and inspection terms are agreed in the quotation. Please raise any discrepancy straight away so that it can be reviewed against the order."),
], "quality");

export const CONTACT_FAQS = five([
  f("How do I contact the Turbospare sales team?", `Email ${SITE.email}, call ${SITE.phone}, or use the form on this page. The form opens a pre-filled email in Gmail.`),
  f("What should I include in my message?", "Part number, equipment model, quantity, condition and documents required, and your delivery location. The more complete the message, the faster we can respond."),
  f("Where is the Turbospare office?", `${ADDRESS_LINE}.`),
  f("Can I visit the office?", "Please arrange a visit in advance by phone or email, as we do not publish walk-in hours."),
  f("How fast will I receive a reply?", "Response time depends on how quickly sourcing checks can be completed. For urgent or AOG requests, call as well as email, and state the deadline."),
], "contact");

export const QUOTE_FAQS = five([
  f("Does requesting a quote commit me to a purchase?", "No. A quote request is an enquiry, not an order. An order proceeds only after you accept a written quotation."),
  f("What happens after I submit the quote form?", "Your details are placed in a new Gmail message addressed to our sales team. Check the draft and press Send, and we will reply by email."),
  f("Can I attach a drawing, photo or parts list?", "Gmail's compose link cannot attach files automatically. The form notes the file name in the message and you attach the file in the Gmail window before sending."),
  f("Can I request many part numbers at once?", "Yes. Choose Bulk Order Inquiry and list the part numbers, quantities and equipment models in the message, or attach a spreadsheet."),
  f("Why is there no price or add-to-cart option?", "Aircraft and turbine parts vary by condition, documentation and availability, so pricing is confirmed individually in a written quotation."),
], "quote");

export const BLOG_FAQS = five([
  f("What topics does the Turbospare resource centre cover?", "Procurement practice, part identification, documentation and condition terms for aircraft and turbine spare parts."),
  f("Who writes these articles?", "The Turbospare team. Articles explain general industry practice and are not a substitute for manufacturer manuals or regulatory guidance."),
  f("Are the articles technical or regulatory advice?", "No. They are general buyer guidance. Always follow your maintenance organisation's procedures and your regulator's requirements."),
  f("How often is the resource centre updated?", "New articles are published when there is a topic worth explaining. Each article shows its publication and update dates."),
  f("Can I suggest a topic?", `Yes. Send suggestions to ${SITE.email}.`),
], "blog");

export const FSG_FAQS = five([
  f("What is a Federal Supply Group?", "An FSG is the two-digit grouping used in government cataloguing to classify items by broad function, such as engines and turbines or valves."),
  f("What is a Federal Supply Class?", "An FSC is a four-digit class within a group. The first two digits are the FSG. It is the first segment of every National Stock Number."),
  f("How does an NSN relate to these groups?", "An NSN has 13 digits in a 4-2-3-4 pattern. The first four digits are the FSC. The remaining nine form the National Item Identification Number."),
  f("Does a group listing mean parts are in stock?", "No. These are catalogue groupings. Availability is confirmed by quote."),
  f("Can I request a part using only its NSN?", "Yes. Send the NSN, and any part number or CAGE code you have, and we will check what it resolves to."),
], "fsg");

export const SITEMAP_FAQS = five([
  f("What is the HTML sitemap for?", "It lists the main sections of the site and links to every product directory page so that visitors can find any page quickly."),
  f("Where is the XML sitemap?", `The XML sitemap index is at ${SITE.url}/sitemap.xml. It links to separate files that each stay below the protocol limit of 50,000 URLs.`),
  f("Why are product directory pages split into several pages?", "A large catalogue would make one page too heavy. Splitting keeps every page fast and every product reachable by a link."),
  f("How do I find a specific part?", "Use the search field on the products page with a part number, or browse the category you need."),
  f("What if I cannot find the part I need?", "Send the part number and equipment details through the quote form. The catalogue is a starting point, not a limit."),
], "sitemap");

export function categoryFaqs(c: ProductCategory): Faq[] {
  const lower = c.name.toLowerCase();
  return five([
    f(`What ${lower} can I request from Turbospare?`, `This category covers ${join(c.types.map((t) => t.name.toLowerCase()))}. If your part is not listed, send the part number and equipment details and we will check the request.`),
    f(`What details do I need to request a quote for ${lower}?`, `${join(c.rfqChecklist)}.`),
    f(c.faqs[0][0], c.faqs[0][1]),
    f(c.faqs[1][0], c.faqs[1][1]),
    f(`Are prices and stock levels for ${lower} shown online?`, "No. Turbospare is quotation based. Price, availability, condition and documentation are confirmed in a written quotation for the specific part number."),
  ], `category ${c.slug}`);
}

export function platformFaqs(p: Platform, short = p.name): Faq[] {
  return five([
    f(`Which ${short} parts can I request?`, `Typical requests include ${join(p.features.map((x) => x.toLowerCase()))}. Other part numbers can be requested too.`),
    f(`What details identify the right part for a ${short} unit?`, "The unit model and series, serial number where the part is configuration dependent, the OEM part number, the stage or position, and any modification status."),
    f(`Does Turbospare supply parts approved by ${p.maker}?`, `No approval relationship with ${p.maker} is claimed on this website. The quotation states the condition, source documentation and any approval route for the specific part.`),
    f(`Which product categories relate to ${short}?`, "See the related categories below. Each one lists the part types that buyers commonly request for this family of machines."),
    f(`How do I request a quote for a ${short} part?`, "Use the Request a Quote button on this page, or the full quote form, and provide the part number, unit details, quantity and documentation needs."),
  ], `platform ${p.slug}`);
}

export function industryFaqs(i: Industry, platformNames: string[], categoryNames: string[]): Faq[] {
  const lower = i.name.toLowerCase();
  return five([
    f(`What spare parts do ${lower} operators typically request?`, `Common requests include ${join(i.keyParts.map((k) => k.toLowerCase()))}.`),
    f(`What information is needed for a ${lower} quote?`, `The part number, equipment model, quantity, condition and documentation required, and delivery location. ${i.rfqNote}`),
    f(`Which engine platforms are relevant to ${lower}?`, platformNames.length ? `Platforms commonly associated with this sector include ${join(platformNames)}. This is guidance for browsing, not a statement of fitment.` : "See the engine platforms page for the families we handle."),
    f(`Which product categories matter most in ${lower}?`, `${join(categoryNames)}.`),
    f(`Is Turbospare an approved supplier for ${lower} programmes?`, "No approvals are claimed on this website. Any approval, documentation or traceability for a part is stated in the quotation, and you should check it against your own programme requirements."),
  ], `industry ${i.slug}`);
}

export function brandFaqs(b: Brand, categoryNames: string[]): Faq[] {
  return five([
    f(`Is Turbospare an authorised ${b.manufacturer} distributor?`, `No authorisation is claimed on this website, and Turbospare is not affiliated with ${b.manufacturer}. The name identifies a family of part numbers only.`),
    f(`Which ${b.manufacturer} part numbers can I request?`, `${b.description} Browse ${join(categoryNames.map((n) => n.toLowerCase()))}, or send the part number you need.`),
    f(`Why is ${b.manufacturer} named on this page?`, `Buyers search by manufacturer and part number, so the name is used for identification. ${b.manufacturer} and its trademarks belong to their owners.`),
    f(`How do I request a ${b.manufacturer} part?`, "Use the Request a Quote button or the quote form with the part number, equipment model, quantity, condition and documentation required."),
    f(`Where can I find official ${b.manufacturer} information?`, `Visit the manufacturer's website at ${b.officialSite.replace("https://", "")} and consult its manuals and service documents for technical data.`),
  ], `brand ${b.slug}`);
}

export function productFaqs(p: Product, categoryName: string): Faq[] {
  const pn = p.partNumber;
  return five([
    f(`How do I request a quote for part number ${pn}?`, `Use the quote form on this page. It already contains ${pn}, and you add quantity, equipment details and your delivery location.`),
    f(`Is ${pn} available now?`, "Availability is not shown online. It is confirmed in the quotation, together with condition and lead time."),
    f(`What details help confirm that ${pn} suits my equipment?`, `The equipment model and serial number, the manual reference for ${pn} and the stage or position. Fitment is confirmed against manufacturer data, not assumed from this listing.`),
    f(`Which documents can accompany ${pn}?`, "That depends on the condition. Examples are a certificate of conformance, an authorised release certificate, or overhaul and test records. The quotation lists what applies."),
    f(`Can I request ${pn} with an alternate part number?`, `You can state which alternates you would accept. We only offer an alternate with supporting evidence, so that you can check it against your approval for ${categoryName.toLowerCase()}.`),
  ], `product ${p.id}`);
}
