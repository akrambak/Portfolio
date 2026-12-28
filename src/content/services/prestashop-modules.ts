import { PRICES } from "@/config/prices";
import type { Service } from "./types";

export const prestashopModules: Service = {
  slug: "prestashop-modules",
  price: { min: PRICES.modules },
  article: null,
  reviews: ["syana"],
  checkedOn: null,
  content: {
    en: {
      name: "Custom PrestaShop module",
      problem: "No module does what we need.",
      summary:
        "I build it for your store: a delivery rule, a price for each customer group, a link to your stock software. One price, no subscription, and you own the code.",
      summaryOnPhone:
        "I build it for your store: a delivery rule, a price for each customer group, a link to your stock software.",
      price: "From [[modules]]",
      metaTitle: "Custom PrestaShop module: price, steps",
      metaDescription:
        "A PrestaShop module built for your store, from [[modules]]: one fixed price, tested on a copy, no subscription, and the code is yours. Repairs too.",
      title: "The module your store needs, built for you",
      lede: "A custom module starts at [[modules]]. You tell me what your team does by hand, or what your customers cannot do. I write down what the module will do and what it costs, build it, and test it on a copy of your store. You own the code.",
      facts: [
        { label: "Price", value: "From [[modules]], fixed in writing before I start" },
        { label: "Subscription", value: "None. You pay once" },
        { label: "The code", value: "Yours, with instructions" },
      ],
      sections: [
        {
          id: "examples",
          title: "What a module can do",
          blocks: [
            { kind: "p", text: "A few examples, to give you an idea:" },
            {
              kind: "list",
              items: [
                "Delivery: hide a carrier for certain postcodes, or after a cut-off time.",
                "Prices: show each trade customer their own price list.",
                "Orders: send each paid order to your stock or accounting software.",
                "Product page: let customers type a text to engrave, and see what it adds to the price.",
                "Back office: change 500 prices from a spreadsheet, with a preview before saving.",
              ],
            },
            {
              kind: "p",
              text: "If a ready-made module already does the job, I tell you which one. Buying it costs you less than having me build it.",
            },
          ],
        },
        {
          id: "repair",
          title: "A module that broke, or that nobody looks after any more",
          blocks: [
            {
              kind: "p",
              text: "It worked before the update, and now the page stays white? The author no longer answers? Send me your store's address and I'll ask what you see. I repair the module or adapt it to your version, and you know the price before I touch anything.",
            },
          ],
        },
        {
          id: "steps",
          title: "How it goes",
          blocks: [
            {
              kind: "steps",
              items: [
                {
                  title: "You describe the problem",
                  body: "In your own words, no technical terms needed: what happens today, and what you would like to happen.",
                },
                {
                  title: "I write down what it will do",
                  body: "In plain words, with the price and the date. We correct it together before you say yes.",
                },
                {
                  title: "I build it on a copy",
                  body: "Your live store does not change. You get a written update every week.",
                },
                {
                  title: "You try it",
                  body: "You test it on the copy, with your own cases. What does not fit is corrected.",
                },
                {
                  title: "It goes live",
                  body: "I install it and give you the code, with instructions for your team and for any developer who comes after me.",
                },
              ],
            },
          ],
        },
      ],
      faq: [
        {
          q: "How much does a custom PrestaShop module cost?",
          a: "From [[modules]]. The price depends on what it has to do and on the other software it talks to. You get it in writing before I start.",
        },
        {
          q: "Who owns the code?",
          a: "You do. Everything I write for your store is yours: you can change it, or hand it to another developer.",
        },
        {
          q: "Will it survive the next PrestaShop update?",
          a: "I do not change PrestaShop's own files, so an update does not erase it. A new major version can still need an adjustment. If you want, I look after your store month by month, for a price agreed with you.",
        },
        {
          q: "Can you repair a module written by someone else?",
          a: "Yes, as long as its code can be read. Some modules are sold with locked code, and then only their author can change them.",
        },
        {
          q: "Can you connect my store to another software?",
          a: "If that software accepts connections, yes. I check this first, before giving you a price.",
        },
      ],
      sources: [],
    },
    fr: {
      name: "Module PrestaShop sur mesure",
      problem: "Aucun module ne fait ce qu'il nous faut.",
      summary:
        "Je le développe pour votre boutique : une règle de livraison, un tarif par groupe de clients, un lien avec votre logiciel de stock. Un seul prix, pas d'abonnement, et le code est à vous.",
      summaryOnPhone:
        "Je le développe pour votre boutique : une règle de livraison, un tarif par groupe de clients, un lien avec votre logiciel de stock.",
      price: "À partir de [[modules]]",
      metaTitle: "Module PrestaShop sur mesure : prix",
      metaDescription:
        "Un module PrestaShop développé pour votre boutique, à partir de [[modules]] : prix fixe, testé sur une copie, sans abonnement, et le code est à vous.",
      title: "Le module qu'il faut à votre boutique, développé pour vous",
      lede: "Un module sur mesure commence à [[modules]]. Vous me dites ce que votre équipe fait à la main, ou ce que vos clients n'arrivent pas à faire. J'écris ce que le module fera et combien il coûte, je le développe, et je le teste sur une copie de votre boutique. Le code est à vous.",
      facts: [
        { label: "Prix", value: "À partir de [[modules]], fixé par écrit avant de commencer" },
        { label: "Abonnement", value: "Aucun. Vous payez une fois" },
        { label: "Le code", value: "À vous, avec un mode d'emploi" },
      ],
      sections: [
        {
          id: "examples",
          title: "Ce qu'un module peut faire",
          blocks: [
            { kind: "p", text: "Quelques exemples, pour vous donner une idée :" },
            {
              kind: "list",
              items: [
                "Livraison : cacher un transporteur pour certains codes postaux, ou après une heure limite.",
                "Tarifs : montrer à chaque client professionnel sa propre grille de prix.",
                "Commandes : envoyer chaque commande payée à votre logiciel de stock ou de comptabilité.",
                "Fiche produit : laisser le client saisir un texte à graver, et voir ce que cela ajoute au prix.",
                "Back-office : changer 500 prix depuis un tableur, avec un aperçu avant d'enregistrer.",
              ],
            },
            {
              kind: "p",
              text: "Si un module tout prêt fait déjà le travail, je vous dis lequel. L'acheter vous coûtera moins cher que de me le faire développer.",
            },
          ],
        },
        {
          id: "repair",
          title: "Un module en panne, ou que plus personne ne suit",
          blocks: [
            {
              kind: "p",
              text: "Il marchait avant la mise à jour, et maintenant la page reste blanche ? Son auteur ne répond plus ? Envoyez-moi l'adresse de votre boutique et je vous demanderai ce que vous voyez. Je répare le module ou je l'adapte à votre version, et vous connaissez le prix avant que je touche à quoi que ce soit.",
            },
          ],
        },
        {
          id: "steps",
          title: "Comment ça se passe",
          blocks: [
            {
              kind: "steps",
              items: [
                {
                  title: "Vous décrivez le problème",
                  body: "Avec vos mots, sans termes techniques : ce qui se passe aujourd'hui, et ce que vous voudriez à la place.",
                },
                {
                  title: "J'écris ce que le module fera",
                  body: "En mots simples, avec le prix et la date. Nous le corrigeons ensemble avant que vous disiez oui.",
                },
                {
                  title: "Je le développe sur une copie",
                  body: "Votre boutique en ligne ne change pas. Vous recevez un point écrit chaque semaine.",
                },
                {
                  title: "Vous l'essayez",
                  body: "Vous le testez sur la copie, avec vos propres cas. Ce qui ne convient pas est corrigé.",
                },
                {
                  title: "Il passe en ligne",
                  body: "Je l'installe et je vous remets le code, avec un mode d'emploi pour votre équipe et pour le développeur qui viendrait après moi.",
                },
              ],
            },
          ],
        },
      ],
      faq: [
        {
          q: "Combien coûte un module PrestaShop sur mesure ?",
          a: "À partir de [[modules]]. Le prix dépend de ce qu'il doit faire et des autres logiciels avec lesquels il communique. Vous le recevez par écrit avant que je commence.",
        },
        {
          q: "À qui appartient le code ?",
          a: "À vous. Tout ce que j'écris pour votre boutique vous appartient : vous pouvez le modifier, ou le confier à un autre développeur.",
        },
        {
          q: "Le module résistera-t-il à la prochaine mise à jour de PrestaShop ?",
          a: "Je ne modifie pas les fichiers de PrestaShop, donc une mise à jour ne l'efface pas. Une nouvelle version majeure peut quand même demander un ajustement. Si vous le souhaitez, je m'occupe de votre boutique mois après mois, pour un prix fixé avec vous.",
        },
        {
          q: "Pouvez-vous réparer un module écrit par quelqu'un d'autre ?",
          a: "Oui, tant que son code est lisible. Certains modules sont vendus avec un code verrouillé, et seul leur auteur peut alors les modifier.",
        },
        {
          q: "Pouvez-vous relier ma boutique à un autre logiciel ?",
          a: "Si ce logiciel accepte les connexions, oui. Je le vérifie d'abord, avant de vous donner un prix.",
        },
      ],
      sources: [],
    },
  },
};
