/* Офлайн-режим застосунку cikavo.me (PWA): service worker зберігає сайт на пристрої.
   Реєструє його лише вікно встановленого застосунку (assets/app.js), у браузері сайт — тільки онлайн.

   Як працює:
   - Список файлів і їхні хеші (FILES) вписує _tools/build-offline.py — запускати після кожної зміни сайту
     (check-lessons.py нагадує, якщо список застарів). Решту файлу можна правити вручну.
   - Встановлення зберігає лише ядро (CORE: головна, списки тем, assets/ без Skulpt і основні шрифти, ≈0,7 МБ) —
     це кілька секунд, тож застосунок починає працювати без інтернету майже одразу.
   - Решта сайту докачується фоном після запуску (сторінки надсилають 'sync'); обрив зв'язку нічого не скасовує:
     збережене лишається, наступне відкриття з інтернетом докачає решту. Зберігаються лише файли зі зміненим хешем.
   - Кожен файл сайту, отриманий з мережі (відкритий урок, його картинки й скрипти), теж одразу зберігається.
   - Запити: спершу мережа (щоб онлайн завжди було свіже), без мережі або якщо вона не відповіла за TIMEOUT — збережена копія.
   - Сторінки дізнаються про стан збереження через postMessage (assets/app.js).
   На file:// service worker не працює й не потрібен. */

