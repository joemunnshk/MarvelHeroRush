# 006 Remove maintainer notes from public card and set pages

**Blocking status:** none.

## Problem

US-009 (judgement, hard) and XP-33 (judgement, hard), canon `public-2026.11.06-1`. Working notes meant for whoever maintains the data show on public pages.

- Six Infinity Clash card notes in `apps/web/src/data/cards.json` end with: `The card number is assumed from the matching Regionals 2026 print in the official list. Confirm it from a physical copy.` The second sentence is a to-do for a maintainer. Cards: `ic26-eb01-010-participation`, `ic26-eb01-011-swiss`, `ic26-eb01-012-top16`, `ic26-eb01-013-top8`, `ic26-eb01-014-top4`, `ic26-eb01-014-champion`.
- `apps/web/src/data/sets.manual.json`, set `BP02`, note ends with: ``Running `npm run sync` replaces this entry once Card Fun publishes the set.`` This is a developer instruction, shown under every BP02 reference.

## Target

- In each of the six card notes, delete ` Confirm it from a physical copy.` and keep the sentence before it, which tells readers the number is an assumption.
- In the BP02 note, replace the last sentence with: `This entry will be replaced by the official set list once Card Fun publishes it.`

## Repo conventions

Hand-entered notes are plain sentences in the `notes` field of each card and the `note` field of each set. Edit the JSON directly, or use the admin app at http://localhost:5181 and press "Save to site".

## Steps

1. Run this from the repo root to edit both files and print the counts:
   ```bash
   python3 - <<'PY'
   import json
   p='apps/web/src/data/cards.json'; c=json.load(open(p)); n=0
   for x in c:
       if ' Confirm it from a physical copy.' in x.get('notes',''):
           x['notes']=x['notes'].replace(' Confirm it from a physical copy.',''); n+=1
   json.dump(c,open(p,'w'),indent=2,ensure_ascii=False); open(p,'a').write('\n')
   s='apps/web/src/data/sets.manual.json'; d=json.load(open(s)); m=0
   for x in d:
       if x['code']=='BP02':
           x['note']=x['note'].replace('Running `npm run sync` replaces this entry once Card Fun publishes the set.','This entry will be replaced by the official set list once Card Fun publishes it.'); m+=1
   json.dump(d,open(s,'w'),indent=2,ensure_ascii=False); open(s,'a').write('\n')
   print(n, m)
   PY
   ```
   It must print `6 1`.

## Scope bounds

Keep every "Sources" list: they are citations for readers, which US-009 allows. Keep "The image is the seller's photo..." sentences: they credit the photo for readers. Do not change official cards.

## Verification

- `grep -c "physical copy\|npm run sync" apps/web/src/data/cards.json apps/web/src/data/sets.manual.json` prints 0 for both files.
- `npm run build:web` succeeds.
- Open `/cards/ic26-eb01-014-champion` and any card in `/?set=BP02` if one exists; read the notes on screen.
- Record in the project README's data section, if wanted, that unverified numbers are tracked in the project memory rather than on the site. Optional.
