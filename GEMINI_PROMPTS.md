# Gemini prompts for MixChief v3

These cover what free stock photography could not: ingredients that had no clean studio shot, and every finished dish with **your pouch in the same frame** (no stock site has that).

When you've generated them, drop the files in the chat, named as listed. I'll cut out the ingredients, remove the watermark and swap them into the site.

---

## Part A: Ingredients (white background, for cutting out)

**Settings:** square 1:1, the largest size Gemini offers. One ingredient per image.

**Paste this style line at the start of every Part A prompt:**

```text
Ultra-realistic studio product photograph of a single food ingredient, isolated and centred on a pure seamless white background (#FFFFFF), soft even softbox lighting from the top left, a very soft natural contact shadow directly underneath, tack-sharp focus, true-to-life colour, high detail texture, shot on a 100mm macro lens at f/11, no props, no hands, no text, no watermark, nothing cropped at the edges.
```

### A1 `ing-potatoes.png` (Peri Peri Fries)
```text
Three whole raw russet potatoes with light dusty brown skin, one cut cleanly in half showing pale yellow flesh, arranged in a loose casual cluster.
```

### A2 `ing-paneer.png` (Tandoori Paneer Tikka)
```text
A small neat stack of fresh raw paneer cut into large even cubes, bright white with a soft matte crumbly texture and slightly moist faces, about nine cubes.
```

### A3 `ing-red-onion.png` (Egg Bhurji, Paneer Tikka)
```text
One whole red onion with glossy deep purple papery skin next to one red onion cut in half, showing crisp white and purple rings, roots trimmed neatly.
```

### A4 `ing-cheese.png` (Cheesy Maggi, Avocado Toast)
```text
A thick wedge of aged orange cheddar cheese with a few small crumbles beside it, warm golden-orange colour, slightly crystalline texture on the cut face.
```

### A5 `ing-curd.png` (Peri Peri Curd Dip)
```text
A small white ceramic bowl filled with thick, glossy hung curd (Greek yogurt), swirled with the back of a spoon, seen from a 45-degree angle.
```

### A6 `ing-mint.png` (Peri Peri Curd Dip)
```text
One fresh sprig of spearmint with eight to ten bright green textured leaves on a single stem, crisp and perky.
```

### A7 `ing-noodles.png` (Cheesy Masala Maggi)
```text
One unbranded block of dry instant noodles, golden yellow, rectangular with rounded corners, tightly wavy strands, no packaging, no logo.
```

### A8 `ing-cumin.png` (Tandoori Dal Tadka)
```text
A small neat mound of whole cumin seeds with a few seeds scattered loose around it, warm brown, crisp detail on every seed.
```

---

## Part B: Finished dishes with the pouch

**Settings:**
- Landscape 3:2, the largest size available.
- Attach the matching pouch photo as a reference: your `tandoori-red`, `peri-peri-orange` or `cheese-yellow` packshot.

**Paste this style line at the start of every Part B prompt:**

```text
Premium editorial food photography for a brand website hero, photorealistic, shot from a 45-degree angle on a 50mm lens at f/2.8 with gentle depth of field, warm natural window light from the left, rich true colours, appetising steam where the food is hot. Use the attached image as the exact packaging reference: keep the MixChief pouch artwork, colours, logo and text exactly as printed, do not redraw the label. Composition: the plated dish fills the right two-thirds of the frame, leave calm, uncluttered negative space in the lower-left third for headline text. No people, no text overlays, no watermark.
```

### B1 `dish-egg-bhurji.png` (attach the Tandoori pouch)
```text
A rustic black cast-iron pan of fluffy Indian egg bhurji with diced red onion, tomato, green chilli and fresh coriander, a light dusting of reddish tandoori seasoning on top, two buttered toasted pav buns beside it. The MixChief Tandoori pouch stands upright behind the pan, slightly out of focus, with a small pile of tandoori powder at its base. Surface: warm terracotta-red stone.
```

### B2 `dish-peri-peri-fries.png` (attach the Peri Peri pouch)
```text
A generous pile of golden, crispy, skin-on french fries in a matte white bowl, generously coated in bright orange-red peri peri seasoning, a few flecks of chilli and coriander, a small dish of garlic mayo dip alongside. The MixChief Peri Peri pouch stands behind, slightly out of focus, with some seasoning spilled in front of it. Surface: burnt-orange painted wood.
```

### B3 `dish-cheesy-maggi.png` (attach the Cheese pouch)
```text
A deep ceramic bowl of steaming Indian masala instant noodles, glossy and saucy, topped with diced tomato, green peas, green chilli, fresh coriander and a golden dusting of cheese seasoning, chopsticks resting on the rim. The MixChief Cheese pouch stands behind, slightly out of focus. Surface: butter-yellow linen tablecloth.
```

### B4 `dish-curd-dip.png` (attach the Peri Peri pouch)
```text
A wide shallow bowl of thick creamy hung curd dip, swirled, with a pool of olive oil and a vivid dusting of peri peri seasoning on top, surrounded by cucumber sticks, carrot sticks, crackers and papad. The MixChief Peri Peri pouch stands behind, slightly out of focus. Surface: warm orange ceramic tile.
```

### B5 `dish-paneer-tikka.png` (attach the Tandoori pouch)
```text
Three metal skewers of charred tandoori paneer tikka with chunks of green and red bell pepper and red onion, blistered edges, served on a wooden board with lemon wedges, sliced onion rings and mint chutney. The MixChief Tandoori pouch stands behind, slightly out of focus, with a small pile of tandoori powder. Surface: dark charcoal slate.
```

### B6 `dish-avocado-toast.png` (attach the Cheese pouch)
```text
Two slices of toasted sourdough topped with smashed avocado, halved cherry tomatoes, chilli flakes and a golden dusting of cheese seasoning, on a white ceramic plate. The MixChief Cheese pouch stands behind, slightly out of focus. Surface: pale yellow plaster.
```

### B7 `dish-dal-tadka.png` (attach the Tandoori pouch)
```text
A copper-and-steel kadhai of yellow dal tadka with a glossy ghee tempering of garlic, dried red chillies and cumin on top, a sprinkle of tandoori seasoning, fresh coriander, a bowl of steamed basmati rice and a folded roti beside it. The MixChief Tandoori pouch stands behind, slightly out of focus. Surface: deep red stone.
```

---

## Part C (optional): Opening slider sets

These replace the four floating ingredients on each flavour slide with a matched set. Use the Part A settings and style line.

- **C1 Tandoori:** `slider-tandoori-1.png` to `slider-tandoori-4.png`
  1. Charred paneer tikka cubes.
  2. Bunch of coriander.
  3. Lemon halves.
  4. Two green chillies.
- **C2 Peri Peri:** `slider-peri-1.png` to `slider-peri-4.png`
  1. Bird's eye chillies.
  2. Garlic bulb.
  3. Lime halves.
  4. A small pile of peri peri powder.
- **C3 Cheese:** `slider-cheese-1.png` to `slider-cheese-4.png`
  1. Cheddar wedge.
  2. Cherry tomatoes on the vine.
  3. A small pile of cheese powder.
  4. Wavy potato chips.
