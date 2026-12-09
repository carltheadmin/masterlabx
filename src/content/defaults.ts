import type { Bilingual } from "@/lib/i18n";
import type { EmailSettings, GeneralSettings, PaymentSettings, SiteContent } from "@/lib/types";

const b = (en: string, fil: string): Bilingual => ({ en, fil });

export const defaultContent: SiteContent = {
  announcement: b(
    "Every paid Claude Skill includes a bonus Masterprompt and a full video guide.",
    "Bawat bayad na Claude Skill ay may kasamang bonus Masterprompt at kumpletong video guide."
  ),
  hero: {
    eyebrow: b("The Cheapest Claude Skills Store", "Ang Pinaka-abot-kayang Claude Skills Store"),
    titleTop: b("Unlock More Possibilities with", "Magbukas ng Mas Maraming Posibilidad gamit ang"),
    titleHighlight: b("Affordable Claude Skills.", "Abot-kayang Claude Skills."),
    titleEnd: b("", ""),
    description: b(
      "Discover useful Claude Skills built for real workflows, creative projects, and trending niches. Every paid purchase includes a bonus Masterprompt and a full video guide to help you get started.",
      "Tuklasin ang mga kapaki-pakinabang na Claude Skill para sa totoong workflow, creative project, at trending niche. Kasama sa bawat bayad na order ang bonus Masterprompt at kumpletong video guide upang matulungan kang makapagsimula."
    ),
    primaryLabel: b("Explore Store", "Tingnan ang Tindahan"),
    secondaryLabel: b("How It Works", "Paano Ito Gumagana"),
    includedTitle: b("Inside every paid order", "Sa loob ng bawat bayad na order"),
    included: [
      { title: b("The Claude Skill", "Ang Claude Skill"), body: b("The ready-to-use skill file for your workflow.", "Ang handa nang gamitin na skill file para sa iyong workflow.") },
      { title: b("Bonus Masterprompt", "Bonus Masterprompt"), body: b("A companion prompt that extends what the skill can do.", "Katuwang na prompt na nagpapalawak sa kakayahan ng skill.") },
      { title: b("Full Video Guide", "Kumpletong Video Guide"), body: b("A private walkthrough so you can start with confidence.", "Pribadong walkthrough upang makapagsimula ka nang may kumpiyansa.") },
    ],
  },
  trust: {
    ordersValue: "1,000+",
    ordersLabel: b("Successful Orders", "Matagumpay na Order"),
    ratingMode: "hidden",
    ratingValue: "",
    ratingLabel: b("Customer Rating", "Rating ng Customer"),
    reviewCount: "",
    reviewCountLabel: b("verified reviews", "na-verify na review"),
    verificationValue: "Manual",
    verificationLabel: b("Payment Review", "Pag-verify ng Bayad"),
    filesValue: "3 files",
    filesLabel: b("in every paid order", "sa bawat bayad na order"),
    note: b(
      "The 1,000+ successful orders milestone reflects the store's historical order experience before this website launched. Payment review and delivery are handled manually.",
      "Ang 1,000+ matagumpay na order ay sumasalamin sa dating karanasan ng tindahan sa mga order bago pa mailunsad ang website na ito. Manu-manong ginagawa ang pag-verify ng bayad at delivery."
    ),
  },
  featured: {
    eyebrow: b("Featured Skills", "Tampok na Skills"),
    title: b("Hand-picked Claude Skills", "Piniling mga Claude Skill"),
    description: b("A rotating selection chosen by the store admin for useful, everyday workflows.", "Piling mga produkto ng admin ng tindahan para sa kapaki-pakinabang na pang-araw-araw na workflow."),
    limit: 4,
  },
  latest: {
    eyebrow: b("Just published", "Bagong labas"),
    title: b("Latest Claude Skills", "Pinakabagong Claude Skills"),
    description: b("Newly published skills appear here automatically, so you always see the newest niches first.", "Awtomatikong lumalabas dito ang mga bagong skill, kaya lagi mong nakikita ang pinakabagong niche."),
    limit: 3,
    enabled: true,
  },
  categories: {
    eyebrow: b("Trending niches", "Trending na Niches"),
    title: b("Find a skill for your workflow", "Maghanap ng skill para sa iyong workflow"),
    description: b("These niches are selected by the admin and updated as new Claude Skills are published.", "Pinipili ng admin ang mga niche na ito at ina-update habang may nailalathalang bagong Claude Skill."),
  },
  bonuses: {
    eyebrow: b("Included, not extra", "Kasama, hindi dagdag"),
    title: b("Two bonuses with every paid purchase", "Dalawang bonus sa bawat bayad na order"),
    description: b("You pay once for the Claude Skill. The Masterprompt and the full video guide come with it — no upsells, no hidden add-ons.", "Isang bayad lang para sa Claude Skill. Kasama na ang Masterprompt at kumpletong video guide — walang upsell, walang itinatagong dagdag na bayad."),
    items: [
      {
        number: "01",
        title: b("Bonus Masterprompt", "Bonus Masterprompt"),
        body: b("Get an additional ready-to-use Masterprompt designed to complement the Claude Skill you purchased.", "Makakuha ng karagdagang Masterprompt na handa nang gamitin, dinisenyo upang kumplemento sa binili mong Claude Skill."),
      },
      {
        number: "02",
        title: b("Full Video Guide", "Kumpletong Video Guide"),
        body: b("Follow a full video tutorial that explains how to set up and use the product you purchased.", "Panoorin ang kumpletong video tutorial na nagpapaliwanag kung paano i-set up at gamitin ang binili mong produkto."),
      },
    ],
  },
  howItWorks: {
    eyebrow: b("Simple from start to finish", "Simple mula simula hanggang dulo"),
    title: b("How ordering works", "Paano ang pag-order"),
    description: b("Eight clear steps. No cart, no checkout maze — one product per order.", "Walong malinaw na hakbang. Walang cart, walang kumplikadong checkout — isang produkto kada order."),
    steps: [
      { title: b("Explore the Store", "Tingnan ang Tindahan"), body: b("Browse the available Claude Skills and find a product that matches your needs.", "Tingnan ang mga available na Claude Skill at pumili ng produktong bagay sa pangangailangan mo.") },
      { title: b("Choose Your Product", "Piliin ang Produkto"), body: b("Open the product page to review its description, features, price, and sample video.", "Buksan ang product page upang tingnan ang deskripsyon, features, presyo, at sample video.") },
      { title: b("Create an Account or Log In", "Gumawa ng Account o Mag-log In"), body: b("Register or log in using your email or Google account.", "Mag-register o mag-log in gamit ang iyong email o Google account.") },
      { title: b("Place Your Order", "I-place ang Order"), body: b("Click Buy Now, confirm your order details, and select your available payment method.", "I-click ang Buy Now, kumpirmahin ang detalye ng order, at piliin ang available na paraan ng pagbabayad.") },
      { title: b("Complete Your Payment", "Kumpletuhin ang Bayad"), body: b("Follow the displayed payment instructions and complete your payment.", "Sundin ang nakasaad na tagubilin sa pagbabayad at kumpletuhin ito.") },
      { title: b("Submit Your Receipt", "Isumite ang Resibo"), body: b("Upload your payment receipt through the website.", "I-upload ang resibo ng bayad sa website.") },
      { title: b("Payment Verification", "Pag-verify ng Bayad"), body: b("Our admin manually reviews and verifies the submitted payment.", "Manu-manong sinusuri at bine-verify ng aming admin ang isinumiteng bayad.") },
      { title: b("Receive Your Product", "Tanggapin ang Produkto"), body: b("After verification, your purchased Claude Skill, bonus Masterprompt, and full video guide are sent to your registered Gmail address. Check your Inbox, Spam, and Promotions folders.", "Pagkatapos ng verification, ipapadala sa iyong rehistradong Gmail ang Claude Skill, bonus Masterprompt, at kumpletong video guide. Tingnan ang Inbox, Spam, at Promotions.") },
    ],
  },
  why: {
    eyebrow: b("Why MasterLabX", "Bakit MasterLabX"),
    title: b("Affordable skills, real extras", "Abot-kayang skill, totoong dagdag na halaga"),
    description: b("Built for people who want useful Claude Skills without inflated prices or complicated funnels.", "Para sa mga taong gusto ng kapaki-pakinabang na Claude Skill na hindi sobrang mahal at hindi kumplikado."),
    items: [
      { title: b("Affordable Claude Skills", "Abot-kayang Claude Skills"), body: b("Discover useful Claude Skills at competitive prices.", "Tuklasin ang mga kapaki-pakinabang na Claude Skill sa abot-kayang presyo.") },
      { title: b("Extra Bonuses Included", "May Kasamang Bonus"), body: b("Every paid purchase comes with a bonus Masterprompt and full video guide.", "Bawat bayad na order ay may kasamang bonus Masterprompt at kumpletong video guide.") },
      { title: b("Niche-Focused Products", "Nakatuon sa Niche"), body: b("Explore Claude Skills designed for different workflows and emerging niches.", "Galugarin ang mga Claude Skill para sa iba't ibang workflow at umuusbong na niche.") },
      { title: b("Simple Ordering Process", "Simpleng Pag-order"), body: b("Browse, order, submit payment, and receive your product through Gmail.", "Tingnan, mag-order, magbayad, at tanggapin ang produkto sa Gmail.") },
    ],
  },
  faqPreview: {
    eyebrow: b("Questions", "Mga Tanong"),
    title: b("Frequently asked questions", "Mga madalas itanong"),
    description: b("Quick answers about the products, bonuses, payments, and delivery.", "Mabilis na sagot tungkol sa mga produkto, bonus, bayad, at delivery."),
    limit: 5,
  },
  contact: {
    eyebrow: b("Support", "Suporta"),
    title: b("Need Help? We're Here to Assist.", "Kailangan ng Tulong? Narito Kami Para Tumulong."),
    description: b("Have questions about a product, your order, or the purchasing process? Contact the MasterLabX support team through our official channels.", "May tanong tungkol sa produkto, order, o proseso ng pagbili? Makipag-ugnayan sa MasterLabX support team sa aming opisyal na channel."),
    responseNote: b("Support is handled manually. Please include your Order ID so we can help faster.", "Manu-manong ginagawa ang suporta. Isama ang iyong Order ID upang mas mabilis kaming makasagot."),
  },
  store: {
    title: b("Claude Skills for real workflows", "Mga Claude Skill para sa totoong workflow"),
    description: b("Search the full catalog by name, niche, or keyword. Every paid product includes a Masterprompt and a full video guide.", "Hanapin sa buong catalog ayon sa pangalan, niche, o keyword. Kasama sa bawat bayad na produkto ang Masterprompt at kumpletong video guide."),
  },
  howItWorksPage: {
    title: b("From browsing to Gmail delivery", "Mula pag-browse hanggang delivery sa Gmail"),
    description: b("MasterLabX keeps ordering deliberately simple: one product per order, manual payment review, and manual delivery to your registered Gmail.", "Sadyang simple ang pag-order sa MasterLabX: isang produkto kada order, manu-manong pag-verify ng bayad, at manu-manong delivery sa iyong rehistradong Gmail."),
    deliveryHeading: b("What arrives in your Gmail", "Ano ang dumarating sa iyong Gmail"),
    deliveryBody: b("After your payment is verified, the admin sends three things manually: the Claude Skill, the bonus Masterprompt, and the full video guide. Check Inbox, Spam, and Promotions, and keep your registered email active.", "Pagkatapos ma-verify ang bayad, manu-manong ipinapadala ng admin ang tatlong bagay: ang Claude Skill, bonus Masterprompt, at kumpletong video guide. Tingnan ang Inbox, Spam, at Promotions, at panatilihing aktibo ang rehistradong email."),
    paymentHeading: b("How payment review works", "Paano ang review ng bayad"),
    paymentBody: b("You pay through an enabled method, then upload a JPG, PNG, or PDF receipt with the amount, reference ID, and payment date. Nothing is auto-approved: the admin checks the actual payment and either approves it or rejects it with a reason so you can resubmit.", "Magbabayad ka sa enabled na paraan, pagkatapos mag-upload ng JPG, PNG, o PDF na resibo na may halaga, reference ID, at petsa ng bayad. Walang awtomatikong pag-apruba: sinusuri ng admin ang aktwal na bayad at inaaprubahan ito o tinatanggihan nang may dahilan upang makapagsumite ka muli."),
  },
  faqPage: {
    title: b("Answers before you buy", "Mga sagot bago ka bumili"),
    description: b("Everything about the products, bonuses, payments, delivery, accounts, and licensing. Still unsure? Message us on Discord or email support.", "Lahat tungkol sa produkto, bonus, bayad, delivery, account, at lisensya. Hindi pa sigurado? Mag-message sa Discord o mag-email sa support."),
  },
  contactPage: {
    title: b("Let's Get You the Help You Need.", "Tulungan Ka Namin sa Kailangan Mo."),
    description: b("Whether you have a question about our Claude Skills, need assistance with an order, or want help with your purchase, our support team is ready to assist.", "Kung may tanong ka tungkol sa aming Claude Skill, kailangan ng tulong sa order, o gustong malaman ang tungkol sa binili, handa ang aming support team na tumulong."),
    discordBody: b("Ask order questions, follow delivery updates, and read announcements in the official MasterLabX server.", "Magtanong tungkol sa order, sundan ang delivery updates, at basahin ang mga anunsyo sa opisyal na MasterLabX server."),
    emailBody: b("Best for receipt problems and anything that needs a private reply. Include your Order ID so support can find it fast.", "Pinakamainam para sa problema sa resibo at anumang kailangan ng pribadong sagot. Isama ang Order ID para mabilis itong mahanap."),
  },
  footer: {
    description: b("Affordable Claude Skills for different workflows, tasks, and trending niches. Every paid purchase includes a bonus Masterprompt and a full video guide.", "Abot-kayang Claude Skills para sa iba't ibang workflow, gawain, at trending niche. Kasama sa bawat bayad na order ang bonus Masterprompt at kumpletong video guide."),
  },
  legal: {
    businessName: "[Registered business name]",
    registeredAddress: "[Registered business address]",
    jurisdiction: "[Jurisdiction]",
    effectiveDate: "2026-12-09",
    refundWindowNote: "[Any statutory refund window that applies in your jurisdiction]",
  },
};