// ─── BEGIN FILES (генерує _tools/build-offline.py — вручну не міняти) ───
const VERSION = '81e0be383d99';
const FILES = {
  "1/index.html": "134ee57475e1",
  "1/lesson-desktop/index.html": "63c0de414285",
  "1/lesson-files-folders/index.html": "d261d022392a",
  "1/lesson-menu/index.html": "195bfbd2005c",
  "1/lesson-mouse/images/hand-top.jpg": "af13e3f079fb",
  "1/lesson-mouse/index.html": "466b82d46eb9",
  "1/lesson-power-on-off/index.html": "594eb2458278",
  "1/lesson-program-window/index.html": "854b32d9afba",
  "5/index.html": "1b99d07c2263",
  "5/lesson-classroom-intro/index.html": "084848ae855a",
  "5/lesson-computer-systems/images/blok-zhyvlennya.jpg": "bc75061070f3",
  "5/lesson-computer-systems/images/materynska-plata.jpg": "6cff84da6e0d",
  "5/lesson-computer-systems/images/merezheva-karta.jpg": "0969fa33748a",
  "5/lesson-computer-systems/images/operatyvna-pamyat.jpg": "e183ae271e07",
  "5/lesson-computer-systems/images/protsesor.jpg": "585f835e1fa4",
  "5/lesson-computer-systems/images/pryvid.jpg": "2ec587a9349a",
  "5/lesson-computer-systems/images/videokarta.jpg": "c91a722eed79",
  "5/lesson-computer-systems/images/zovnishnya-pamyat.jpg": "a78ab3c96ae2",
  "5/lesson-computer-systems/index.html": "2c3b753046d0",
  "5/lesson-data-transfer/index.html": "bbbdee5d8f31",
  "5/lesson-file-operations/index.html": "8ce0c416f499",
  "5/lesson-files-folders/images/docs.svg": "d733975d6599",
  "5/lesson-files-folders/images/drive.svg": "3d14c519af7b",
  "5/lesson-files-folders/images/dropbox.svg": "db130adef561",
  "5/lesson-files-folders/images/onedrive.svg": "84cf62aa8f78",
  "5/lesson-files-folders/images/sheets.svg": "9103d588a7de",
  "5/lesson-files-folders/images/slides.svg": "338550adc4e3",
  "5/lesson-files-folders/index.html": "b27d8f55278c",
  "5/lesson-hardware-software/images/flash-drive.jpg": "ef345be6b5c5",
  "5/lesson-hardware-software/images/os-android.svg": "184533e531d9",
  "5/lesson-hardware-software/images/os-apple.svg": "9d00ea77a324",
  "5/lesson-hardware-software/images/os-car.svg": "14d0400a0be5",
  "5/lesson-hardware-software/images/os-ios.svg": "ef1bd2ba3d1b",
  "5/lesson-hardware-software/images/os-linux.svg": "cd503ad510e1",
  "5/lesson-hardware-software/images/os-wearos.svg": "9173b1e57d6f",
  "5/lesson-hardware-software/images/os-windows.svg": "0f6b74d8d8ed",
  "5/lesson-hardware-software/index.html": "f22db4d017dd",
  "5/lesson-info-presentation/index.html": "a5987d7f83d0",
  "5/lesson-info-reliability/images/kyiv.jpg": "7061d3bd00b7",
  "5/lesson-info-reliability/index.html": "c55dca69fb00",
  "5/lesson-networks-internet/images/cable-landing.jpg": "517fb7dbf5ad",
  "5/lesson-networks-internet/images/cable-samples.jpg": "e4573ae72147",
  "5/lesson-networks-internet/images/cable-ship.jpg": "03bb35c0abe6",
  "5/lesson-networks-internet/images/datacenter-google.jpg": "d2aadfd20a0e",
  "5/lesson-networks-internet/images/datacenter-inside.jpg": "35a261fa77c3",
  "5/lesson-networks-internet/images/fiber-light.jpg": "c1772db68095",
  "5/lesson-networks-internet/images/memo-binary.jpg": "47dba06a7ea3",
  "5/lesson-networks-internet/images/memo-bluetooth.jpg": "83c5a55d9a75",
  "5/lesson-networks-internet/images/memo-router.jpg": "461a2bacc8a9",
  "5/lesson-networks-internet/images/memo-starlink.jpg": "3e9319a7e212",
  "5/lesson-networks-internet/images/memo-twisted-pair.jpg": "576340934fa6",
  "5/lesson-networks-internet/images/satellite-orbit.jpg": "64db5472c572",
  "5/lesson-networks-internet/images/starlink-launch.jpg": "abbcd8d7acab",
  "5/lesson-networks-internet/images/starlink-ukraine.jpg": "f96c02180d0f",
  "5/lesson-networks-internet/index.html": "cc086ebabc77",
  "5/lesson-presentation-review/index.html": "ef770d8739e1",
  "5/lesson-presentation-script/index.html": "68296b409846",
  "5/lesson-presentation-software/index.html": "fb48bed86e8e",
  "5/lesson-web-search/images/bing.svg": "ff0f5b38b23f",
  "5/lesson-web-search/images/chrome.svg": "2bb1a2c9b9ae",
  "5/lesson-web-search/images/edge.svg": "228f22cc4bf1",
  "5/lesson-web-search/images/firefox.svg": "f31b10673f2e",
  "5/lesson-web-search/images/google-g.svg": "ed9087d76cdc",
  "5/lesson-web-search/images/google.svg": "a33a47a20c0e",
  "5/lesson-web-search/images/yahoo.svg": "e70397f3f789",
  "5/lesson-web-search/index.html": "a3dcc2d0826d",
  "5/practice-file-operations/index.html": "a8f336d5dd93",
  "5/practice-files-folders/index.html": "54d7caec0dcd",
  "5/practice-hardware-software/index.html": "e411c8ec0e55",
  "5/practice-info-presentation/index.html": "3d3857297bb9",
  "5/practice-info-reliability/images/avatar-sample.svg": "754445d81f2a",
  "5/practice-info-reliability/images/pile-1.svg": "2cdf8b3c32f2",
  "5/practice-info-reliability/images/pile-2.svg": "4a5dde9f0c97",
  "5/practice-info-reliability/images/pile-3.svg": "c5600e2cfcbe",
  "5/practice-info-reliability/images/pile-4.svg": "1f4a5f17c367",
  "5/practice-info-reliability/images/pile-5.svg": "33dbb7021a9b",
  "5/practice-info-reliability/images/pile-6.svg": "6e547cee2ddd",
  "5/practice-info-reliability/images/pile-7.svg": "ce6cef58089e",
  "5/practice-info-reliability/index.html": "1726d6feeb6d",
  "5/practice-presentation-review/index.html": "44b6722816c6",
  "5/practice-presentation-script/index.html": "5bfdfff05659",
  "5/practice-presentation-software/index.html": "7f1359a26fa6",
  "5/test-internet-info-processes/images/bing.svg": "ff0f5b38b23f",
  "5/test-internet-info-processes/images/chrome.svg": "2bb1a2c9b9ae",
  "5/test-internet-info-processes/images/edge.svg": "228f22cc4bf1",
  "5/test-internet-info-processes/images/firefox.svg": "f31b10673f2e",
  "5/test-internet-info-processes/images/google-g.svg": "ed9087d76cdc",
  "5/test-internet-info-processes/images/os-android.svg": "db5318fd9b29",
  "5/test-internet-info-processes/images/os-apple.svg": "9d00ea77a324",
  "5/test-internet-info-processes/images/os-linux.svg": "cd503ad510e1",
  "5/test-internet-info-processes/images/os-windows.svg": "0f6b74d8d8ed",
  "5/test-internet-info-processes/images/yahoo.svg": "e70397f3f789",
  "5/test-internet-info-processes/index.html": "aaeff3fd9b84",
  "6/index.html": "0868780a01bc",
  "6/lesson-collaboration/images/calendar.svg": "de808e757869",
  "6/lesson-collaboration/images/chat.svg": "af89ff67fc90",
  "6/lesson-collaboration/images/classroom.svg": "43f9a06289c1",
  "6/lesson-collaboration/images/docs.svg": "d733975d6599",
  "6/lesson-collaboration/images/drive.svg": "3d14c519af7b",
  "6/lesson-collaboration/images/forms.svg": "3389fcdcdca7",
  "6/lesson-collaboration/images/keep.svg": "a78d08e8fe65",
  "6/lesson-collaboration/images/meet.svg": "5ce3b0c5b871",
  "6/lesson-collaboration/images/sheets.svg": "9103d588a7de",
  "6/lesson-collaboration/images/slides.svg": "338550adc4e3",
  "6/lesson-collaboration/index.html": "c3e2c31c3d01",
  "6/lesson-doc-images/index.html": "36a7d911df3b",
  "6/lesson-doc-tables/images/docs.svg": "d733975d6599",
  "6/lesson-doc-tables/index.html": "a90356226f3e",
  "6/lesson-email-basics/index.html": "590c9768a675",
  "6/lesson-email-etiquette/index.html": "791bf5d4d10b",
  "6/lesson-email-safety/index.html": "72e699aac56a",
  "6/lesson-font-formatting/images/docs.svg": "d733975d6599",
  "6/lesson-font-formatting/index.html": "73f888f7386d",
  "6/lesson-learning-tools/index.html": "a7f39ce3e8f9",
  "6/lesson-lists/images/docs.svg": "d733975d6599",
  "6/lesson-lists/index.html": "24a40cb860d4",
  "6/lesson-paragraph-formatting/images/docs.svg": "d733975d6599",
  "6/lesson-paragraph-formatting/index.html": "5288a918f576",
  "6/lesson-text-documents/images/docs.svg": "d733975d6599",
  "6/lesson-text-documents/images/drive.svg": "3d14c519af7b",
  "6/lesson-text-documents/images/forms.svg": "3389fcdcdca7",
  "6/lesson-text-documents/images/sheets.svg": "9103d588a7de",
  "6/lesson-text-documents/images/slides.svg": "338550adc4e3",
  "6/lesson-text-documents/index.html": "f42faf1d004d",
  "6/lesson-text-editing/images/docs.svg": "d733975d6599",
  "6/lesson-text-editing/index.html": "6c2c1c00f76b",
  "6/practice-doc-images/index.html": "9ecb1dc790d4",
  "6/practice-doc-tables/index.html": "69edaaad15a4",
  "6/practice-font-formatting/index.html": "9cf0147febe6",
  "6/practice-lists/images/uac-logo.png": "3f5d39e88b7a",
  "6/practice-lists/index.html": "38a6feee6d93",
  "6/practice-paragraph-formatting/index.html": "e86bc1fbd17d",
  "6/practice-party-budget/index.html": "943a82eab16f",
  "6/practice-text-documents/index.html": "22e9b20ff236",
  "6/practice-text-editing/index.html": "1631bfcaa7f8",
  "6/test-text-documents/index.html": "a22ef6f9f702",
  "7-morze/index.html": "2a1f646e70b5",
  "7-morze/lesson-address-book/index.html": "75601b75c6b6",
  "7-morze/lesson-binary-code/index.html": "a366413366ef",
  "7-morze/lesson-cloud-services/images/classroom.svg": "43f9a06289c1",
  "7-morze/lesson-cloud-services/images/docs.svg": "d733975d6599",
  "7-morze/lesson-cloud-services/images/drive.svg": "3d14c519af7b",
  "7-morze/lesson-cloud-services/images/forms.svg": "3389fcdcdca7",
  "7-morze/lesson-cloud-services/images/gmail.svg": "de129dff939c",
  "7-morze/lesson-cloud-services/images/meet.svg": "5ce3b0c5b871",
  "7-morze/lesson-cloud-services/images/sheets.svg": "9103d588a7de",
  "7-morze/lesson-cloud-services/images/slides.svg": "338550adc4e3",
  "7-morze/lesson-cloud-services/index.html": "212aab3c476e",
  "7-morze/lesson-data-sorting/index.html": "e469b1ab6fff",
  "7-morze/lesson-device-problems/images/davinci-resolve.svg": "ce0c317d8fa5",
  "7-morze/lesson-device-problems/images/final-cut-pro.png": "4bb1300d29f6",
  "7-morze/lesson-device-problems/images/flight-simulator.png": "3b3b4baf4215",
  "7-morze/lesson-device-problems/images/geforce-now.svg": "7d0d92eabc36",
  "7-morze/lesson-device-problems/images/krita.svg": "696de550dcad",
  "7-morze/lesson-device-problems/images/minecraft.svg": "dbeca0d3a354",
  "7-morze/lesson-device-problems/index.html": "c2ee99f71371",
  "7-morze/lesson-e-services/images/coursera.svg": "62cbbce99cfd",
  "7-morze/lesson-e-services/images/edera.svg": "26edf1a30641",
  "7-morze/lesson-e-services/images/khan-academy.svg": "3d43e8add5eb",
  "7-morze/lesson-e-services/images/prometheus.webp": "ff9ba8919638",
  "7-morze/lesson-e-services/images/vsho.png": "8b16b5680d75",
  "7-morze/lesson-e-services/images/vum.svg": "dd8b9bab8413",
  "7-morze/lesson-e-services/index.html": "52ba8b858b31",
  "7-morze/lesson-info-data-knowledge/index.html": "0d61bcb767e4",
  "7-morze/lesson-info-trash/index.html": "ac0f53228730",
  "7-morze/lesson-objects-properties/index.html": "80333e35df4a",
  "7-morze/lesson-online-safety/index.html": "eeebe3615f01",
  "7-morze/lesson-tech-diagnostics/index.html": "97d5d6bbaad1",
  "7-morze/practice-binary-code/index.html": "1692e8071936",
  "7-morze/practice-cloud-services/index.html": "54ff91c8e364",
  "7-morze/practice-data-sorting/index.html": "50d982eb379e",
  "7-morze/practice-device-problems/index.html": "e3735e7dc71c",
  "7-morze/practice-info-data-knowledge/index.html": "f29edf45d236",
  "7-morze/practice-info-trash/images/case-photo.jpg": "7061d3bd00b7",
  "7-morze/practice-info-trash/index.html": "2e86460341be",
  "7-morze/practice-objects-properties/index.html": "2efc7750ccb9",
  "7-morze/practice-tech-diagnostics/index.html": "b7540f8804ff",
  "7/index.html": "1dfa20c9cf36",
  "7/lesson-browser/images/chrome.png": "473ec12b2dff",
  "7/lesson-browser/images/edge.png": "67248885ec68",
  "7/lesson-browser/images/firefox.png": "8050a584964c",
  "7/lesson-browser/images/opera.png": "70c292aa0cd5",
  "7/lesson-browser/images/safari.png": "993f068013f7",
  "7/lesson-browser/index.html": "caaa40313772",
  "7/lesson-cloud-services/images/calendar.svg": "de808e757869",
  "7/lesson-cloud-services/images/classroom.svg": "43f9a06289c1",
  "7/lesson-cloud-services/images/docs.svg": "d733975d6599",
  "7/lesson-cloud-services/images/drive.svg": "3d14c519af7b",
  "7/lesson-cloud-services/images/dropbox.svg": "db130adef561",
  "7/lesson-cloud-services/images/forms.svg": "3389fcdcdca7",
  "7/lesson-cloud-services/images/gmail.svg": "de129dff939c",
  "7/lesson-cloud-services/images/meet.svg": "5ce3b0c5b871",
  "7/lesson-cloud-services/images/onedrive.svg": "84cf62aa8f78",
  "7/lesson-cloud-services/images/photos.svg": "216b4ce02c99",
  "7/lesson-cloud-services/images/sheets.svg": "9103d588a7de",
  "7/lesson-cloud-services/images/slides.svg": "338550adc4e3",
  "7/lesson-cloud-services/index.html": "9cb019ba8279",
  "7/lesson-digital-space/index.html": "066f58e9dce6",
  "7/lesson-google-docs/images/docs.svg": "d733975d6599",
  "7/lesson-google-docs/images/drive.svg": "3d14c519af7b",
  "7/lesson-google-docs/index.html": "34f72eef2fd6",
  "7/lesson-headers-templates/index.html": "68d95695b7f1",
  "7/lesson-info-products/index.html": "b97bdd04210e",
  "7/lesson-online-communication/index.html": "fac5184f8e3f",
  "7/lesson-os-software/images/android.png": "0ee86cda6f70",
  "7/lesson-os-software/images/ios.png": "e177055c95ba",
  "7/lesson-os-software/images/linux.png": "4f46e3d96543",
  "7/lesson-os-software/images/macos.png": "46e49dc17697",
  "7/lesson-os-software/images/windows.png": "ee7fe11b941b",
  "7/lesson-os-software/images/yaremche.jpg": "ee887e2594d2",
  "7/lesson-os-software/index.html": "8657619f7ad5",
  "7/lesson-portfolio-site/images/cc-by-nd.jpg": "b16e536814eb",
  "7/lesson-portfolio-site/images/nature-mountains.jpg": "3179e6bd0386",
  "7/lesson-portfolio-site/images/nature-night.jpg": "aeb115993346",
  "7/lesson-portfolio-site/images/nature-waterfall.jpg": "97b373ef4c20",
  "7/lesson-portfolio-site/images/travel-lake.jpg": "ef720c1f5b53",
  "7/lesson-portfolio-site/images/travel-village.jpg": "16b7d4dc9d27",
  "7/lesson-portfolio-site/images/travel-winter.jpg": "16d7d35bbd40",
  "7/lesson-portfolio-site/index.html": "135760230b94",
  "7/lesson-publications/images/docs.svg": "d733975d6599",
  "7/lesson-publications/index.html": "3bcf30795d36",
  "7/lesson-styles-toc/index.html": "854ef9346be7",
  "7/lesson-visual-content/images/jpeg-zoom.png": "e07d6b0e9a36",
  "7/lesson-visual-content/images/logos/canva.jpg": "6ad877f0fce2",
  "7/lesson-visual-content/images/logos/figma.svg": "9513b11ee2e2",
  "7/lesson-visual-content/images/logos/firefly.svg": "8624797e1ac1",
  "7/lesson-visual-content/images/logos/gimp.svg": "6fa229865747",
  "7/lesson-visual-content/images/logos/illustrator.svg": "ab1872dea99d",
  "7/lesson-visual-content/images/logos/inkscape.svg": "d7f8bc33e81f",
  "7/lesson-visual-content/images/logos/krita.svg": "696de550dcad",
  "7/lesson-visual-content/images/logos/photoshop.svg": "4e8a55358541",
  "7/lesson-visual-content/images/raw-edit.jpg": "a2497f016cd7",
  "7/lesson-visual-content/images/sunset-16.png": "77402cfea817",
  "7/lesson-visual-content/images/sunset-2.png": "55324597a16f",
  "7/lesson-visual-content/images/sunset-4.png": "2456a07a97a5",
  "7/lesson-visual-content/images/sunset.jpg": "2455851b0541",
  "7/lesson-visual-content/index.html": "662151816ea1",
  "7/practice-headers-templates/index.html": "f5b0250d33fe",
  "7/practice-info-products/images/bear.jpg": "be5e3d05f381",
  "7/practice-info-products/images/beetle.jpg": "2c6eeb6a6a07",
  "7/practice-info-products/images/bison.jpg": "028a1918fe34",
  "7/practice-info-products/images/eagle.jpg": "83a2ebcdb065",
  "7/practice-info-products/images/lynx.jpg": "8ba37dca0afb",
  "7/practice-info-products/images/otter.jpg": "c2cd20ccac3a",
  "7/practice-info-products/images/owl.jpg": "f254b57bfa3c",
  "7/practice-info-products/images/stork.jpg": "69b17cd9bb32",
  "7/practice-info-products/index.html": "7083fcb4500f",
  "7/practice-online-communication/images/avatar-sample.svg": "754445d81f2a",
  "7/practice-online-communication/images/pile-1.svg": "2cdf8b3c32f2",
  "7/practice-online-communication/images/pile-2.svg": "4a5dde9f0c97",
  "7/practice-online-communication/images/pile-3.svg": "c5600e2cfcbe",
  "7/practice-online-communication/images/pile-4.svg": "1f4a5f17c367",
  "7/practice-online-communication/images/pile-5.svg": "33dbb7021a9b",
  "7/practice-online-communication/images/pile-6.svg": "6e547cee2ddd",
  "7/practice-online-communication/images/pile-7.svg": "ce6cef58089e",
  "7/practice-online-communication/index.html": "9944f8666139",
  "7/practice-portfolio-site/index.html": "be23bac72e67",
  "7/practice-publications/index.html": "50bca79a869e",
  "7/practice-styles-toc/index.html": "f3f02ce3f93e",
  "7/practice-visual-content/index.html": "513db7d724c2",
  "7/test-visual-texts/index.html": "edfd2f0fb459",
  "8/index.html": "1e04a65e8845",
  "8/lesson-charts/index.html": "60fb033a7e18",
  "8/lesson-complex-calculations/index.html": "da6c94f4ffb4",
  "8/lesson-conditions/index.html": "c70c17b80416",
  "8/lesson-data-collection/index.html": "3b3475db364f",
  "8/lesson-data-storage/index.html": "16417c716e6d",
  "8/lesson-device-security/index.html": "a67b338f1588",
  "8/lesson-formatting-validation/index.html": "ca1367e2e83a",
  "8/lesson-functions/index.html": "379b52bd38cc",
  "8/lesson-input-output/index.html": "aee70ea2474a",
  "8/lesson-lists/index.html": "f303fb07b3ec",
  "8/lesson-logical-functions/index.html": "80f26ce386b8",
  "8/lesson-loops/index.html": "4225edcb0142",
  "8/lesson-modeling/index.html": "31d2a6f700a2",
  "8/lesson-programming-review/index.html": "24d232956950",
  "8/lesson-references/index.html": "a90e1b99cdd5",
  "8/lesson-simple-calculations/index.html": "87f01081672f",
  "8/lesson-tech-environment/index.html": "3afd82a55e17",
  "8/lesson-tech-problems/images/ar-overlay.jpg": "006189322496",
  "8/lesson-tech-problems/images/mr-scene.jpg": "527ea6076ba9",
  "8/lesson-tech-problems/images/vr-person.jpg": "202c767e0619",
  "8/lesson-tech-problems/index.html": "645ad29fc5dd",
  "8/lesson-variables-types/index.html": "0d8bad0959be",
  "8/lesson-what-is-program/index.html": "6e9ee534f2af",
  "8/practice-charts/index.html": "85606560b36f",
  "8/practice-conditions/index.html": "34ed2492da25",
  "8/practice-functions/index.html": "33a2dab78740",
  "8/practice-input-output/index.html": "b7ae54be3423",
  "8/practice-lists/index.html": "4ce9ba9bf17d",
  "8/practice-logical-functions/index.html": "e55b77c3d810",
  "8/practice-loops/index.html": "2d304847054c",
  "8/practice-references/index.html": "e10a2589f6c4",
  "8/practice-simple-calculations/index.html": "54b6bef4b26a",
  "8/practice-variables-types/index.html": "383601c3529d",
  "8/test-programming/index.html": "2090078a6933",
  "9/index.html": "30c62af9c614",
  "9/lesson-3d-extrude-groups/index.html": "8cd7dbe2e91d",
  "9/lesson-3d-models/index.html": "eeb41881949f",
  "9/lesson-3d-rendering/index.html": "0a825e76a3c8",
  "9/lesson-3d-shapes-transform/index.html": "252027d28be5",
  "9/lesson-3d-simple-figure/index.html": "e1ca720c7d51",
  "9/lesson-3d-software/index.html": "295cc96ca5df",
  "9/lesson-create-tables/images/sheets.svg": "9103d588a7de",
  "9/lesson-create-tables/index.html": "217671b69cf3",
  "9/lesson-data-review/index.html": "e154db0189b6",
  "9/lesson-database-basics/index.html": "c40d22c529f3",
  "9/lesson-db-design/index.html": "1222b54e2afa",
  "9/lesson-db-forms/index.html": "403058ac515d",
  "9/lesson-db-images/images/sheets.svg": "9103d588a7de",
  "9/lesson-db-images/index.html": "4ff5c56c389f",
  "9/lesson-db-interface/index.html": "640de1506bdc",
  "9/lesson-db-queries/images/sheets.svg": "9103d588a7de",
  "9/lesson-db-queries/index.html": "fae0792f19ce",
  "9/lesson-relational-db/index.html": "6277902e361e",
  "9/lesson-smart-classroom/index.html": "e2b6837d7705",
  "9/lesson-sort-filter-pivot/images/sheets.svg": "9103d588a7de",
  "9/lesson-sort-filter-pivot/index.html": "cf33aa87a169",
  "9/lesson-sql-query/images/sheets.svg": "9103d588a7de",
  "9/lesson-sql-query/index.html": "531519cea2c5",
  "9/practice-3d-extrude-groups/index.html": "c46932b89563",
  "9/practice-3d-models/index.html": "756112073b81",
  "9/practice-3d-shapes-transform/index.html": "910c6cb09953",
  "9/practice-3d-simple-figure/index.html": "dbd930cc3f7d",
  "9/practice-3d-software/index.html": "bf66e53c781b",
  "9/practice-create-tables/index.html": "517ed4993d84",
  "9/practice-db-forms/index.html": "6c6e6f24f722",
  "9/practice-db-images/index.html": "dc2c65646883",
  "9/practice-db-queries/index.html": "930c9cab6e8c",
  "9/practice-sort-filter-pivot/index.html": "a05bcffc229f",
  "9/practice-sql-query/index.html": "84e457311077",
  "9/test-3d-modeling/index.html": "def50ce7b291",
  "about/index.html": "38ef3f3546f3",
  "assets/app.js": "3cfe522916fc",
  "assets/app/apple-touch-icon.png": "b074c794285f",
  "assets/app/icon-192.png": "1ac7401e6668",
  "assets/app/icon-512.png": "a688a139a7b1",
  "assets/app/icon-maskable-512.png": "bc497887a344",
  "assets/app/icon-maskable.svg": "fa9b674be7f8",
  "assets/app/icon.svg": "ef19234c8860",
  "assets/fonts/baloo2-latin-400-800.woff2": "2e9420db49d0",
  "assets/fonts/baloo2-latin-ext-400-800.woff2": "77f82a2cdec6",
  "assets/fonts/caveat-cyrillic-400-700.woff2": "cb0aa78eef73",
  "assets/fonts/caveat-cyrillic-ext-400-700.woff2": "b959ec00d64a",
  "assets/fonts/caveat-latin-400-700.woff2": "7a0049db01fd",
  "assets/fonts/caveat-latin-ext-400-700.woff2": "93b3fdd6ded7",
  "assets/fonts/fonts.css": "f6c7abb8849c",
  "assets/fonts/jetbrains-mono-cyrillic-400-700.woff2": "4995a9a43ac6",
  "assets/fonts/jetbrains-mono-cyrillic-ext-400-700.woff2": "9343de2ca5d9",
  "assets/fonts/jetbrains-mono-latin-400-700.woff2": "2c32b9b3ee35",
  "assets/fonts/jetbrains-mono-latin-ext-400-700.woff2": "9c38cb2d0d2d",
  "assets/fonts/lobster-cyrillic-400.woff2": "60b8ded1d831",
  "assets/fonts/lobster-cyrillic-ext-400.woff2": "b7a36666b676",
  "assets/fonts/lobster-latin-400.woff2": "91f29167fda1",
  "assets/fonts/lobster-latin-ext-400.woff2": "7456e9b9f244",
  "assets/fonts/marck-script-cyrillic-400.woff2": "ff7a375c803a",
  "assets/fonts/marck-script-latin-400.woff2": "d71f9b389de1",
  "assets/fonts/marck-script-latin-ext-400.woff2": "e5ce26f09972",
  "assets/fonts/material-symbols-fallback-400.woff2": "96c65eeb6fec",
  "assets/fonts/merriweather-cyrillic-400.woff2": "ed391ae49db1",
  "assets/fonts/merriweather-cyrillic-700.woff2": "ed391ae49db1",
  "assets/fonts/merriweather-cyrillic-ext-400.woff2": "7e1822475854",
  "assets/fonts/merriweather-cyrillic-ext-700.woff2": "7e1822475854",
  "assets/fonts/merriweather-latin-400.woff2": "af1be39e2ff6",
  "assets/fonts/merriweather-latin-700.woff2": "af1be39e2ff6",
  "assets/fonts/merriweather-latin-ext-400.woff2": "f66e5c189009",
  "assets/fonts/merriweather-latin-ext-700.woff2": "f66e5c189009",
  "assets/fonts/montserrat-cyrillic-400-700.woff2": "0b00fbd6edcc",
  "assets/fonts/montserrat-cyrillic-ext-400-700.woff2": "744830a0e77d",
  "assets/fonts/montserrat-latin-400-700.woff2": "6438d7b8ea9c",
  "assets/fonts/montserrat-latin-ext-400-700.woff2": "920711de9ae9",
  "assets/fonts/nunito-sans-cyrillic-400-800.woff2": "9e1158cec6ca",
  "assets/fonts/nunito-sans-cyrillic-ext-400-800.woff2": "75aa065e44a7",
  "assets/fonts/nunito-sans-latin-400-800.woff2": "39184f4d0111",
  "assets/fonts/nunito-sans-latin-ext-400-800.woff2": "2e164aa29c01",
  "assets/fonts/oswald-cyrillic-400-700.woff2": "514ecf75b904",
  "assets/fonts/oswald-cyrillic-ext-400-700.woff2": "9feb685bacd3",
  "assets/fonts/oswald-latin-400-700.woff2": "9dde37975475",
  "assets/fonts/oswald-latin-ext-400-700.woff2": "7b6295733e76",
  "assets/fonts/pacifico-cyrillic-400.woff2": "a3e40b6b797d",
  "assets/fonts/pacifico-cyrillic-ext-400.woff2": "696d194c5fa5",
  "assets/fonts/pacifico-latin-400.woff2": "1a47a54e53bb",
  "assets/fonts/pacifico-latin-ext-400.woff2": "e2cf42a047ff",
  "assets/fonts/pt-serif-cyrillic-400.woff2": "a60d74d7dc6d",
  "assets/fonts/pt-serif-cyrillic-700.woff2": "8e7689d80213",
  "assets/fonts/pt-serif-cyrillic-ext-400.woff2": "3a7b3ec02adf",
  "assets/fonts/pt-serif-cyrillic-ext-700.woff2": "117410c3c0e4",
  "assets/fonts/pt-serif-latin-400.woff2": "202b8aa6108e",
  "assets/fonts/pt-serif-latin-700.woff2": "57d3ae6c4b78",
  "assets/fonts/pt-serif-latin-ext-400.woff2": "3a274c5ae6fd",
  "assets/fonts/pt-serif-latin-ext-700.woff2": "1895f8fe0add",
  "assets/fonts/roboto-cyrillic-400-700.woff2": "32886c5ec61a",
  "assets/fonts/roboto-cyrillic-ext-400-700.woff2": "e44224eb71a9",
  "assets/fonts/roboto-latin-400-700.woff2": "0a44e0bb6ba5",
  "assets/fonts/roboto-latin-ext-400-700.woff2": "cdd53dc5576a",
  "assets/footer.js": "837b1f6d060a",
  "assets/lesson.css": "1e03d31fee53",
  "assets/lesson.js": "4f6458ff3523",
  "assets/logos/classroom.svg": "43f9a06289c1",
  "assets/logos/colab.svg": "8f8467735a0a",
  "assets/logos/commons.svg": "237a16a3b700",
  "assets/logos/docs.svg": "d733975d6599",
  "assets/logos/drive.svg": "3d14c519af7b",
  "assets/logos/forms.svg": "3389fcdcdca7",
  "assets/logos/sheets.svg": "9103d588a7de",
  "assets/logos/slides.svg": "338550adc4e3",
  "assets/mini3d.js": "3d0ba0b2b955",
  "assets/practice.css": "3b76bd527633",
  "assets/practice.js": "291d7b0b55f6",
  "assets/python.css": "a6012ad5ad1d",
  "assets/python.js": "e6a5c3304d39",
  "assets/skulpt/LICENSE": "e407544486b5",
  "assets/skulpt/skulpt-stdlib.js": "e3ecccbc17c6",
  "assets/skulpt/skulpt.min.js": "1a319d8eedf3",
  "assets/topic-icons.js": "a16dda910dcb",
  "assets/topics.css": "d01bde2517e9",
  "assets/topics.js": "7018f350d3e1",
  "index.html": "cde8a03822fb",
  "labs/avatar-maker/index.html": "d69159521977",
  "labs/avatar-maker/logo.svg": "9dea4c88ab3a",
  "labs/frog-jump/index.html": "296fc4955ae2",
  "labs/frog-jump/logo.svg": "2e78214d3bbb",
  "labs/index.html": "ff280303628c",
  "labs/match-alphabet/index.html": "3e1016f57e3d",
  "labs/match-alphabet/logo.svg": "df9b75421796",
  "labs/matches/data.js": "1fee0221c3ec",
  "labs/matches/engine.js": "077e03a20b61",
  "labs/matches/hints.js": "0edff6adc3ff",
  "labs/matches/index.html": "5f4729302101",
  "labs/matches/labels.js": "2f29f59fedf0",
  "labs/matches/logo.svg": "e7c9576909a2",
  "labs/memo-alphabet/index.html": "36d4edca9c5f",
  "labs/memo-alphabet/logo.svg": "5959f69f9383",
  "labs/typing-race/data.js": "ae14795d3596",
  "labs/typing-race/guide/index.html": "7d0382468308",
  "labs/typing-race/index.html": "409a27e74c61",
  "labs/typing-race/logo.svg": "7e88b8307ad5",
  "labs/word-builder/index.html": "9fdbc84b4540",
  "labs/word-builder/logo.svg": "b0a431dd4c9f",
  "manifest.webmanifest": "38fe96b21171",
  "python/index.html": "cd516f6b476f",
  "python/lesson-arithmetic/index.html": "c8e22a95544e",
  "python/lesson-conditions/index.html": "0683a4a6e030",
  "python/lesson-first-program/index.html": "f24b6734d2bf",
  "python/lesson-for-range/index.html": "421080bf7bf4",
  "python/lesson-for-tasks/index.html": "9421594d6439",
  "python/lesson-logic-games/index.html": "0dadd3c77233",
  "python/lesson-variables/index.html": "7871fa09ef29",
  "python/lesson-while-tasks/index.html": "b742b9e52bab",
  "python/lesson-while/index.html": "a54bd309c72f",
  "result/index.html": "219eb901964f"
};
// ─── END FILES ───

