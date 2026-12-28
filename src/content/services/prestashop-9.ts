import { PRICES } from "@/config/prices";
import type { Service } from "./types";

const NOVEMBER_2026 =
  "https://build.prestashop-project.org/news/2026/core-monthly-2026-11-01-2026-11-30";
const SUPPORT_82 =
  "https://build.prestashop-project.org/news/2025/82x-extended-support-phase";
const SUPPORT_17 =
  "https://build.prestashop-project.org/news/2022/prestashop-1-7-8-8-maintenance-release";
const SUPPORT_16 =
  "https://prestashop.com/blog/tech-en/end-of-maintenance-for-prestashop-1-6";
const PHP_VERSIONS =
  "https://build.prestashop-project.org/news/2026/php-security-updates-october-2026/";

/**
 * The rows of the table below whose security-fixes cell says there are none, for the
 * dated sentence under the homepage cards. 9.0 and 9.1 are left out on purpose: their
 * cell says no new release is planned and fixes now go into 9.2, which the table keeps
 * softer than "none", so the homepage does not name them. Keep the two in step: when the
 * table changes, change this list in the same commit.
 */
export const NO_FIXES = ["1.6", "1.7", "8.0", "8.1"] as const;

export const prestashop9: Service = {
  slug: "prestashop-9",
  price: { min: PRICES.upgrade },
  article: null,
  reviews: ["presta-rigour"],
  // The homepage sentence and this page's "Checked on" line show this date, and the table's
  // introduction repeats it in words, in both languages: change all three together.
  checkedOn: "2026-12-16",
  content: {
    en: {
      name: "PrestaShop upgrade",
      problem: "My store still runs on 1.6, 1.7 or 8.",
      summary:
        "PrestaShop 1.6 and 1.7 no longer get security fixes. I move your store to version 9 on a copy, test the checkout and the payments, and put it live when you say yes.",
      summaryOnPhone:
        "I move your store to version 9 on a copy, test the checkout and the payments, and put it live when you say yes.",
      price: "From [[upgrade]]",
      metaTitle: "PrestaShop 9 upgrade: price and steps",
      metaDescription:
        "Move your PrestaShop 1.6, 1.7 or 8 store to version 9, from [[upgrade]]. Done on a copy, checkout and payments tested, live only when you approve.",
      title: "Move to PrestaShop\u00a09 while your store keeps selling",
      lede: "An upgrade starts at [[upgrade]]. I work on a copy of your store, test an order from the cart to the payment, and the new version goes live once you have approved it. The price depends on your version, your modules and your theme. The free check tells you where you stand.",
      facts: [
        { label: "Price", value: "From [[upgrade]], fixed in writing before I start" },
        { label: "Your store", value: "Stays online while I work on a copy" },
        { label: "To begin", value: "Your store's address is enough" },
      ],
      sections: [
        {
          id: "versions",
          title: "Does your version still get security fixes?",
          blocks: [
            {
              kind: "p",
              text: "Here is where each version stands on 16 December 2026. Yours is written in your back office, under Advanced Parameters, then Information.",
            },
            {
              kind: "table",
              head: ["Your version", "Security fixes", "What I would do"],
              rows: [
                ["1.6", "None since 30 June 2019", "Upgrade now"],
                ["1.7", "None since version 9 came out, in June 2025", "Upgrade now"],
                ["8.0 and 8.1", "None: only 8.2 still gets them", "Move to 8.2.9, or straight to 9"],
                ["8.2", "Yes, until version 10 comes out", "Install 8.2.9, then plan version 9 without hurry"],
                ["9.0 and 9.1", "No new release planned: fixes now go into 9.2", "Move to 9.2.1"],
                ["9.2", "Yes", "Install 9.2.1"],
              ],
            },
            {
              kind: "p",
              text: "This is not theory. On 9 November 2026, PrestaShop fixed 18 security holes in version 9.2 and 15 in version 8.2, on the same day. Stores on 1.6 and 1.7 received nothing.",
            },
          ],
        },
        {
          id: "steps",
          title: "How the upgrade goes",
          blocks: [
            {
              kind: "steps",
              items: [
                {
                  title: "A backup, then a copy",
                  body: "I save your files and your database, then build a copy of your store at a private address. Your live store does not change.",
                },
                {
                  title: "The upgrade, on the copy",
                  body: "I move PrestaShop to the new version and go through your modules and your theme one by one. What no longer works is updated, replaced or repaired.",
                },
                {
                  title: "Security",
                  body: "I check who can log in, remove what nobody uses any more once you agree, and set the right version of PHP, the language your store runs on.",
                },
                {
                  title: "A full test order",
                  body: "Cart, delivery, payment, confirmation email, then the order in your back office. Every payment method is tested.",
                },
                {
                  title: "You approve, it goes live",
                  body: "You try the copy yourself. When you say yes, we choose a quiet hour for the switch.",
                },
              ],
            },
            { kind: "p", text: "Until it is live, you get a written update every week." },
          ],
        },
        {
          id: "price",
          title: "What makes the price go up",
          blocks: [
            {
              kind: "p",
              text: "[[upgrade]] is where it starts. Four things add work:",
            },
            {
              kind: "list",
              items: [
                "Your starting version. Going from 8 to 9 is a shorter trip than leaving 1.6.",
                "Your theme. A theme made for 1.6 does not work on later versions, so it has to be rebuilt or replaced.",
                "Your modules. Each one must exist for version 9, or be adapted.",
                "Changes made inside PrestaShop's own files. An upgrade overwrites them, so they have to be found and moved first.",
              ],
            },
            {
              kind: "p",
              text: "You do not have to know any of this. Send your store's address: I look, and you get the price in writing.",
            },
          ],
        },
        {
          id: "hosting",
          title: "Your hosting counts too",
          blocks: [
            {
              kind: "p",
              text: "PrestaShop runs on PHP, which your host installs. PHP 8.2 and older get no official fixes after 31 December 2026. PrestaShop 9.2 runs on PHP 8.5, which gets fixes until the end of 2029, so I bring both up to date together.",
            },
          ],
        },
      ],
      faq: [
        {
          q: "How much does it cost to move to PrestaShop 9?",
          a: "From [[upgrade]]. Your starting version, your theme and the number of modules decide the final price. You get it in writing before I start, and it only changes if you ask for something more.",
        },
        {
          q: "Will my store go offline?",
          a: "Not while I work: everything happens on a copy. There is one short switch at the end, at an hour we choose together.",
        },
        {
          q: "Will I lose products, customers or orders?",
          a: "No. I make a full backup before touching anything, and your products, customers and orders move with the store. Orders placed while I was working on the copy are included.",
        },
        {
          q: "What if one of my modules does not exist for version 9?",
          a: "I look for an equivalent first. If there is none, I adapt it or build it again, from [[modules]]. You know this before I start, not halfway through.",
        },
        {
          q: "Can I stay on PrestaShop 8?",
          a: "Yes, for now. Version 8.2 still gets critical and security fixes, until version 10 comes out. Install 8.2.9 and prepare the move without hurry. Versions 8.0 and 8.1 no longer get any.",
        },
        {
          q: "Do you upgrade Magento stores too?",
          a: "Yes, with the same steps: backup, copy, upgrade, tests, your approval. Send your store's address and I will see what it runs on.",
        },
      ],
      sources: [
        { label: "PrestaShop: the releases of 9 November 2026, 9.2.1 and 8.2.9", href: NOVEMBER_2026 },
        { label: "PrestaShop: version 8.2 is supported until version 10", href: SUPPORT_82 },
        { label: "PrestaShop: version 1.7 was supported until version 9", href: SUPPORT_17 },
        { label: "PrestaShop: support for 1.6 ended on 30 June 2019", href: SUPPORT_16 },
        { label: "PrestaShop: which PHP for which version", href: PHP_VERSIONS },
      ],
    },
    fr: {
      name: "Mise à jour PrestaShop",
      problem: "Ma boutique tourne encore sur la 1.6, la 1.7 ou la 8.",
      summary:
        "PrestaShop 1.6 et 1.7 ne reçoivent plus de correctifs de sécurité. Je fais passer votre boutique en version 9 sur une copie, je teste la commande et le paiement, et je mets en ligne quand vous dites oui.",
      summaryOnPhone:
        "Je fais passer votre boutique en version 9 sur une copie, je teste la commande et le paiement, et je mets en ligne quand vous dites oui.",
      price: "À partir de [[upgrade]]",
      metaTitle: "Migration PrestaShop 9 : prix et étapes",
      metaDescription:
        "Passez de PrestaShop 1.6, 1.7 ou 8 à la version 9, à partir de [[upgrade]]. Travail sur une copie, commande et paiement testés, en ligne après votre accord.",
      title: "Passez à PrestaShop\u00a09 pendant que votre boutique continue de vendre",
      lede: "Une mise à jour commence à [[upgrade]]. Je travaille sur une copie de votre boutique, je teste une commande du panier au paiement, et la nouvelle version passe en ligne une fois que vous l'avez validée. Le prix dépend de votre version, de vos modules et de votre thème. La vérification gratuite vous dit où vous en êtes.",
      facts: [
        { label: "Prix", value: "À partir de [[upgrade]], fixé par écrit avant de commencer" },
        { label: "Votre boutique", value: "Reste en ligne pendant que je travaille sur une copie" },
        { label: "Pour commencer", value: "L'adresse de votre boutique suffit" },
      ],
      sections: [
        {
          id: "versions",
          title: "Votre version reçoit-elle encore des correctifs de sécurité ?",
          blocks: [
            {
              kind: "p",
              text: "Voici où en est chaque version au 16 décembre 2026. La vôtre est écrite dans votre back-office, dans Paramètres avancés puis Informations.",
            },
            {
              kind: "table",
              head: ["Votre version", "Correctifs de sécurité", "Ce que je ferais"],
              rows: [
                ["1.6", "Plus aucun depuis le 30 juin 2019", "Mettre à jour sans attendre"],
                ["1.7", "Plus aucun depuis la sortie de la version 9, en juin 2025", "Mettre à jour sans attendre"],
                ["8.0 et 8.1", "Plus aucun : seule la 8.2 en reçoit encore", "Passer en 8.2.9, ou directement en 9"],
                ["8.2", "Oui, jusqu'à la sortie de la version 10", "Installer la 8.2.9, puis prévoir la version 9 sans urgence"],
                ["9.0 et 9.1", "Plus de nouvelle version prévue : les correctifs arrivent dans la 9.2", "Passer en 9.2.1"],
                ["9.2", "Oui", "Installer la 9.2.1"],
              ],
            },
            {
              kind: "p",
              text: "Ce n'est pas théorique. Le 9 novembre 2026, PrestaShop a corrigé le même jour 18 failles de sécurité dans la version 9.2 et 15 dans la version 8.2. Les boutiques en 1.6 et en 1.7 n'ont rien reçu.",
            },
          ],
        },
        {
          id: "steps",
          title: "Comment se passe la mise à jour",
          blocks: [
            {
              kind: "steps",
              items: [
                {
                  title: "Une sauvegarde, puis une copie",
                  body: "J'enregistre vos fichiers et votre base de données, puis je crée une copie de votre boutique à une adresse privée. Votre boutique en ligne ne change pas.",
                },
                {
                  title: "La mise à jour, sur la copie",
                  body: "Je fais passer PrestaShop à la nouvelle version et je reprends vos modules et votre thème un par un. Ce qui ne fonctionne plus est mis à jour, remplacé ou réparé.",
                },
                {
                  title: "La sécurité",
                  body: "Je vérifie qui peut se connecter, je retire avec votre accord ce qui ne sert plus, et je règle la bonne version de PHP, le langage qui fait tourner votre boutique.",
                },
                {
                  title: "Une commande de test complète",
                  body: "Panier, livraison, paiement, e-mail de confirmation, puis la commande dans votre back-office. Chaque moyen de paiement est testé.",
                },
                {
                  title: "Vous validez, on met en ligne",
                  body: "Vous essayez la copie vous-même. Quand vous dites oui, nous choisissons une heure calme pour la bascule.",
                },
              ],
            },
            { kind: "p", text: "Jusqu'à la mise en ligne, vous recevez un point écrit chaque semaine." },
          ],
        },
        {
          id: "price",
          title: "Ce qui fait monter le prix",
          blocks: [
            {
              kind: "p",
              text: "[[upgrade]], c'est le prix de départ. Quatre choses ajoutent du travail :",
            },
            {
              kind: "list",
              items: [
                "Votre version de départ. Passer de la 8 à la 9 est plus court que de quitter la 1.6.",
                "Votre thème. Un thème fait pour la 1.6 ne fonctionne pas sur les versions suivantes : il faut le refaire ou le remplacer.",
                "Vos modules. Chacun doit exister pour la version 9, ou être adapté.",
                "Les modifications faites dans les fichiers de PrestaShop. Une mise à jour les écrase : il faut d'abord les retrouver et les déplacer.",
              ],
            },
            {
              kind: "p",
              text: "Vous n'avez pas besoin de savoir tout cela. Envoyez l'adresse de votre boutique : je regarde, et vous recevez le prix par écrit.",
            },
          ],
        },
        {
          id: "hosting",
          title: "Votre hébergement compte aussi",
          blocks: [
            {
              kind: "p",
              text: "PrestaShop fonctionne avec PHP, installé par votre hébergeur. PHP 8.2 et les versions plus anciennes ne reçoivent aucun correctif officiel après le 31 décembre 2026. PrestaShop 9.2 fonctionne avec PHP 8.5, corrigé jusqu'à fin 2029 : je mets donc les deux à jour ensemble.",
            },
          ],
        },
      ],
      faq: [
        {
          q: "Combien coûte une migration vers PrestaShop 9 ?",
          a: "À partir de [[upgrade]]. Votre version de départ, votre thème et le nombre de modules décident du prix final. Vous le recevez par écrit avant que je commence, et il ne change que si vous demandez quelque chose en plus.",
        },
        {
          q: "Ma boutique sera-t-elle hors ligne ?",
          a: "Pas pendant le travail : tout se fait sur une copie. Il y a une courte bascule à la fin, à une heure que nous choisissons ensemble.",
        },
        {
          q: "Vais-je perdre des produits, des clients ou des commandes ?",
          a: "Non. Je fais une sauvegarde complète avant de toucher à quoi que ce soit, et vos produits, vos clients et vos commandes suivent la boutique. Les commandes passées pendant que je travaillais sur la copie sont comprises.",
        },
        {
          q: "Et si un de mes modules n'existe pas pour la version 9 ?",
          a: "Je cherche d'abord un équivalent. S'il n'y en a pas, je l'adapte ou je le refais, à partir de [[modules]]. Vous le savez avant que je commence, pas au milieu du travail.",
        },
        {
          q: "Puis-je rester sur PrestaShop 8 ?",
          a: "Oui, pour l'instant. La version 8.2 reçoit encore les correctifs critiques et de sécurité, jusqu'à la sortie de la version 10. Installez la 8.2.9 et préparez la suite sans urgence. Les versions 8.0 et 8.1 n'en reçoivent plus.",
        },
        {
          q: "Faites-vous aussi les mises à jour Magento ?",
          a: "Oui, avec les mêmes étapes : sauvegarde, copie, mise à jour, tests, votre accord. Envoyez l'adresse de votre boutique et je verrai sur quoi elle tourne.",
        },
      ],
      sources: [
        { label: "PrestaShop : les versions du 9 novembre 2026, 9.2.1 et 8.2.9 (en anglais)", href: NOVEMBER_2026 },
        { label: "PrestaShop : la 8.2 est suivie jusqu'à la version 10 (en anglais)", href: SUPPORT_82 },
        { label: "PrestaShop : la 1.7 a été suivie jusqu'à la version 9 (en anglais)", href: SUPPORT_17 },
        { label: "PrestaShop : fin du suivi de la 1.6 le 30 juin 2019 (en anglais)", href: SUPPORT_16 },
        { label: "PrestaShop : quel PHP pour quelle version (en anglais)", href: PHP_VERSIONS },
      ],
    },
  },
};
