# ResumeLens: Resume Checker and ATS Optimizer

A browser app that reads a resume, compares it with a job description, estimates an ATS compatibility score and suggests fixes you can accept, edit or reject.

## Short description
ResumeLens checks your resume for the job you want. Upload a PDF, DOCX or TXT file, get an estimated ATS score with matched and missing keywords, review specific fixes, and download the result as TXT, PDF or Word.

## Pages
1. **Welcome**: introduction and a sample run
2. **Analyze**: upload or paste a resume and add the target role
3. **Results**: score, keyword match, recommendations and downloads

## Results

### Welcome page, light
<img width="1200" height="820" alt="1-welcome-light" src="https://github.com/user-attachments/assets/76db5d96-3c3f-467e-9bc5-1c8fb98fcc87" />

### Welcome page, dark
<img width="1200" height="820" alt="1-welcome-dark" src="https://github.com/user-attachments/assets/f33c6147-ee2a-4d5f-85b5-8266cd25fdb4" />

### Analyze page, light
<img width="1200" height="820" alt="2-analyze-light" src="https://github.com/user-attachments/assets/4aedc208-6b1f-481b-b164-94755638d9c9" />

### Analyze page, dark
<img width="1200" height="820" alt="2-analyze-dark" src="https://github.com/user-attachments/assets/5c6f6fb8-150e-4c0a-8abc-da553d88a520" />

### Results page with sample data, light
<img width="1200" height="820" alt="3-results-light" src="https://github.com/user-attachments/assets/81cfe39d-0c16-487b-b136-b7669f8137fa" />

### Results page with sample data, dark
<img width="1200" height="820" alt="3-results-dark" src="https://github.com/user-attachments/assets/fb9cf874-5897-4d5f-86bb-8be64c5a6f86" />

### Download options
<img width="1200" height="820" alt="4-download-dark" src="https://github.com/user-attachments/assets/1096b106-6871-444f-88ba-9753ffe4c3a2" />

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
