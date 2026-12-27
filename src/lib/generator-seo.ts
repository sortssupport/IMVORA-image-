import type { ToolSeoContent } from "@/lib/tool-seo";

export type GeneratorSlug =
  | "qr-code-generator"
  | "wifi-qr-generator"
  | "whatsapp-qr-generator"
  | "business-qr-generator"
  | "vcard-qr-generator"
  | "barcode-generator"
  | "password-generator"
  | "random-number-generator"
  | "random-name-picker"
  | "lorem-ipsum-generator";

const QR_FORMATS =
  "Output: PNG at 256, 512, 1024 or 2048 px, and scalable SVG for print. Custom QR and background colours, adjustable quiet zone, four error-correction levels (L, M, Q, H), and an optional logo in the centre (PNG, JPG, WebP, SVG or GIF).";

const LOCAL_FAQ = {
  question: "Is my information uploaded or saved?",
  answer:
    "No. The code is generated entirely in your browser. Nothing you type is sent to a server, logged or stored, and it is cleared when you leave the page.",
};

export const GENERATOR_SEO_CONTENT: Record<GeneratorSlug, ToolSeoContent> = {
  "qr-code-generator": {
    seoTitle: "Free QR Code Generator – Custom PNG & SVG",
    seoDescription:
      "Create a QR code for any link or text in seconds. Choose colours and error correction, then download a high-resolution PNG or SVG. Free, no sign-up.",
    intro: [
      "The IMVORA QR Code Generator turns a website link, a short message, an email address or a phone number into a QR code that any phone camera can scan. The preview updates as you type, so you can see the code change before you download it.",
      "Codes are static: the content is stored inside the QR pattern itself, with no redirect service in between. They never expire and keep working even if IMVORA goes offline, which also means nobody tracks who scans them.",
    ],
    howToSteps: [
      "Type or paste a URL or text into the Content box, or tap an example such as Website or Email.",
      "Adjust the QR colour, background, error correction and quiet zone if you like.",
      "Check the live preview and scan it with your phone to test it.",
      "Download a PNG (up to 2048 × 2048 px) or an SVG for print and design work.",
    ],
    supportedFormats: QR_FORMATS,
    limitations:
      "A single QR code holds up to about 2,900 characters at low error correction, but long content makes a dense code that is harder to scan. Keep links short where possible. Dark codes on a light background scan most reliably.",
    useCases: [
      "Linking posters, flyers and packaging to a website or menu",
      "Sharing a Google Form, payment page or social profile",
      "Adding a scannable link to presentations and printed documents",
    ],
    faqs: [
      {
        question: "Do these QR codes expire?",
        answer:
          "No. They are static codes with your content encoded directly in the pattern, so they work forever and do not depend on any IMVORA server.",
      },
      {
        question: "Should I download PNG or SVG?",
        answer:
          "Use PNG for websites, documents and messaging. Use SVG for printing and design tools, because it scales to any size without becoming blurry.",
      },
      {
        question: "What does error correction do?",
        answer:
          "It adds redundancy so the code still scans if part of it is dirty, scratched or covered. Higher levels are more robust but make the code denser. Medium suits most uses.",
      },
      {
        question: "Can I use coloured QR codes?",
        answer:
          "Yes, as long as the QR colour is clearly darker than the background. IMVORA warns you if the contrast is too low or the colours are inverted, because many scanners cannot read those.",
      },
      LOCAL_FAQ,
    ],
  },
  "wifi-qr-generator": {
    seoTitle: "Wi-Fi QR Code Generator – Share Wi-Fi Without Typing",
    seoDescription:
      "Make a Wi-Fi QR code so guests can join your network by scanning. Supports WPA/WPA2/WPA3, WEP, open and hidden networks. Created privately in your browser.",
    intro: [
      "A Wi-Fi QR code lets guests connect to your network by pointing their phone camera at it. No more spelling out long passwords. It is ideal for homes, offices, cafés, hotels and events.",
      "IMVORA builds the code in the standard Wi-Fi format that Android and iPhone cameras recognise, escaping special characters in your network name and password so they are read correctly. Your password never leaves your browser.",
    ],
    howToSteps: [
      "Enter your network name (SSID) exactly as it appears in the Wi-Fi list.",
      "Choose the security type (WPA/WPA2/WPA3 for most routers) and enter the password.",
      "Tick Hidden network if your router does not broadcast its name.",
      "Scan the preview with your phone to test it, then download a PNG or SVG and print it.",
    ],
    supportedFormats: QR_FORMATS,
    limitations:
      "Enterprise (802.1X/EAP) networks used by some companies and universities are not supported. If you change your Wi-Fi password, create and print a new code.",
    useCases: [
      "A framed guest Wi-Fi card at home or in a holiday rental",
      "Table cards in cafés and restaurants",
      "Meeting rooms, co-working spaces and event check-in desks",
    ],
    faqs: [
      {
        question: "Which phones can scan Wi-Fi QR codes?",
        answer:
          "iPhones with iOS 11 or later and most Android phones from 2018 onwards can join Wi-Fi straight from the camera app. Older phones may need a QR scanner app.",
      },
      {
        question: "Which security type should I choose?",
        answer:
          "Choose WPA/WPA2/WPA3 for almost all modern routers. Choose WEP only for very old equipment, and None for open networks without a password.",
      },
      {
        question: "My network name has symbols like ; or , in it. Will it work?",
        answer:
          "Yes. IMVORA escapes special characters (\\ ; , : and \") as the Wi-Fi QR format requires, so names and passwords with symbols are read correctly.",
      },
      LOCAL_FAQ,
    ],
  },
  "whatsapp-qr-generator": {
    seoTitle: "WhatsApp QR Code Generator – Chat Link With Message",
    seoDescription:
      "Create a WhatsApp QR code that opens a chat with your number, with an optional pre-filled message. Ideal for shops and businesses. Free PNG and SVG download.",
    intro: [
      "A WhatsApp QR code opens a chat with your phone number as soon as someone scans it. Customers don't need to save your number first. You can add a pre-filled message, such as \"Hi, I'd like to order…\", so they only have to tap send.",
      "IMVORA builds an official wa.me click-to-chat link from your country code and number, shows you the link to test, and turns it into a QR code for counters, flyers, packaging and social posts.",
    ],
    howToSteps: [
      "Enter your country code (for example 91 for India) and your phone number without the leading 0.",
      "Optionally type a message that will appear pre-filled in the chat.",
      "Tap the chat link to check it opens the right WhatsApp chat.",
      "Download the QR code as PNG or SVG and share or print it.",
    ],
    supportedFormats: QR_FORMATS,
    limitations:
      "The number must be registered on WhatsApp or WhatsApp Business. Group invite links are not created here; paste a group invite link into the QR Code Generator instead.",
    useCases: [
      "Order and enquiry QR codes for shops, restaurants and home businesses",
      "Customer support links on packaging, invoices and receipts",
      "Event and community sign-up via WhatsApp",
    ],
    faqs: [
      {
        question: "Do people need to save my number to message me?",
        answer:
          "No. Scanning the code opens a WhatsApp chat with your number directly, without adding a contact.",
      },
      {
        question: "Does it work with WhatsApp Business?",
        answer: "Yes. The wa.me link works for both regular WhatsApp and WhatsApp Business numbers.",
      },
      {
        question: "Can I change the message later?",
        answer:
          "The message is part of the code, so changing it means generating and printing a new QR code. The chat itself is always editable before sending.",
      },
      LOCAL_FAQ,
    ],
  },
  "business-qr-generator": {
    seoTitle: "Business QR Code Generator – Save Contact Info",
    seoDescription:
      "Put your business name, phone, email, address and website into one QR code that customers can save to their contacts. Free, private, PNG and SVG download.",
    intro: [
      "A business QR code gives customers all your contact details in one scan. IMVORA stores your business name, phone, email, website and address as a standard contact card, so phones offer to save it straight to the address book.",
      "It is perfect for shop counters, flyers, packaging, trade-show stands and the back of business cards, where customers want your details without typing them in.",
    ],
    howToSteps: [
      "Enter your business name and at least one way to contact you.",
      "Add your website and address if you want them included.",
      "Scan the preview with your phone to check the contact card.",
      "Download the QR code as PNG or SVG for print or digital use.",
    ],
    supportedFormats: QR_FORMATS,
    limitations:
      "The details are stored in the code itself, so any change (a new phone number, say) needs a new code. Fewer fields make a smaller code that scans more easily.",
    useCases: [
      "Shop counters, menus and receipts",
      "Flyers, brochures and product packaging",
      "Exhibition stands and networking events",
    ],
    faqs: [
      {
        question: "What happens when someone scans it?",
        answer:
          "Their phone shows your business details as a contact card with an option to save it. Phone numbers, email and website are tappable.",
      },
      {
        question: "What is the difference from the vCard QR Generator?",
        answer:
          "The Business QR Generator is set up for a company or shop, with the business name as the contact. Use the vCard QR Generator for a person, with first and last name and job title.",
      },
      LOCAL_FAQ,
    ],
  },
  "vcard-qr-generator": {
    seoTitle: "vCard QR Code Generator – Digital Business Card",
    seoDescription:
      "Create a vCard QR code with your name, company, phone, email, website and address. One scan saves you to any phone's contacts. Also download a .vcf file.",
    intro: [
      "A vCard QR code is a digital business card. When someone scans it, their phone opens your contact details and saves them in one tap: name, company, job title, phone, email, website and address.",
      "IMVORA uses the vCard 3.0 standard supported by Android, iPhone, Google Contacts and Outlook, and correctly escapes commas and semicolons in your details. You can also download the same contact as a .vcf file.",
    ],
    howToSteps: [
      "Fill in your name and the contact details you want to share.",
      "Check the preview and scan it with your phone to see the contact card.",
      "Download the QR code as PNG or SVG for your business card, email signature or slides.",
      "Optionally download the .vcf file to attach to emails or share directly.",
    ],
    supportedFormats: `${QR_FORMATS} The contact can also be downloaded as a .vcf (vCard 3.0) file.`,
    limitations:
      "Photos and logos are not embedded, which keeps the code small and reliable. Each extra field makes the code denser, so include only what people need.",
    useCases: [
      "Printed business cards and name badges",
      "Conference slides and email signatures",
      "Sharing contact details at meetings without typing",
    ],
    faqs: [
      {
        question: "Will it work on iPhone and Android?",
        answer:
          "Yes. Both iPhone and Android cameras recognise vCard QR codes and offer to add the contact.",
      },
      {
        question: "What is a .vcf file?",
        answer:
          "It is the standard contact-card file format. You can email it or open it on a computer or phone to import the contact.",
      },
      {
        question: "Why is my QR code very dense?",
        answer:
          "Every field adds data. Remove fields you don't need, or download a larger PNG or SVG so the code prints clearly.",
      },
      LOCAL_FAQ,
    ],
  },
  "barcode-generator": {
    seoTitle: "Barcode Generator – Code 128, EAN-13, UPC-A, Code 39",
    seoDescription:
      "Create Code 128, EAN-13, UPC-A, Code 39 and ITF barcodes online. Automatic check digits, live preview, and PNG or SVG download. Free and private.",
    intro: [
      "The IMVORA Barcode Generator creates the five most common 1D barcodes: Code 128 for general labels, EAN-13 and UPC-A for retail products, Code 39 for industry and ID badges, and ITF (Interleaved 2 of 5) for shipping cartons.",
      "It checks your input for the selected format and explains what's wrong if it can't be encoded. It also calculates EAN-13 and UPC-A check digits for you and catches mistyped ones. Download a crisp SVG for print, or a high-resolution PNG.",
    ],
    howToSteps: [
      "Choose the barcode type that matches where it will be scanned.",
      "Enter the value. For EAN-13 and UPC-A you can leave out the check digit.",
      "Adjust bar width, height, colours and whether to show the text below.",
      "Download a PNG (1×, 2× or 4× resolution) or an SVG.",
    ],
    supportedFormats:
      "Formats: Code 128 (ASCII), EAN-13 (12–13 digits), UPC-A (11–12 digits), Code 39 (A–Z, 0–9, space and - . $ / + %) and ITF (even number of digits). Output: PNG and SVG.",
    limitations:
      "Retail EAN/UPC numbers must be licensed from GS1 to be used on products sold in stores; this tool only draws the barcode. Keep dark bars on a light background for reliable scanning.",
    useCases: [
      "Inventory, asset and shelf labels (Code 128)",
      "Product packaging with GS1-assigned numbers (EAN-13, UPC-A)",
      "Shipping cartons (ITF) and ID badges (Code 39)",
    ],
    faqs: [
      {
        question: "Which barcode type should I use?",
        answer:
          "Use Code 128 for most internal labels. It is compact and supports letters and numbers. Use EAN-13 or UPC-A only for retail products with official GS1 numbers.",
      },
      {
        question: "What is a check digit?",
        answer:
          "The last digit of EAN-13 and UPC-A codes is calculated from the others so scanners can detect misreads. Enter 12 (EAN-13) or 11 (UPC-A) digits and IMVORA adds it for you.",
      },
      {
        question: "Can I print the barcode?",
        answer:
          "Yes. Download the SVG or a 4× PNG for sharp printing, and keep the quiet zone (white space) on both sides so scanners can find the code.",
      },
      LOCAL_FAQ,
    ],
  },
  "password-generator": {
    seoTitle: "Strong Password Generator – Secure & Random",
    seoDescription:
      "Generate strong random passwords on your device with crypto.getRandomValues. Choose length, symbols and numbers. Passwords are never sent or saved.",
    intro: [
      "Strong passwords are long and truly random. The IMVORA Password Generator creates them on your own device using the browser's cryptographically secure random number generator (crypto.getRandomValues), with unbiased sampling so every character is equally likely.",
      "Choose the length and which characters to include, exclude look-alike characters such as I, l, 1, O and 0 for passwords you will type by hand, and generate up to 50 at once. Every password includes at least one character from each type you select.",
    ],
    howToSteps: [
      "Set the length; 16 characters or more is recommended for important accounts.",
      "Choose uppercase, lowercase, numbers and symbols.",
      "Optionally exclude look-alike characters.",
      "Copy a password and save it in your password manager.",
    ],
    supportedFormats: "Length from 4 to 128 characters. Generate 1, 5, 10, 20 or 50 passwords at a time.",
    limitations:
      "Some websites limit password length or which symbols are allowed. If a site rejects a password, turn off symbols or shorten it. Use a password manager to store passwords safely.",
    useCases: [
      "New accounts and password changes",
      "Wi-Fi network and router admin passwords",
      "API keys, test accounts and temporary access codes",
    ],
    faqs: [
      {
        question: "Are the passwords really random?",
        answer:
          "Yes. They use crypto.getRandomValues, the browser's cryptographically secure generator, with rejection sampling to avoid bias. Math.random is not used.",
      },
      {
        question: "Does IMVORA see or store my passwords?",
        answer:
          "No. Passwords are created on your device and never sent, logged or saved. Refreshing the page clears them.",
      },
      {
        question: "How long should my password be?",
        answer:
          "At least 12 characters, and 16 or more for email, banking and other important accounts. Length adds more strength than complexity.",
      },
      {
        question: "What does the strength meter show?",
        answer:
          "An estimate of entropy in bits, based on the length and the number of possible characters. Around 60 bits or more is strong, and 90+ is very strong.",
      },
    ],
  },
  "random-number-generator": {
    seoTitle: "Random Number Generator – Unique or Repeating Numbers",
    seoDescription:
      "Generate random numbers in any range, one or thousands at a time, with or without duplicates. Fair and secure. Copy results or download TXT or CSV.",
    intro: [
      "Need a number from 1 to 10, six lottery picks, or 500 random IDs for a test file? Set a minimum and a maximum, say how many numbers you want, and press Generate. Negative numbers and very large ranges work too, and one draw can hold up to 10,000 numbers.",
      "Two switches change the kind of draw you get. No duplicates works like pulling numbered balls from a bag: once a number is out, it cannot come up again. Turn it off and each number is drawn independently, like rolling a die several times. Sorting only changes the order the results are shown in, not which numbers are picked.",
    ],
    howToSteps: [
      "Enter the minimum and maximum (both included).",
      "Choose how many numbers you need.",
      "Choose No duplicates for unique numbers, or allow repeats like dice rolls.",
      "Press Generate, then copy or download the results as TXT or CSV.",
    ],
    sections: [
      {
        heading: "Settings for common draws",
        bullets: [
          "Dice roll: 1 to 6, with No duplicates off. Set the count to 2 for a pair of dice, or use 1 to 20 for a D20.",
          "Coin flip: 0 to 1, where 0 is heads and 1 is tails. Turn No duplicates off to flip more than once.",
          "Lottery-style pick: for a 6-from-49 game use 1 to 49, a count of 6, No duplicates on and sorting on. The odds of matching all six are 1 in 13,983,816 whichever numbers you play.",
          "Raffle with numbered tickets: 1 to the last ticket sold, No duplicates on, and a count equal to the number of prizes. Leave sorting off so the first number is first prize.",
          "Random order for a class or team: number everyone from 1 to 30, then draw all 30 with No duplicates on. The result is a shuffled running order; cut it into equal parts to make groups.",
          "Picking rows from a spreadsheet: use the first and last row numbers, draw as many as you need to check, and sort the results so they are easy to find.",
        ],
      },
      {
        heading: "With or without duplicates: which should you use?",
        paragraphs: [
          "Use No duplicates whenever each number stands for one person, ticket or item, because nobody should win twice. Allow duplicates when every draw is a separate event, such as dice rolls, simulations or test data.",
          "Repeats are more common than most people expect. If you draw 10 numbers from 1 to 100 with duplicates allowed, there is about a 37% chance that at least two of them match. That is normal random behaviour, not a fault in the generator.",
        ],
      },
      {
        heading: "How the numbers are picked",
        paragraphs: [
          "The numbers come from crypto.getRandomValues, the generator browsers provide for security work, rather than the simpler Math.random. Each raw value then has to be fitted to your range, and that is where careless generators become unfair.",
          "Say a raw value can be 0 to 255 and you want 0 to 99. Wrapping the leftovers around would make 0 to 55 come up 50% more often than 56 to 99. IMVORA throws away the raw values that would cause this and draws again, a method called rejection sampling, so each number in your range is equally likely.",
          "For draws without duplicates, ranges of up to 100,000 numbers are shuffled and the first results are taken. For larger ranges, a number that has already come up is discarded and drawn again.",
        ],
      },
      {
        heading: "Running a draw other people can trust",
        bullets: [
          "Announce the range, the number of winners and the duplicates rule before you press Generate.",
          "Draw once, live or on a screen recording. Generating again until you like the result is no longer a random draw.",
          "Save the TXT or CSV file straight away. Results are not stored, and there is no seed that would let you recreate the same draw later.",
          "If your entries are names instead of numbers, use the Random Name Picker linked below, which draws from a pasted list.",
        ],
      },
    ],
    supportedFormats: "Whole numbers from about −9 quadrillion to +9 quadrillion. Up to 10,000 results per draw. Export as TXT or CSV.",
    limitations:
      "Unique draws cannot contain more numbers than exist in the range: for example, at most 10 unique numbers between 1 and 10.",
    useCases: [
      "Lucky draws, raffles and lottery-style picks",
      "Classroom activities and random group assignment",
      "Sampling, testing and games",
    ],
    faqs: [
      {
        question: "Are the numbers truly random?",
        answer:
          "They come from your browser's cryptographically secure generator (crypto.getRandomValues), with rejection sampling so no number is favoured.",
      },
      {
        question: "Can I generate decimal numbers?",
        answer:
          "Not directly; the tool draws whole numbers. For two decimal places, multiply your range by 100 and divide the results by 100: 0 to 1000 gives you 0.00 to 10.00.",
      },
      {
        question: "Can I use it to choose lottery numbers?",
        answer:
          "Yes, it is a quick way to make a random pick, but it cannot improve your odds. Every combination has the same chance of being drawn.",
      },
      {
        question: "What is in the CSV and TXT downloads?",
        answer:
          "The TXT file has one number per line. The CSV file is the same list with a \"number\" heading, so it opens as a single column in Excel or Google Sheets.",
      },
      {
        question: "Are my results saved anywhere?",
        answer:
          "No. The numbers are generated on your device and are gone when you refresh or leave the page, so copy or download them first.",
      },
      {
        question: "Are the minimum and maximum included?",
        answer: "Yes. A range of 1 to 6 can produce 1, 2, 3, 4, 5 or 6.",
      },
      {
        question: "How do I get numbers without repeats?",
        answer: "Keep No duplicates ticked. Each number then appears at most once in the results.",
      },
    ],
  },
  "random-name-picker": {
    seoTitle: "Random Name Picker – Fair Giveaway Winner Draw",
    seoDescription:
      "Paste a list of names and pick one or more random winners with a fun animation. Remove duplicates, draw multiple winners, and keep everything private.",
    intro: [
      "The IMVORA Random Name Picker makes giveaways, classroom picks and team draws quick and fair. Add names one by one or paste a whole list, remove duplicates in one click, and draw one or several winners.",
      "Winners are chosen with your browser's secure random generator before the spin animation starts, so the animation is just for fun and every entry has an equal chance. Names never leave your device.",
    ],
    howToSteps: [
      "Type names one at a time, or paste a list with one name per line (or separated by commas).",
      "Click Remove duplicates if people entered more than once.",
      "Choose how many winners to draw, and whether to remove them from the list.",
      "Press Pick a winner and watch the draw.",
    ],
    supportedFormats: "Up to 5,000 names. Paste from spreadsheets, chats or comment exports (one per line or comma-separated).",
    limitations:
      "Duplicate detection ignores letter case and extra spaces, but treats different spellings as different names.",
    useCases: [
      "Instagram, YouTube and WhatsApp giveaways",
      "Choosing students, presenters or teams in class",
      "Office raffles and secret-gift draws",
    ],
    faqs: [
      {
        question: "Is the draw fair?",
        answer:
          "Yes. Winners are picked uniformly at random with crypto.getRandomValues, and each entry can win at most once per draw.",
      },
      {
        question: "Can I pick more than one winner?",
        answer: "Yes. Set the number of winners and they are drawn together, all different entries.",
      },
      {
        question: "What happens to the names I enter?",
        answer: "They stay in your browser only and are cleared when you refresh or leave the page.",
      },
    ],
  },
  "lorem-ipsum-generator": {
    seoTitle: "Lorem Ipsum Generator – Placeholder Text & HTML",
    seoDescription:
      "Generate lorem ipsum by paragraphs, sentences, words, exact character count or list items, as text or HTML. Presets for headings, tweets and meta tags.",
    intro: [
      "Lorem ipsum is the standard placeholder text used by designers and developers to fill layouts before real content is ready. The IMVORA generator creates exactly what your layout needs: paragraphs, sentences, words, list items, or text of an exact character length. One-click presets cover common cases such as a heading, a button label, a 155-character meta description, a 280-character tweet or a five-paragraph blog post.",
      "Start with the classic \"Lorem ipsum dolor sit amet\" or use random text, and switch to HTML output to get paragraphs wrapped in <p> tags, or list items in <ul> and <li> tags, for websites and templates.",
    ],
    howToSteps: [
      "Tap a preset, or choose paragraphs, sentences, words, characters or list items and how many.",
      "Choose whether to start with \"Lorem ipsum dolor sit amet\".",
      "Turn on HTML output if you need <p> or <ul>/<li> tags. The text updates as you change any option.",
      "Copy the text or download it as a TXT or HTML file.",
    ],
    supportedFormats: "Up to 50 paragraphs, 200 sentences, 5,000 words, 200 list items or 20,000 characters (exact length, whole words only). Plain text or HTML.",
    limitations:
      "The text is pseudo-Latin filler with no meaning. Replace it with real content before publishing.",
    useCases: [
      "Website and app mock-ups",
      "Print layouts, brochures and templates",
      "Testing fonts, CMS fields and text overflow",
    ],
    faqs: [
      {
        question: "What does lorem ipsum mean?",
        answer:
          "It is scrambled Latin based on a text by Cicero. It has no real meaning, which is why it doesn't distract from the design.",
      },
      {
        question: "Can I get HTML paragraphs?",
        answer: "Yes. Turn on HTML output and each paragraph is wrapped in <p> tags, ready to paste into your code.",
      },
      {
        question: "Is the text different each time?",
        answer: "Yes. Press Generate new text for a fresh variation with the same settings.",
      },
    ],
  },
};