const CACHE = 'cikavo-offline';
const HASH = 'x-cikavo-hash';     // хеш вмісту в заголовку збереженої відповіді — за ним видно, чи файл актуальний
const TIMEOUT = 4000;             // скільки чекати мережу, перш ніж віддати збережену копію
const PARALLEL = 6;
// ядро — зберігається під час встановлення: без нього не відкривається жодна сторінка
const CORE = /^(index\.html|manifest\.webmanifest|[^/]+\/index\.html|assets\/[^/]+\.(css|js)|assets\/app\/.+|assets\/fonts\/(fonts\.css|baloo2-.+|nunito-sans-.+))$/;
const SCOPE = new URL(self.registration.scope);
const urlOf = p => new URL(p, SCOPE).href;
const relOf = url => {                          // адреса → шлях у FILES (або null, якщо такого файлу на сайті немає)
  let path = url.pathname;
  if(!path.startsWith(SCOPE.pathname)) return null;
  path = path.slice(SCOPE.pathname.length);
  if(path === '' || path.endsWith('/')) path += 'index.html';
  try{ path = decodeURIComponent(path); }catch(e){ return null; }
  return path in FILES ? path : null;
};

let syncing = null, lastSync = 0, status = null;

self.addEventListener('install', e => {
  self.skipWaiting();
  // лише ядро; не вдалося — встановлення повториться під час наступного відкриття (а попередня версія, якщо є, працює далі)
  e.waitUntil(saveList(Object.keys(FILES).filter(p => CORE.test(p))).then(r => { if(r.netErr) throw new Error('немає мережі'); }));
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for(const k of await caches.keys()) if(k !== CACHE) await caches.delete(k);
    const cache = await caches.open(CACHE);
    const keep = new Set(Object.keys(FILES).map(urlOf));
    for(const req of await cache.keys()) if(!keep.has(req.url)) await cache.delete(req);   // файли, яких на сайті вже немає
    await self.clients.claim();
  })());
});

