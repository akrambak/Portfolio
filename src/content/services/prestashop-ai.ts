import type { Service } from "./types";

const ASK_AI =
  "https://help-center.prestashop.com/hc/en-us/articles/37054617948050-Ask-AI-Your-AI-Assistant-in-the-PrestaShop-Back-Office";
const RELEASE_92 =
  "https://build.prestashop-project.org/news/2026/prestashop-9-2-0-available";
const GOOGLE_AI_TEXT =
  "https://developers.google.com/search/docs/fundamentals/using-gen-ai-content";

/** Figures (cost to run, 1 to 2 weeks, three drafts) come from the article below. */
export const prestashopAi: Service = {
  slug: "prestashop-ai",
  price: null,
  article: "claude-agent-prestashop-5-files",
  reviews: ["good-practice"],
  checkedOn: "2026-12-16",
  content: {
    en: {
      name: "AI for daily store work",
      problem: "We write every product page by hand.",
      summary:
        "A button in your back office drafts the description, the title and the text Google shows, from your product data. Your team corrects it, then publishes. Nothing goes online by itself.",
      summaryOnPhone:
        "A button in your back office drafts the description, the title and the text Google shows, from your product data. Your team corrects it, then publishes.",
      price: "Fixed price after the free check",
      metaTitle: "AI product descriptions for PrestaShop",
      metaDescription:
        "A button in your PrestaShop back office drafts product descriptions and Google texts from your own data. Your team corrects, then publishes.",
      title: "Stop writing every product page from scratch",
      lede: "I add a button to your PrestaShop back office. It proposes a first draft of the description, the title and the text Google shows, using only the data you already have. Your team corrects it and publishes. Nothing goes online by itself.",
      facts: [
        { label: "Price", value: "Fixed in writing after the free check" },
        { label: "Time", value: "1 to 2 weeks, installed and shown to your team" },
        { label: "Cost to run", value: "About $10 a month for 30 descriptions a day" },
      ],
      sections: [
        {
          id: "day",
          title: "What it changes on an ordinary morning",
          blocks: [
            {
              kind: "p",
              text: "For example: a supplier sends you 30 new products. For each one you have a name, a few features and a category.",
            },
            {
              kind: "table",
              head: ["The work", "Today", "With the button"],
              rows: [
                ["The description", "Someone writes it from nothing", "Three drafts appear. Your colleague picks one and corrects it"],
                ["The Google text", "Copied, or left empty", "Drafted along with it"],
                ["Other languages", "Sent to a translator, later", "Drafted in the language you choose"],
                ["Who publishes", "Your team", "Your team, always"],
              ],
            },
            {
              kind: "flow",
              items: [
                { label: "Your data", note: "Name, features, category" },
                { label: "Three drafts", note: "In your tone, in your language" },
                { label: "Your team", note: "Picks one, corrects it, saves it", person: true },
                { label: "Online", note: "Only after a person said yes" },
              ],
            },
          ],
        },
        {
          id: "limits",
          title: "What it never does",
          blocks: [
            {
              kind: "list",
              items: [
                "It never publishes. A person saves the page, or nothing happens.",
                "It is never asked to fill a gap. Its instructions forbid a material, a size or a certificate that is not in your data, and because someone reads every draft, a mistake stops there.",
                "It never sees your customers. For a product page, only the name, the features and the category are sent.",
                "It never runs up a bill. A limit per person and per hour is built in.",
              ],
            },
          ],
        },
        {
          id: "other-tasks",
          title: "Other tasks it can take over",
          blocks: [
            {
              kind: "p",
              text: "The same method works for other things your team repeats every day:",
            },
            {
              kind: "list",
              items: [
                "Customer emails. Each message is sorted by subject and urgency, and a reply is waiting as a draft. Someone reads it and sends it.",
                "The morning summary. Yesterday's orders, the refunds and what looks unusual, in a few lines when you log in.",
                "Search. When a customer misspells a word or uses another one, your store still shows close products instead of an empty page.",
                "Abandoned carts. The reminder email talks about the products left behind instead of sending everyone the same sentence.",
              ],
            },
          ],
        },
        {
          id: "ask-ai",
          title: "PrestaShop 9.2 already has Ask AI. Why have something built?",
          blocks: [
            {
              kind: "p",
              text: "Ask AI is an assistant in a chat window, added to the back office in version 9.2. You ask a question or give an order, and it asks for your approval before acting. You connect it with your own key from an AI provider. If that is enough for you, use it: I can set it up for you.",
            },
            {
              kind: "p",
              text: "A button of your own makes sense when you want the draft inside the product page, written by your rules, or when your store is not on 9.2.",
            },
          ],
        },
      ],
      faq: [
        {
          q: "Will the AI publish on my store without asking?",
          a: "No. It fills a draft, and a person on your team reads it and saves it. That is how it is built, not an option someone can switch off.",
        },
        {
          q: "Does Google penalise texts written with AI?",
          a: "Not because an AI helped. Google judges whether the text is useful to the reader. What breaks its rules is producing many pages that add nothing. That is why your team corrects every draft before it goes online.",
        },
        {
          q: "What data leaves my store?",
          a: "For product pages: the product's name, features and category, sent to the AI provider through your own account. No customer names, no orders. If a task needs more, such as customer emails, we agree on it in writing first. If nothing may leave your server, the AI can run on it, and that costs more.",
        },
        {
          q: "What does it cost each month?",
          a: "You pay the AI provider directly, for what you use. By my own calculation, 30 product descriptions a day come to about $10 a month.",
        },
        {
          q: "Which versions of PrestaShop does it work on?",
          a: "The method works on 1.7 and 8. On version 9, I adapt it and test it on a copy of your store before installing it. On 1.6, the upgrade comes first.",
        },
      ],
      sources: [
        { label: "PrestaShop: how Ask AI works", href: ASK_AI },
        { label: "PrestaShop: what is new in 9.2", href: RELEASE_92 },
        { label: "Google: its guidance on AI-written content", href: GOOGLE_AI_TEXT },
      ],
    },
    fr: {
      name: "IA pour le travail quotidien",
      problem: "On écrit chaque fiche produit à la main.",
      summary:
        "Un bouton dans votre back-office prépare la description, le titre et le texte affiché par Google à partir de vos données. Votre équipe corrige, puis publie. Rien ne part en ligne tout seul.",
      summaryOnPhone:
        "Un bouton dans votre back-office prépare la description, le titre et le texte affiché par Google à partir de vos données. Votre équipe corrige, puis publie.",
      price: "Prix fixé après la vérification gratuite",
      metaTitle: "Fiches produits PrestaShop avec l'IA",
      metaDescription:
        "Un bouton dans votre back-office PrestaShop prépare vos fiches produits et vos textes Google à partir de vos données. Votre équipe corrige, puis publie.",
      title: "Arrêtez d'écrire chaque fiche produit à partir de zéro",
      lede: "J'ajoute un bouton dans votre back-office PrestaShop. Il propose un premier texte pour la description, le titre et l'extrait affiché par Google, en utilisant seulement les données que vous avez déjà. Votre équipe corrige et publie. Rien ne part en ligne tout seul.",
      facts: [
        { label: "Prix", value: "Fixé par écrit après la vérification gratuite" },
        { label: "Délai", value: "1 à 2 semaines, installé et montré à votre équipe" },
        { label: "Coût d'utilisation", value: "Environ 10 $ par mois pour 30 descriptions par jour" },
      ],
      sections: [
        {
          id: "day",
          title: "Ce que ça change un matin ordinaire",
          blocks: [
            {
              kind: "p",
              text: "Par exemple : un fournisseur vous envoie 30 nouveaux produits. Pour chacun, vous avez un nom, quelques caractéristiques et une catégorie.",
            },
            {
              kind: "table",
              head: ["Le travail", "Aujourd'hui", "Avec le bouton"],
              rows: [
                ["La description", "Quelqu'un l'écrit à partir de rien", "Trois propositions s'affichent. Votre collègue en choisit une et la corrige"],
                ["Le texte Google", "Copié, ou laissé vide", "Préparé en même temps"],
                ["Les autres langues", "Envoyées en traduction, plus tard", "Préparées dans la langue choisie"],
                ["Qui publie", "Votre équipe", "Votre équipe, toujours"],
              ],
            },
            {
              kind: "flow",
              items: [
                { label: "Vos données", note: "Nom, caractéristiques, catégorie" },
                { label: "Trois propositions", note: "Avec votre ton, dans votre langue" },
                { label: "Votre équipe", note: "Choisit, corrige, enregistre", person: true },
                { label: "En ligne", note: "Seulement après l'accord d'une personne" },
              ],
            },
          ],
        },
        {
          id: "limits",
          title: "Ce qu'il ne fait jamais",
          blocks: [
            {
              kind: "list",
              items: [
                "Il ne publie jamais. Une personne enregistre la fiche, sinon rien ne se passe.",
                "Il n'a jamais à combler un vide. Ses consignes lui interdisent une matière, une taille ou un certificat absent de vos données, et comme quelqu'un relit chaque texte, une erreur s'arrête là.",
                "Il ne voit jamais vos clients. Pour une fiche produit, seuls le nom, les caractéristiques et la catégorie sont envoyés.",
                "Il ne fait jamais exploser la facture. Une limite par personne et par heure est prévue.",
              ],
            },
          ],
        },
        {
          id: "other-tasks",
          title: "D'autres tâches qu'il peut prendre",
          blocks: [
            {
              kind: "p",
              text: "La même méthode marche pour d'autres choses que votre équipe répète chaque jour :",
            },
            {
              kind: "list",
              items: [
                "Les e-mails clients. Chaque message est classé par sujet et par urgence, et une réponse attend en brouillon. Quelqu'un la relit et l'envoie.",
                "Le résumé du matin. Les commandes de la veille, les remboursements et ce qui sort de l'ordinaire, en quelques lignes à votre connexion.",
                "La recherche. Quand un client fait une faute ou emploie un autre mot, votre boutique montre quand même des produits proches au lieu d'une page vide.",
                "Les paniers abandonnés. L'e-mail de relance parle des produits laissés dans le panier, au lieu d'envoyer la même phrase à tout le monde.",
              ],
            },
          ],
        },
        {
          id: "ask-ai",
          title: "PrestaShop 9.2 a déjà Ask AI. Pourquoi faire développer autre chose ?",
          blocks: [
            {
              kind: "p",
              text: "Ask AI est un assistant dans une fenêtre de discussion, ajouté au back-office dans la version 9.2. Vous posez une question ou donnez un ordre, et il demande votre accord avant d'agir. Vous le reliez avec votre propre clé chez un fournisseur d'IA. Si cela vous suffit, utilisez-le : je peux vous l'installer.",
            },
            {
              kind: "p",
              text: "Un bouton à vous est utile quand vous voulez le texte directement dans la fiche produit, écrit selon vos règles, ou quand votre boutique n'est pas en 9.2.",
            },
          ],
        },
      ],
      faq: [
        {
          q: "L'IA va-t-elle publier sur ma boutique sans demander ?",
          a: "Non. Elle remplit un brouillon, puis une personne de votre équipe le relit et l'enregistre. C'est construit comme ça, ce n'est pas une option que quelqu'un peut décocher.",
        },
        {
          q: "Google pénalise-t-il les textes écrits avec l'IA ?",
          a: "Pas parce qu'une IA a aidé. Google regarde si le texte est utile au lecteur. Ce qui enfreint ses règles, c'est de produire beaucoup de pages qui n'apportent rien. C'est pour cela que votre équipe corrige chaque texte avant la mise en ligne.",
        },
        {
          q: "Quelles données sortent de ma boutique ?",
          a: "Pour les fiches produits : le nom, les caractéristiques et la catégorie, envoyés au fournisseur d'IA avec votre propre compte. Aucun nom de client, aucune commande. Si une tâche en demande plus, comme les e-mails clients, nous en décidons d'abord par écrit. Si rien ne doit quitter votre serveur, l'IA peut tourner dessus, et cela coûte plus cher.",
        },
        {
          q: "Combien cela coûte-t-il chaque mois ?",
          a: "Vous payez directement le fournisseur d'IA, selon votre usage. D'après mon calcul, 30 descriptions par jour reviennent à environ 10 $ par mois.",
        },
        {
          q: "Sur quelles versions de PrestaShop cela fonctionne-t-il ?",
          a: "La méthode fonctionne sur la 1.7 et la 8. Sur la version 9, je l'adapte et je la teste sur une copie de votre boutique avant de l'installer. Sur la 1.6, on commence par la mise à jour.",
        },
      ],
      sources: [
        { label: "PrestaShop : comment fonctionne Ask AI (en anglais)", href: ASK_AI },
        { label: "PrestaShop : les nouveautés de la 9.2 (en anglais)", href: RELEASE_92 },
        { label: "Google : ses conseils sur les contenus écrits avec l'IA (en anglais)", href: GOOGLE_AI_TEXT },
      ],
    },
  },
};
