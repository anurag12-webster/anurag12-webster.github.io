---
name: write-blog
description: Write or extend a blog post for anuragkanade.com in Anurag's voice, with diagrams and graphs in the site's colours and typeface, then show it in the dev server. Use when the user asks for a blog post, a technical explainer, or a figure, diagram or graph for a post.
argument-hint: "<topic, or an existing post slug> [notes]"
---

# Write a post for anuragkanade.com

Posts are `content/blog/<slug>.md`; the file name is the URL. The user edits the draft themselves, so stop once it is open in the dev server. **Do not commit, push or deploy unless they ask.**

Worked example: `content/blog/neural-audio-codecs.md`, with its figures in `figures/neural-audio-codecs.mjs`. Tone reference: `content/blog/neural-audio-codec-rvq.md`.

## 1. Collect facts first

- Read the papers themselves (`https://arxiv.org/pdf/<id>`, then `pdftotext -layout`) and the READMEs and configs in the repos. Do not quote numbers from memory or from other blogs.
- Recalculate anything that can be recalculated (bitrate, compression ratio, parameter counts). If it does not match the paper, find out why before writing.
- Check what a number belongs to: the model, or the system around it.
- If the topic can be run, run it. A clip or a measurement from a real run is worth more than another diagram. Keep the script in `figures/<slug>/` so it can be repeated.
- Never invent a measurement, and never include anything internal from the user's employer.

## 2. Write it

Header:

```yaml
---
title: "Topic: What the Reader Gets"
description: "One or two plain sentences. Shown in search results and on share cards."
author: "Anurag Kanade"
date: "YYYY-MM-DD"
categories: ["reuse", "existing", "tags"]
---
```

The part of the title before the colon goes on its own line. `grep -h categories content/blog/*.md` lists the tags in use.

The voice:

- Open with an italic paragraph that says why the thing matters, then `---`.
- Talk to the reader as "we" and "you". Short paragraphs, two to four sentences. Simple words.
- Start with the problem, then bring in the idea that solves it. Let the content do the joining: at most three or four signpost lines in a whole post ("Let's break down…", "But what if…", "Enter…", "A few things stand out").
- Vary the rhythm. Watch for pairs of short, contrasting sentences ("X got worse. People liked it more.") and join most of them. Mix in longer sentences that carry a reason.
- Say exactly how far a claim goes. No "any", "every" or "always" unless it is true, and do not give models feelings or wishes.
- Put real experience in. Look for it in the user's earlier posts (`content/blog/`), in their repos, or in an experiment run for the post, and link to it. Ask the user for one or two observations if there are none.
- Never make up what the user felt, expected or did. First person only where a post, a run or the user backs it up.
- Explain a term the first time it appears, in bold.
- Order: plain words, then the figure, then the formula, then a few lines of code.
- Follow every formula with a "where:" list that names the symbols.
- `> **NOTE:**` for a side point. Numbered lists with a bold lead for limitations, fixes and steps.
- Be honest about limits: one clip is a demo, not a benchmark.
- Few em dashes. No hype, no "revolutionary", no closing summary that repeats the post.
- End with `## References`: numbered, **bold authors**, (year), *title*, link.

Formatting that works here: `$…$` and `$$…$$` for maths, fenced code with a language, markdown tables (they scroll on phones), and for audio:

```html
<audio title="Mimi, 8 codebooks" note="1.1 kbps" src="https://huggingface.co/datasets/edwixx/s2s-blog-assets/resolve/main/audio/<slug>/name.wav"></audio>
```

`app/components/AudioPlayer.vue` draws the player. `title` and `note` are optional. Audio lives in the user's public Hugging Face dataset, not in this repo. Ask before uploading, then:

```bash
hf upload edwixx/s2s-blog-assets <folder> audio/<slug> --repo-type dataset --commit-message "Add audio clips for <post>"
```

Use WAV for short clips where quality matters and MP3 for the rest. Not FLAC: Chrome fails when a reader jumps near the end.

Run every code block in the post before handing it over.

## 3. Draw the figures

Write `figures/<slug>.mjs` using `kit.mjs`, and run it from the repo root:

```bash
node .claude/skills/write-blog/figures/<slug>.mjs   # writes public/figures/<slug>/*.svg
```

```js
import { C, arrow, box, save, text } from '../kit.mjs'

save('my-post', 'flow', 760, 160, [
  box(24, 50, 180, 60, 'Encoder', { fill: C.mint, weight: 700 }),
  arrow(212, 80, 290, 80),
  box(298, 50, 180, 60, 'Tokens', { fill: C.sky }),
  text(24, 146, 'A short note', { size: 17, fill: C.muted }),
])
```

Place one with `![Caption the reader sees.](/figures/<slug>/flow.svg)`. The caption shows under the figure and in the full-screen viewer, and the site numbers figures by itself, so do not write "Figure 3".

Rules:

- 760 wide, 24 px margins. Text is 16 px or larger, because figures shrink to half size on phones.
- One idea per figure. If the caption needs "and also", make two.
- The kit stops with an error when text overflows a box, leaves the canvas, overlaps other text, or has a character the font lacks. Fix the layout, not the check. It does not see text crossing lines or dots, so look.
- Graphs: one y-axis, thin marks, hairline grid, labels on the marks, units in the axis title. Use `C.blue` then `C.clay` for two series and `C.ink` for a third; grey (`#a3a198`) is for background points. Other colours in `C` are for diagrams only.
- Use a log axis when values span more than about 30 times, and say so on the axis.
- Say where data came from in the caption, with the date if it can change. If points are made up to explain an idea, say that too.

Then open every figure and look at it, at full width and at about 340 px.

## 4. Give it a cover

Posts need their own art. Add a small function and a `'<slug>'` entry to `MOTIFS` in `app/utils/cover.js`: 1600 × 900, flat shapes, drawn from what the post is about, and different from the ones already there. Share cards show only x 395 to 1205, so keep the subject in the middle.

## 5. Check and show it

1. `node .claude/skills/write-blog/check.mjs <slug>` checks files, links, anchors and the cover.
2. Use the dev server if one is already running (`lsof -iTCP:3000 -sTCP:LISTEN`), otherwise start `npm run dev` in the background.
3. Look at `http://localhost:3000/blog/<slug>` in light and dark, on desktop and at 390 px. Check that maths renders, nothing scrolls sideways, and audio plays.
4. Give the user the link, and list anything you were unsure about.
