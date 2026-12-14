# Stitch Reference Image Asset Mapping Report

Audit and extraction record for image assets inspected in `design-references/code.html`.

## Summary

- **Embedded base64 image assets extracted (`10`)**: Saved locally to `client/src/assets/images/`.
- **Illustrative asset integrated (`1`)**: `wushu-traditional-weapons-rack.jpg` (cropped to `980x648` to remove embedded white letterbox margins; integrated only as illustrative apparatus photography on **About Wushu → Taolu** and subtly on the **Home → About Wushu (Taolu)** card).
- **Extracted assets held back (`9`)**: The `4` recognition placeholder emblems and `5` partner/affiliation emblems are marked `Verification Pending` in `code.html` and held out of UI rendering until KDWA verification and explicit configuration approval.
- **External `lh3.googleusercontent.com` image URLs (`13` unique URLs / `23` occurrences across `17` HTML `<img>` tags and `6` `homeGalleryItems` JS entries)**: Retained solely as non-embedded Stitch reference URLs in `design-references/code.html` and not copied as production assets.

---

## 1. Embedded Base64 Image Assets Extracted (`client/src/assets/images/`)

| Extracted Filename | Size & Format | Stitch HTML Source (`code.html`) | Intended KDWA Page / Section | Integrated Now? | Integration Decision & Rationale |
| --- | --- | --- | --- | --- | --- |
| `wushu-traditional-weapons-rack.jpg` | `980x648` JPG (from L924 PNG, margins cropped) | `#gallery` (`#home-gallery-track`, L924): *"Traditional Taolu Weapons"* | **About Wushu → Taolu** (`DisciplineSection`) & **Home → About Wushu** (Taolu card in `AboutWushuSection`) | **Yes** (illustrative only) | Depicts generic traditional Wushu training apparatus (staff, broadsword, straight sword, short stick) without fabricating Koraput events, athletes, dojos, or achievements. Excluded from `GalleryPage` and `Gallery` preview, which show verified KDWA albums only. |
| `recognition-sports-youth-services-odisha.png` | `107x62` PNG | `#recognitions` Group 1 (L972): *Sports & Youth Services Dept., Odisha* | **Recognitions** / Home Recognitions preview | **No** | Tagged `Verification Pending` / `Recognition Slot (Placeholder)` in `code.html`; KDWA official recognitions require `verificationStatus === 'Verified'` and `isPublished === true`. |
| `recognition-ministry-youth-affairs-sports-india.png` | `71x62` PNG | `#recognitions` Group 1 (L982): *Ministry of Youth Affairs & Sports* | **Recognitions** / Home Recognitions preview | **No** | Tagged `Verification Pending`; withheld until official verification is confirmed. |
| `recognition-sports-authority-of-india.png` | `86x69` PNG | `#recognitions` Group 1 (L992): *Sports Authority of India* | **Recognitions** / Home Recognitions preview | **No** | Tagged `Verification Pending`; withheld until official verification is confirmed. |
| `recognition-international-olympic-committee.png` | `75x66` PNG | `#recognitions` Group 1 (L1002): *International Olympic Committee* | **Recognitions** / Home Recognitions preview | **No** | Tagged `Verification Pending`; withheld until official verification is confirmed. |
| `partner-international-wushu-federation.png` | `68x67` PNG | `#recognitions` Group 2 (L1021): *International Wushu Federation* | **Partners** (`showPartners` gated) | **No** | Partners remain hidden by project scope (`siteFlags.showPartners: false`) until explicitly approved. |
| `partner-wushu-association-of-india.png` | `63x67` PNG | `#recognitions` Group 2 (L1031): *Wushu Association of India* | **Partners** (`showPartners` gated) | **No** | Partners remain hidden until explicitly approved. |
| `partner-indian-olympic-association.png` | `66x68` PNG | `#recognitions` Group 2 (L1041): *Indian Olympic Association* | **Partners** (`showPartners` gated) | **No** | Partners remain hidden until explicitly approved. |
| `partner-odisha-olympic-association.png` | `59x58` PNG | `#recognitions` Group 2 (L1051): *Odisha Olympic Association* | **Partners** (`showPartners` gated) | **No** | Partners remain hidden until explicitly approved. |
| `partner-affiliated-wushu-emblem.png` | `62x61` PNG | `#recognitions` Group 2 (L1061): *Affiliated Sporting Body* | **Partners** (`showPartners` gated) | **No** | Partners remain hidden until explicitly approved. |

---

## 2. Non-Embedded External Image URLs in `design-references/code.html`

The following `<img src="https://lh3.googleusercontent.com/aida/...">` entries (`17` HTML placements, `13` unique URLs) in `design-references/code.html` were **not** embedded as base64 data URIs and were **not** extracted or imported into `client/`:

- **Hero (`L288`, `#hero`)**: Outdoor Taolu and Sanda practice in misty Eastern Ghats hills (`#hero-bg-img`).
- **Association Introduction (`L344`, `#about-us`)**: Young Wushu athletes practicing synchronized stances under coach supervision.
- **About Wushu — Taolu & Sanda panels (`L392`, `L415`, `#about-wushu`)**: Taolu broadsword/staff form and Sanda protective-gear sparring references.
- **Featured News (`L459`, `#news`)**: District Wushu championship opening ceremony reference.
- **Achievements (`L694`, `#achievements`)**: Young Wushu athletes wearing gold and silver medals.
- **Explore Dojos (`L725`, `L761`, `#dojos`)**: Indoor training hall (`L725`) and outdoor morning courtyard (`L761`).
- **Testimonials (`L833`, `L850`, `L867`, `L884`, `#testimonials`)**: Portrait avatars (`Testimonials` excluded from KDWA visitor scope).
- **Gallery track (`L920`, `L928`, `L932`, `L936`, `L940`, `#gallery`, plus `homeGalleryItems` JS array `L1192–L1197`)**: Ceremony, broadsword, Sanda, and straight-sword strip/lightbox references (excluded from `GalleryPage` because they are not genuine Koraput albums).

---

## 3. React Integration Architecture

- `client/src/assets/illustrativeMedia.js`: Imports Vite-bundled local illustrative assets from `client/src/assets/images/` for `.jsx` components while keeping `client/src/api/*PlaceholderData.js` pure JavaScript (compatible with `node --test`).
- `client/src/api/wushuPlaceholderData.js` & `client/src/components/wushu/DisciplineSection.jsx`: Maps `taolu.media.assetKey` (`'taoluWeaponsRack'`) into `MediaPlaceholder` on `/about-wushu`, keeping `heroMedia` and `sanda` as designed placeholder gradients.
- `client/src/api/homePlaceholderData.js` & `client/src/components/home/AboutWushuSection.jsx`: Renders `taoluWeaponsRack` as a subtle dark-scrimmed background texture inside the `Taolu` discipline preview card on `/` while preserving typography, contrast, theme tokens, and `.img-zoom-target` hover animation.