self.addEventListener('message', e => {
  if(e.data !== 'sync') return;
  if(syncing || Date.now() - lastSync < 20000){ if(status) e.source?.postMessage(status); return; }
  e.waitUntil(sync());   // докачати решту сайту (і те, чого бракує після обірваного збереження)
});

function sync(){
  if(!syncing) syncing = saveList(Object.keys(FILES), true).finally(() => { syncing = null; lastSync = Date.now(); });
  return syncing;
}

// зберегти файли зі списку, яких ще немає чи які змінились; report — повідомляти сторінкам про прогрес
async function saveList(paths, report){
  const cache = await caches.open(CACHE);
  const todo = [];
  for(const p of paths){
    const r = await cache.match(urlOf(p));
    if(!r || r.headers.get(HASH) !== FILES[p]) todo.push(p);
  }
  const total = paths.length;
  let done = total - todo.length, netErr = 0, next = 0, sent = 0;
  const say = report ? tell : () => {};
  say({state:todo.length ? 'saving' : 'ready', done, total});
  async function worker(){
    while(next < todo.length){
      const p = todo[next++];
      try{
        const res = await fetch(urlOf(p), {cache:'no-cache'});
        if(!res.ok) throw Object.assign(new Error(res.status), {http:true});
        await store(cache, p, res);
        done++;
      }catch(err){ if(!err.http) netErr++; }
      if(Date.now() - sent > 300){ sent = Date.now(); say({state:'saving', done, total}); }
    }
  }
  await Promise.all(Array.from({length:PARALLEL}, worker));
  say({state:done === total ? 'ready' : 'partial', done, total});
  return {done, total, netErr};
}

