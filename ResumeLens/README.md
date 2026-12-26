# ResumeLens: Resume Checker and ATS Optimizer

A browser app that reads a resume, compares it with a job description, estimates an ATS compatibility score and suggests fixes you can accept, edit or reject.

## Short description
ResumeLens checks your resume for the job you want. Upload a PDF, DOCX or TXT file, get an estimated ATS score with matched and missing keywords, review specific fixes, and download the result as TXT, PDF or Word.

## Pages
1. **Welcome**: introduction and a sample run
2. **Analyze**: upload or paste a resume and add the target role
3. **Results**: score, keyword match, recommendations and downloads

## Run it
Unzip and open `index.html` in a modern browser. An internet connection is needed for the parsing and export libraries (loaded from cdnjs).

**AI recommendations work only in the version hosted on Claude.** In a downloaded copy you get the rule-based score, checks and downloads. Using AI elsewhere needs your own server and API key; never put a key in these files.

## Files
| File | Purpose |
|---|---|
| `index.html` | Page structure |
| `styles.css` | Light and dark glass themes |
| `app.js` | Pages, uploads, animations, AI step, exports |
| `engine.js` | Parsing and scoring rules |
| `glitch.js` | LetterGlitch background, adapted from React Bits (reactbits.dev). Check its licence before redistributing |

## How the score works
A weighted average, computed by fixed rules:

| Category | Weight |
|---|---|
| Keyword relevance | 20 |
| Job description match | 15 |
| Resume formatting | 15 |
| Skills alignment | 15 |
| Experience relevance | 15 |
| Section completeness | 10 |
| Readability | 5 |
| Education and certifications | 5 |

Categories that need information you have not given are left out and the other weights are rescaled.

## Privacy
Files are read in your browser and there is no database. Text is saved in the browser only if you tick the save box. In the hosted version, resume and job text go to Claude when AI recommendations are on.

## Limits
- The score is an estimate and does not guarantee that any employer's system will accept a resume.
- Scanned (image-only) PDFs cannot be read.
- PDF export supports basic Latin characters; use Word or TXT for others.
- No company policies are looked up.
- Check every suggested change before using it.
