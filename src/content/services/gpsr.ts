import { PRICES } from "@/config/prices";
import type { Service } from "./types";

const GPSR_TEXT = "https://eur-lex.europa.eu/eli/reg/2023/988/oj";
const GPSR_SUMMARY =
  "https://eur-lex.europa.eu/EN/legal-content/summary/general-product-safety-regulation-2023.html";
const DGCCRF =
  "https://www.economie.gouv.fr/dgccrf/actualites/securite-des-produits-ce-qui-change-en-2025";
const EUDR =
  "https://environment.ec.europa.eu/news/commission-updates-product-scope-and-tools-support-eudr-2026-07-13_en";
const EUDR_DATES =
  "https://green-forum.ec.europa.eu/nature-and-biodiversity/deforestation-regulation-implementation/roles-and-responsibilities_en";

/**
 * Checked against the text of Regulation (EU) 2023/988 as consolidated on 29 May 2026:
 * article 19 for what an offer must show, article 2 for what is out of scope, article 22
 * for marketplaces, article 44 for penalties. Reread those before changing a claim here.
 */
export const gpsr: Service = {
  slug: "gpsr",
  price: { min: PRICES.gpsrMin, max: PRICES.gpsrMax },
  article: null,
  reviews: [],
  checkedOn: "2026-12-16",
  content: {
    en: {
      name: "Legal information check (GPSR)",
      problem: "Are my product pages missing legal information?",
      summary:
        "Since December 2024, EU law asks online stores to show who made each product, how to reach them, and the safety warnings. You send me an export. I send back the list of products to fix, and what each one lacks.",
      summaryOnPhone:
        "You send me an export. I send back the list of products to fix, and what each one lacks.",
      price: "[[gpsrMin]] to [[gpsrMax]]",
      metaTitle: "GPSR check: which product pages to fix",
      metaDescription:
        "Send an export of your products. You get the list of pages missing the manufacturer, the EU contact or the safety warnings that the GPSR requires.",
      title: "Find the product pages that lack what EU law requires",
      lede: "Since 13 December 2024, a store that sells to consumers in the EU must show, for most non-food products, who made them, how to reach that company, and the safety warnings. You send me an export of your products. You get back the list of pages to fix, with what is missing on each one.",
      facts: [
        { label: "Price", value: "[[gpsrMin]] to [[gpsrMax]], depending on the number of products" },
        { label: "Time", value: "3 to 5 working days" },
        { label: "To begin", value: "An export of your products, no password" },
      ],
      sections: [
        {
          id: "rule",
          title: "What each product page must show",
          blocks: [
            {
              kind: "p",
              text: "The rule is Article 19 of the General Product Safety Regulation, or GPSR. Four things must be clearly visible on the offer:",
            },
            {
              kind: "list",
              items: [
                "Who made it: the manufacturer's name or brand, with a postal address and an electronic one.",
                "If the manufacturer is outside the EU: the name, postal address and electronic address of the person responsible in the EU.",
                "What it is: a picture, the type, and anything else that identifies it, such as a reference.",
                "The warnings and safety information, in a language your buyers easily understand.",
              ],
            },
            {
              kind: "p",
              text: "Food, medicines, live plants and antiques, among others, are outside this rule.",
            },
          ],
        },
        {
          id: "result",
          title: "What you get",
          blocks: [
            {
              kind: "list",
              items: [
                "One file, one line per product: what is there, what is missing, and the text I read, so you can check every line yourself.",
                "A one-page summary: how many products to fix, and which suppliers to ask first.",
              ],
            },
            {
              kind: "p",
              text: "When the data is unclear, the file says so instead of guessing.",
            },
          ],
        },
        {
          id: "after",
          title: "And after the check?",
          blocks: [
            {
              kind: "p",
              text: "You can fix the pages yourself with the list. Or I do it: I add the missing fields to your product pages and fill them with what your suppliers send. We agree on the price after the check, once we know how many products are concerned.",
            },
            {
              kind: "p",
              text: "An AI can prepare descriptions, but never an address or a warning. Those come from your supplier. A made-up address is worse than an empty field.",
            },
          ],
        },
        {
          id: "eudr",
          title: "Do you sell wood, cocoa, coffee, soy, palm oil, rubber or beef products?",
          blocks: [
            {
              kind: "p",
              text: "Another EU rule, on deforestation (EUDR), covers these raw materials and many products made from them. It applies from 30 December 2026. Small companies that already existed at the end of 2024 have until 30 June 2027, except for products the old EU timber rule already covered, such as wood, wooden furniture and paper. The list changed in 2026: leather came off it, and the products added to it count from 30 December 2027. Tell me if you sell some, and I mark them in the same file.",
            },
          ],
        },
      ],
      faq: [
        {
          q: "Will this make my store compliant?",
          a: "It tells you what is missing, product by product. It is a check of your data, not legal advice: your supplier or your lawyer confirms whether a product is covered and what its warnings must say.",
        },
        {
          q: "Do you need access to my store?",
          a: "No. An export of your products is enough: no password, and nothing about your customers.",
        },
        {
          q: "What do I risk if the information is missing?",
          a: "Each EU country sets its own penalties, so there is no single figure. If you also sell on a marketplace, it has to show the same information, so your listings need it there too.",
        },
        {
          q: "Which platforms can you check?",
          a: "PrestaShop, Magento, Shopify, or any store that can export its products. I read a file, not your store.",
        },
      ],
      sources: [
        { label: "EUR-Lex: the General Product Safety Regulation, article 19", href: GPSR_TEXT },
        { label: "EUR-Lex: the same regulation in summary", href: GPSR_SUMMARY },
        { label: "European Commission: EUDR start dates by type of company", href: EUDR_DATES },
        { label: "European Commission: EUDR products, changes of July 2026", href: EUDR },
      ],
    },
    fr: {
      name: "Contrôle des mentions obligatoires (RSGP)",
      problem: "Manque-t-il des mentions obligatoires sur mes fiches produits ?",
      summary:
        "Depuis décembre 2024, le règlement européen RSGP demande d'afficher le fabricant, ses coordonnées et les avertissements de sécurité. Vous m'envoyez un export. Je vous renvoie la liste des produits à corriger, et ce qui manque à chacun.",
      summaryOnPhone:
        "Vous m'envoyez un export. Je vous renvoie la liste des produits à corriger, et ce qui manque à chacun.",
      price: "De [[gpsrMin]] à [[gpsrMax]]",
      metaTitle: "RSGP : les fiches produits à corriger",
      metaDescription:
        "Envoyez un export de vos produits. Vous recevez la liste des fiches où manquent le fabricant, le contact européen ou les avertissements exigés par le RSGP.",
      title: "Trouvez les fiches produits où manquent les mentions obligatoires",
      lede: "Depuis le 13 décembre 2024, une boutique qui vend à des particuliers dans l'Union européenne doit afficher, pour la plupart des produits non alimentaires, qui les fabrique, comment joindre cette entreprise et les avertissements de sécurité. Vous m'envoyez un export de vos produits. Vous recevez la liste des fiches à corriger, avec ce qui manque à chacune.",
      facts: [
        { label: "Prix", value: "De [[gpsrMin]] à [[gpsrMax]], selon le nombre de produits" },
        { label: "Délai", value: "3 à 5 jours ouvrés" },
        { label: "Pour commencer", value: "Un export de vos produits, aucun mot de passe" },
      ],
      sections: [
        {
          id: "rule",
          title: "Ce que chaque fiche doit afficher",
          blocks: [
            {
              kind: "p",
              text: "La règle est l'article 19 du règlement sur la sécurité générale des produits, le RSGP (GPSR en anglais). Quatre choses doivent être bien visibles sur l'offre :",
            },
            {
              kind: "list",
              items: [
                "Qui le fabrique : le nom ou la marque du fabricant, avec une adresse postale et une adresse électronique.",
                "Si le fabricant est hors de l'Union européenne : le nom, l'adresse postale et l'adresse électronique de la personne responsable dans l'Union.",
                "Ce que c'est : une image, le type, et tout ce qui permet de l'identifier, comme une référence.",
                "Les avertissements et les informations de sécurité, dans une langue que vos acheteurs comprennent facilement.",
              ],
            },
            {
              kind: "p",
              text: "Les aliments, les médicaments, les plantes vivantes et les antiquités, entre autres, ne sont pas concernés.",
            },
          ],
        },
        {
          id: "result",
          title: "Ce que vous recevez",
          blocks: [
            {
              kind: "list",
              items: [
                "Un fichier, une ligne par produit : ce qui est là, ce qui manque, et le texte que j'ai lu, pour que vous puissiez vérifier chaque ligne vous-même.",
                "Un résumé d'une page : combien de produits corriger, et quels fournisseurs contacter en premier.",
              ],
            },
            {
              kind: "p",
              text: "Quand une donnée n'est pas claire, le fichier le dit au lieu de deviner.",
            },
          ],
        },
        {
          id: "after",
          title: "Et après le contrôle ?",
          blocks: [
            {
              kind: "p",
              text: "Vous pouvez corriger les fiches vous-même avec la liste. Ou je le fais : j'ajoute les champs manquants à vos fiches et je les remplis avec ce que vos fournisseurs envoient. Nous fixons le prix après le contrôle, quand on sait combien de produits sont concernés.",
            },
            {
              kind: "p",
              text: "Une IA peut préparer des descriptions, jamais une adresse ni un avertissement. Ceux-là viennent de votre fournisseur. Une adresse inventée est pire qu'un champ vide.",
            },
          ],
        },
        {
          id: "eudr",
          title: "Vous vendez du bois, du cacao, du café, du soja, de l'huile de palme, du caoutchouc ou de la viande bovine ?",
          blocks: [
            {
              kind: "p",
              text: "Un autre règlement européen, sur la déforestation (RDUE, EUDR en anglais), couvre ces matières premières et beaucoup de produits qui en sont faits. Il s'applique à partir du 30 décembre 2026. Les petites entreprises qui existaient déjà fin 2024 ont jusqu'au 30 juin 2027, sauf pour les produits que l'ancien règlement européen sur le bois couvrait déjà, comme le bois, les meubles en bois et le papier. La liste a changé en 2026 : le cuir en est sorti, et les produits ajoutés comptent à partir du 30 décembre 2027. Dites-moi si vous en vendez, et je les signale dans le même fichier.",
            },
          ],
        },
      ],
      faq: [
        {
          q: "Est-ce que ma boutique sera en règle ensuite ?",
          a: "Vous saurez ce qui manque, produit par produit. C'est un contrôle de vos données, pas un conseil juridique : votre fournisseur ou votre avocat confirme si un produit est concerné et ce que doivent dire ses avertissements.",
        },
        {
          q: "Avez-vous besoin d'un accès à ma boutique ?",
          a: "Non. Un export de vos produits suffit : aucun mot de passe, et rien sur vos clients.",
        },
        {
          q: "Que risque-t-on si les mentions manquent ?",
          a: "Chaque pays de l'Union fixe ses propres sanctions, il n'y a donc pas un chiffre unique. Si vous vendez aussi sur une place de marché, elle doit afficher les mêmes informations : vos annonces en ont besoin là aussi.",
        },
        {
          q: "Quelles plateformes pouvez-vous contrôler ?",
          a: "PrestaShop, Magento, Shopify, ou toute boutique capable d'exporter ses produits. Je lis un fichier, pas votre boutique.",
        },
      ],
      sources: [
        { label: "EUR-Lex : le règlement sur la sécurité générale des produits, article 19", href: `${GPSR_TEXT}?locale=fr` },
        { label: "DGCCRF : ce qui a changé avec le RSGP", href: DGCCRF },
        { label: "Commission européenne : dates du RDUE selon le type d'entreprise (en anglais)", href: EUDR_DATES },
        { label: "Commission européenne : produits du RDUE, changements de juillet 2026 (en anglais)", href: EUDR },
      ],
    },
  },
};
