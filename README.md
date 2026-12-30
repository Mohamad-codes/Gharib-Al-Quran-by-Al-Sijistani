# غريب القرآن للسجستاني

A React reader for Expo SDK 58. The interface is in English and the Quran and explanations are in Arabic. The text, fonts, line layout and glossary are bundled. Only the links to the original book need the internet after installation.

## Standalone reader

Download [غريب-القرآن-للسجستاني.html](./غريب-القرآن-للسجستاني.html) and open the saved file in your browser. The Quran, glossary and fonts work offline. No installation is required. The browser saves reading preferences locally. A new filename or location may start a separate reading history.

## Run with Expo

If you already run the reader on SDK 58, stop Metro with Ctrl+C, extract this archive over the existing project files and restart with `npx expo start --clear`. Keep your installed node_modules. No new dependencies are needed. The reader automatically converts existing page bookmarks to verse references.

For a fresh copy, install Node.js 22.13 or a newer supported LTS version. Open a terminal in the folder containing package.json, then run

```sh
npm install
npm test
npx expo start --clear
```

Open the development server from a compatible Expo Go client or development build. Press **w** for the web version. You can run `node --test` without installing dependencies. Expo uses a React DOM component for Arabic typography on Android, iOS and web. The native shell handles storage, safe areas, source links and the Android back button. The included standalone HTML uses the same reader with React 18 and browser storage.

## Read

- On a fresh installation the app opens at Al-Fatihah. The offline preview also starts at Al-Fatihah. Both resume the last saved page.
- Tap an unmarked area or the three dots to reveal the toolbars. Tap the page again to hide them. Swipe right to advance and left to go back. The next-page button and keyboard shortcut point left. The page slider starts at the right. The F key toggles reading controls.
- Tap the Arabic title or the floral page number to open the index. Search by page, surah, or verse reference such as `12:45` or `١٢:٤٥`. Tap the juz label to choose a juz.
- The book and list icons at bottom left switch between **Mushaf** and **Ayah**. Use the slider above them to move through the book. Tap the bookmark to save a page.
- The sliders at top left open **Reading settings**. Compare five offline fonts using the same sample. Choose Ivory for a plain warm page, Linen for a fine weave, Sand for a golden wash, White for a plain bright page or Night for dark brown paper.
- In **Subtle**, brown ink indicates linked words. **Amber** adds a stronger highlight. **On tap** keeps uniform ink until you select a linked word. The bottom-right book opens the page’s word list.
- Under **Reading settings**, select **1439 AH** (default), **1422 AH** or **1405 AH** for the Madinah Hafs layout. Page numbers, line breaks, the index and bookmarks follow your choice. The selected font and artwork are shared across editions. The reader renders the text digitally.
- Use **Quran text size** to adjust the preview between 18 and 48. At 30 (default) the whole page fits the screen. The reader adjusts individual lines to fit your screen and font. Lower settings shrink the lettering. Above 30, words wrap and scroll within the same page. Ayah mode always uses the selected size directly. Tap **Reset to 30** to return to a whole page.
- Test the editions by going to **5:77** and opening settings. The verse appears on page 120 in 1439 and 1422 and on page 121 in 1405. Page 276 also illustrates changes in where the verse numbers fall. A short landscape phone shows most fitted pages as two columns, starting at the right.

## Tashkeel for explanations

Tap a linked word or open **Reading settings → Word meanings**. Tashkeel affects the explanations and the **In other verses** comparisons. It never changes the Quran or the highlighted wording. Your preference is saved locally.

- **Guided** is the default. Every explanation has some marks. This mode adds reading aids to selected words and phrases.
- **Shamela** shows only marks matched to the source. Some explanations have no marks there.
- **Off** hides the vowel marks while keeping letters such as أ, إ and آ intact.

Try **1:6** to see how Guided adds marks to أرشدنا. Compare the three modes at **1:2** or the four different meanings linked from **12:45**.

Vowel marks were aligned to the existing excerpts of al-Sijistānī's Gharīb al-Qurʾān in the Jamrān edition using the [Shamela text](https://shamela.ws/book/22910/5) and the [Islamic Portal 360 transcription](https://library.islamicportal360.com/en/gharib-sijistani/). The source layer only transfers marks onto matching words. We used surrounding text to match 1,572 entries and checked the remaining 39 separately. The source layer has identifiable marks in 1,242 entries. The other 369 are shown without marks in Shamela mode. Guided includes additional AI-assisted editorial readings that may contain mistakes. Neither layer is a claim of full vocalization or an independently reviewed edition. The adapted glossary retains the attribution and CC BY-NC-SA 4.0 terms in licenses/Credits.txt.

`src/tashkeel.json` uses each occurrence's surah, ayah and first word position as its key. Each value contains the source form (or null) followed by an optional guided form. If a form differs from the original in anything except Arabic marks, the app ignores it. Run `node --test` after glossary edits.

## Fonts and fallback

DigitalKhatt Madina is the default. Kitab Regular, SemiBold, Bold and Amiri Quran are selectable. The reader uses Kitab Regular for two words with combining marks outside Madina’s character set (11:41 and 12:11), and for pause symbols in Kitab SemiBold. All supplied fonts are unmodified. License texts and sources are in the licenses directory. Page headings and verse numerals use a fixed face for consistent alignment.

## What is covered

All 114 surahs and 6,236 ayahs are included. This edition has 1,611 selected glossary entries for 1,357 ayahs across 533 pages in 1439 and 1422, or 531 in 1405. A highlighted phrase can contain more than one word. The list of meanings shows which occurrences have a linked excerpt.

The source is Abu Bakr al-Sijistani’s *Gharib al-Quran* (Nuzhat al-Qulub), edited by Muhammad Adib Abd al-Wahid Jamran. [The book begins on printed page 45](https://shamela.ws/book/22910/5). The supplied scan was used for selected footnote checks. Excerpts draw on the corresponding OpenITI Shamela0022910 transcription and are abridged, with light punctuation and corrections. Each source button links to the beginning print page of its entry. The text is for study and has not received exhaustive editorial or religious review.

For an example, jump to **12:45** and tap أُمَّةٍ. Compare it with **16:120**, **28:23** and **43:22** using the other-verse links. Each explanation is tied to a specific occurrence.

## Maintain the glossary

Each row of `src/meanings.json` contains the verse key, first and last one-based word numbers inclusive, first printed page, Arabic excerpt and matching method. Count lexical words only. Stop signs and verse numbers do not consume positions. The app builds the displayed phrase from the Quran itself. It never uses an unvowelled word as a runtime lookup key.

| Method | Count | Origin |
| --- | ---: | --- |
| hand | 137 | Individually assigned passages using the edition, its references or its electronic text |
| double | 1,423 | Verse-specific Quranpedia index matched to both a headword and gloss in the Shamela transcription |
| single | 51 | Selected distinctive terms or phrases matched by occurrence with the transcription |

The reader flags both automatic methods. Their references should be reviewed against the scan before publication. Review the data credits in `licenses/Credits.txt` before redistribution. The OpenITI material is under CC BY-NC-SA 4.0.

Run the included tests after edits. They check every page and verse boundary, surah openings, agreement of both reading modes, word ranges, duplicate bindings and several contextual examples. They do not prove the correctness of every gloss. Native installation and visual layout still need a device check.