export const defaultPaymentSettings: PaymentSettings = {
  methods: [
    {
      id: "gcash",
      label: "GCash",
      region: "PH",
      enabled: false,
      accountName: "",
      accountNumber: "",
      bankName: "GCash",
      qrPath: "/payments/gcash.png",
      instructions: b(
        "Send the exact amount to the GCash details below, then upload your receipt with the reference number.",
        "Ipadala ang eksaktong halaga sa GCash details sa ibaba, pagkatapos i-upload ang resibo kasama ang reference number."
      ),
      note: b("The uploaded GCash QR shows a masked mobile number. Add the full account details here before enabling it.", "Ang na-upload na GCash QR ay may nakatagong mobile number. Idagdag ang kumpletong detalye ng account bago ito i-enable."),
    },
    {
      id: "maya",
      label: "Maya",
      region: "PH",
      enabled: false,
      accountName: "",
      accountNumber: "",
      bankName: "Maya",
      qrPath: "/payments/maya.png",
      instructions: b(
        "Send the exact amount to the Maya details below, then upload your receipt with the reference number.",
        "Ipadala ang eksaktong halaga sa Maya details sa ibaba, pagkatapos i-upload ang resibo kasama ang reference number."
      ),
      note: b("The uploaded Maya QR shows a masked mobile number. Add the full account details here before enabling it.", "Ang na-upload na Maya QR ay may nakatagong mobile number. Idagdag ang kumpletong detalye ng account bago ito i-enable."),
    },
    {
      id: "gotyme",
      label: "GoTyme Bank",
      region: "PH",
      enabled: false,
      accountName: "",
      accountNumber: "",
      bankName: "GoTyme Bank",
      qrPath: "/payments/gotyme.png",
      instructions: b(
        "Send the exact amount to the GoTyme Bank details below, then upload your receipt with the reference number.",
        "Ipadala ang eksaktong halaga sa GoTyme Bank details sa ibaba, pagkatapos i-upload ang resibo kasama ang reference number."
      ),
      note: b("The uploaded GoTyme QR shows a masked account number. Add the full account details here before enabling it.", "Ang na-upload na GoTyme QR ay may nakatagong account number. Idagdag ang kumpletong detalye ng account bago ito i-enable."),
    },
    {
      id: "wise",
      label: "Wise USD Account",
      region: "International",
      enabled: false,
      accountName: "",
      accountNumber: "",
      bankName: "Wise",
      qrPath: "/payments/wise.png",
      instructions: b(
        "Send the exact USD amount to the Wise account below, then upload your receipt with the reference number.",
        "Ipadala ang eksaktong USD na halaga sa Wise account sa ibaba, pagkatapos i-upload ang resibo kasama ang reference number."
      ),
      note: b("The uploaded Wise QR shows the handle @aurorad328. Add the account holder name and full details before enabling it.", "Ang na-upload na Wise QR ay nagpapakita ng handle na @aurorad328. Idagdag ang pangalan ng account holder at kumpletong detalye bago ito i-enable."),
    },
    {
      id: "paypal",
      label: "PayPal",
      region: "International",
      enabled: false,
      accountName: "",
      accountNumber: "",
      bankName: "PayPal",
      qrPath: "",
      instructions: b(
        "Send the exact USD amount to the PayPal account below, then upload your receipt with the transaction ID.",
        "Ipadala ang eksaktong USD na halaga sa PayPal account sa ibaba, pagkatapos i-upload ang resibo kasama ang transaction ID."
      ),
      note: b("No PayPal account details or QR were supplied, so this method stays disabled until you add them.", "Walang ibinigay na PayPal account details o QR, kaya mananatiling disabled ang paraang ito hanggang idagdag mo ang mga ito."),
    },
  ],
};