async function store(cache, p, res){
  const buf = await res.arrayBuffer();
  const sum = await crypto.subtle.digest('SHA-256', buf);
  const hash = [...new Uint8Array(sum)].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 12);
  // хеш не збігся (CDN ще віддає стару копію) — зберігаємо зі справжнім хешем, наступна синхронізація спробує знову
  const headers = {[HASH]:hash, 'Content-Type':res.headers.get('Content-Type') || ''};
  await cache.put(urlOf(p), new Response(buf, {status:200, headers}));
}

async function tell(msg){
  status = {type:'cikavo-offline', version:VERSION, ...msg};
  for(const c of await self.clients.matchAll({type:'window', includeUncontrolled:true})) c.postMessage(status);
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if(req.method !== 'GET' || req.headers.has('range')) return;
  const url = new URL(req.url);
  if(url.origin !== self.location.origin) return;
  e.respondWith(respond(e, req, url));
});

async function respond(e, req, url){
  const rel = relOf(url);
  const fromCache = () => rel ? caches.open(CACHE).then(c => c.match(urlOf(rel))) : Promise.resolve(undefined);
  if(self.navigator.onLine === false){
    const hit = await fromCache();
    if(hit) return hit;
  }
  // відповідь мережі — ще й копія на пристрій (файл сайту, ще не збережений чи змінений)
  const net = fetch(req).then(res => {
    if(rel && res.ok && res.status === 200 && res.type === 'basic' && !res.redirected)
      e.waitUntil(keepCopy(rel, res.clone()));
    return res;
  });
  let timer;
  const slow = new Promise(r => { timer = setTimeout(r, TIMEOUT, 'slow'); });
  try{
    const first = await Promise.race([net, slow]);
    if(first !== 'slow'){ clearTimeout(timer); return first; }
    const hit = await fromCache();   // мережа «думає» — віддаємо копію, якщо вона є, інакше чекаємо далі
    return hit || await net;
  }catch(err){
    clearTimeout(timer);
    const hit = await fromCache();
    if(hit) return hit;
    if(req.mode === 'navigate') return offlinePage();
    throw err;
  }
}

async function keepCopy(rel, res){
  try{
    const cache = await caches.open(CACHE);
    const old = await cache.match(urlOf(rel));
    if(old && old.headers.get(HASH) === FILES[rel]) return;   // уже збережено актуальну копію
    await store(cache, rel, res);
  }catch(e){}
}

function offlinePage(){
  const home = self.registration.scope + 'index.html';
  return new Response(`<!DOCTYPE html><html lang="uk"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Немає інтернету</title><style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#F7F6FC;color:#1B1B3A;font:17px/1.55 'Nunito Sans',system-ui,sans-serif;text-align:center;padding:24px}
h1{font-size:26px;margin:0 0 8px}p{color:#57557A;margin:0 0 20px;max-width:440px}a{display:inline-block;background:#6C5CE7;color:#fff;text-decoration:none;font-weight:700;padding:10px 22px;border-radius:999px}</style></head>
<body><div><div style="font-size:52px">📡</div><h1>Немає інтернету</h1><p>Ця сторінка ще не встигла зберегтися на пристрої. Відкрий її, коли з'явиться інтернет, — а поки обери інший урок.</p><a href="${home}">На головну</a></div></body></html>`,
    {status:503, headers:{'Content-Type':'text/html; charset=utf-8'}});
}