export const defaultEmailSettings: EmailSettings = {
  senderName: "MasterLabX",
  supportEmail: "official.masterlabx@gmail.com",
  adminNotificationEmail: "official.masterlabx@gmail.com",
  signature: "MasterLabX — Your Hub for AI Mastery",
  verificationEnabled: true,
  resetEnabled: true,
  securityNoticesEnabled: true,
  deliveryTemplate: {
    en: "Hello {{customer_name}},\n\nYour order {{order_id}} for {{product_name}} has been delivered to this Gmail address.\n\nThe email contains your Claude Skill, the bonus Masterprompt, and the full video guide. Please check Inbox, Spam, and Promotions.\n\nIf anything is missing, reply to this message or contact official.masterlabx@gmail.com.\n\n{{signature}}",
    fil: "Kumusta {{customer_name}},\n\nAng order mong {{order_id}} para sa {{product_name}} ay naihatid na sa Gmail address na ito.\n\nNasa email ang iyong Claude Skill, bonus Masterprompt, at kumpletong video guide. Paki-check ang Inbox, Spam, at Promotions.\n\nKung may kulang, i-reply ang mensaheng ito o makipag-ugnayan sa official.masterlabx@gmail.com.\n\n{{signature}}",
  },
};

export const defaultGeneralSettings: GeneralSettings = {
  storeName: "MasterLabX",
  supportEmail: "official.masterlabx@gmail.com",
  discordUrl: "https://discord.gg/JDd8y8dxzn",
  maintenanceNote: { en: "", fil: "" },
  enabledLocales: ["en", "fil"],
};

export const defaultFaqs = [
  { category_en: "General", category_fil: "Pangkalahatan", question_en: "What is MasterLabX?", answer_en: "MasterLabX is an online store offering affordable Claude Skills for different workflows, tasks, and trending niches.", question_fil: "Ano ang MasterLabX?", answer_fil: "Ang MasterLabX ay isang online store na nag-aalok ng abot-kayang Claude Skills para sa iba't ibang workflow, gawain, at trending niche.", sort_order: 10 },
  { category_en: "General", category_fil: "Pangkalahatan", question_en: "What are Claude Skills?", answer_en: "Claude Skills are reusable instructions and resources designed to help Claude perform particular tasks and workflows more consistently.", question_fil: "Ano ang Claude Skills?", answer_fil: "Ang Claude Skills ay mga paulit-ulit na magagamit na tagubilin at resources na dinisenyo upang matulungan ang Claude na gawin ang partikular na gawain at workflow nang mas pare-pareho.", sort_order: 20 },
  { category_en: "General", category_fil: "Pangkalahatan", question_en: "Who can use the products?", answer_en: "Anyone with a compatible Claude account can use products that meet the requirements stated on their individual product pages.", question_fil: "Sino ang makakagamit ng mga produkto?", answer_fil: "Kahit sino na may compatible na Claude account ay makakagamit ng mga produktong tumutugma sa mga requirement na nakasaad sa kanilang product page.", sort_order: 30 },
  { category_en: "General", category_fil: "Pangkalahatan", question_en: "Are your products beginner-friendly?", answer_en: "Our products are designed to be easy to understand. Each paid purchase also includes a bonus Masterprompt and full video guide.", question_fil: "Madali ba para sa mga beginner ang inyong produkto?", answer_fil: "Dinisenyo ang aming mga produkto upang madaling maintindihan. Kasama rin sa bawat bayad na order ang bonus Masterprompt at kumpletong video guide.", sort_order: 40 },
  { category_en: "Products and Bonuses", category_fil: "Mga Produkto at Bonus", question_en: "What do I receive after purchasing?", answer_en: "You receive the purchased Claude Skill, a bonus Masterprompt, and a bonus full video guide.", question_fil: "Ano ang matatanggap ko pagkatapos bumili?", answer_fil: "Matatanggap mo ang biniling Claude Skill, bonus Masterprompt, at bonus na kumpletong video guide.", sort_order: 50 },
  { category_en: "Products and Bonuses", category_fil: "Mga Produkto at Bonus", question_en: "Are the bonuses included in the price?", answer_en: "Yes. The Masterprompt and full video guide are included with every paid product purchase.", question_fil: "Kasama ba ang mga bonus sa presyo?", answer_fil: "Oo. Kasama sa bawat bayad na order ang Masterprompt at kumpletong video guide.", sort_order: 60 },
  { category_en: "Products and Bonuses", category_fil: "Mga Produkto at Bonus", question_en: "Can I preview a product before purchasing?", answer_en: "Selected products have one public sample video on their product pages. Availability depends on the product.", question_fil: "Maaari ko bang i-preview ang produkto bago bumili?", answer_fil: "Ang piling produkto ay may isang pampublikong sample video sa kanilang product page. Depende ito sa produkto.", sort_order: 70 },
  { category_en: "Products and Bonuses", category_fil: "Mga Produkto at Bonus", question_en: "Will you add new products?", answer_en: "Yes. We aim to continually expand our store with new Claude Skills for different workflows and emerging niches.", question_fil: "Magdadagdag ba kayo ng bagong produkto?", answer_fil: "Oo. Patuloy naming pinalalawak ang tindahan gamit ang mga bagong Claude Skill para sa iba't ibang workflow at umuusbong na niche.", sort_order: 80 },
  { category_en: "Products and Bonuses", category_fil: "Mga Produkto at Bonus", question_en: "Will purchased products receive updates?", answer_en: "If a product receives an update, existing eligible customers can receive the updated version without an additional charge.", question_fil: "Makakatanggap ba ng update ang biniling produkto?", answer_fil: "Kung ma-update ang isang produkto, makakatanggap ng updated na bersyon ang mga eligible na customer nang walang karagdagang bayad.", sort_order: 90 },
  { category_en: "Ordering and Payments", category_fil: "Pag-order at Bayad", question_en: "How do I order?", answer_en: "Browse the store, select your preferred product, log in or register, click Buy Now, follow the payment instructions, and submit your receipt.", question_fil: "Paano ako mag-oorder?", answer_fil: "Tingnan ang tindahan, piliin ang gustong produkto, mag-log in o mag-register, i-click ang Buy Now, sundin ang tagubilin sa pagbabayad, at isumite ang resibo.", sort_order: 100 },
  { category_en: "Ordering and Payments", category_fil: "Pag-order at Bayad", question_en: "What payment methods are accepted?", answer_en: "Available payment methods include GCash, Maya, GoTyme Bank, Wise, and PayPal, depending on your country. Only methods enabled in the admin dashboard appear at checkout.", question_fil: "Anong paraan ng pagbabayad ang tinatanggap?", answer_fil: "Kasama sa mga available na paraan ang GCash, Maya, GoTyme Bank, Wise, at PayPal, depende sa iyong bansa. Ang mga naka-enable na paraan lamang sa admin dashboard ang lumalabas sa checkout.", sort_order: 110 },
  { category_en: "Ordering and Payments", category_fil: "Pag-order at Bayad", question_en: "Is payment verification automatic?", answer_en: "No. Our team manually reviews submitted payment receipts before confirming an order.", question_fil: "Awtomatiko ba ang pag-verify ng bayad?", answer_fil: "Hindi. Manu-manong sinusuri ng aming team ang isinumiteng resibo ng bayad bago kumpirmahin ang order.", sort_order: 120 },
  { category_en: "Ordering and Payments", category_fil: "Pag-order at Bayad", question_en: "How long does verification take?", answer_en: "Verification and delivery are handled manually. Processing time may vary. Check your order status for updates.", question_fil: "Gaano katagal ang verification?", answer_fil: "Manu-manong ginagawa ang verification at delivery. Maaaring mag-iba ang tagal. Tingnan ang status ng order para sa update.", sort_order: 130 },
  { category_en: "Ordering and Payments", category_fil: "Pag-order at Bayad", question_en: "Can I submit a new receipt if my receipt is rejected?", answer_en: "Yes. Follow the rejection instructions and submit a corrected receipt. Your receipt history stays visible in your account.", question_fil: "Maaari ba akong magsumite ng bagong resibo kung tinanggihan ang una?", answer_fil: "Oo. Sundin ang tagubilin sa pagtanggi at magsumite ng tamang resibo. Mananatiling makikita sa account mo ang kasaysayan ng mga resibo.", sort_order: 140 },
  { category_en: "Delivery", category_fil: "Delivery", question_en: "How will I receive my purchase?", answer_en: "Your purchased product and included bonuses are sent manually to the Gmail address registered with your order.", question_fil: "Paano ko matatanggap ang binili ko?", answer_fil: "Manu-manong ipinapadala sa Gmail address na nakarehistro sa order mo ang biniling produkto at mga kasamang bonus.", sort_order: 150 },
  { category_en: "Delivery", category_fil: "Delivery", question_en: "Where should I check for my delivery?", answer_en: "Check your Gmail Inbox, Spam, and Promotions folders.", question_fil: "Saan ko titingnan ang delivery?", answer_fil: "Tingnan ang iyong Gmail Inbox, Spam, at Promotions folder.", sort_order: 160 },
  { category_en: "Delivery", category_fil: "Delivery", question_en: "Why haven't I received my product yet?", answer_en: "Your payment may still be under review or your delivery may still be processing. Check your order status or contact support.", question_fil: "Bakit wala pa ang produkto ko?", answer_fil: "Maaaring sinusuri pa ang bayad mo o ginagawa pa ang delivery. Tingnan ang status ng order o makipag-ugnayan sa support.", sort_order: 170 },
  { category_en: "Accounts and Support", category_fil: "Account at Suporta", question_en: "Do I need an account to order?", answer_en: "Yes. You need to register or log in to place an order and track its status.", question_fil: "Kailangan ba ng account para mag-order?", answer_fil: "Oo. Kailangan mong mag-register o mag-log in upang makapag-order at masubaybayan ang status nito.", sort_order: 180 },
  { category_en: "Accounts and Support", category_fil: "Account at Suporta", question_en: "What if I forget my password?", answer_en: "Use the Forgot Password option on the login page to receive a secure reset link.", question_fil: "Paano kung nakalimutan ko ang password?", answer_fil: "Gamitin ang Forgot Password sa login page upang makatanggap ng secure na reset link.", sort_order: 190 },
  { category_en: "Accounts and Support", category_fil: "Account at Suporta", question_en: "How can I contact support?", answer_en: "Contact us through our official Discord server or support Gmail: https://discord.gg/JDd8y8dxzn and official.masterlabx@gmail.com.", question_fil: "Paano ako makikipag-ugnayan sa support?", answer_fil: "Makipag-ugnayan sa aming opisyal na Discord server o support Gmail: https://discord.gg/JDd8y8dxzn at official.masterlabx@gmail.com.", sort_order: 200 },
  { category_en: "Refunds and Licensing", category_fil: "Refund at Lisensya", question_en: "Are purchases refundable?", answer_en: "Our intended policy is no refunds for digital products, subject to applicable consumer-protection laws and mandatory legal rights. Contact support if you experience a verified delivery problem.", question_fil: "Maaari bang i-refund ang binili?", answer_fil: "Ang nilalayong polisiya ay walang refund para sa digital product, alinsunod sa mga naaangkop na batas sa proteksyon ng mamimili at mandatory na legal na karapatan. Makipag-ugnayan sa support kung may na-verify na problema sa delivery.", sort_order: 210 },
  { category_en: "Refunds and Licensing", category_fil: "Refund at Lisensya", question_en: "Can I resell or redistribute purchased files?", answer_en: "No. Products are intended for personal use. Reselling, redistribution, sharing, and publicly uploading original product files are prohibited under the intended license.", question_fil: "Maaari ko bang ibenta muli o ipamahagi ang biniling file?", answer_fil: "Hindi. Para sa personal na paggamit ang mga produkto. Ipinagbabawal sa nilalayong lisensya ang muling pagbebenta, pamamahagi, pagbabahagi, at pampublikong pag-upload ng orihinal na product file.", sort_order: 220 },
  { category_en: "Refunds and Licensing", category_fil: "Refund at Lisensya", question_en: "Can I customize the prompts?", answer_en: "Yes. You may customize purchased prompts for your own personal projects, subject to the product license.", question_fil: "Maaari ko bang i-customize ang mga prompt?", answer_fil: "Oo. Maaari mong i-customize ang biniling prompt para sa iyong personal na proyekto, alinsunod sa lisensya ng produkto.", sort_order: 230 },
];
