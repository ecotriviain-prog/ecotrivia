-- Plant care guides (SEO point 21): articles at /guides/<slug>, written in Admin › Guides.
CREATE TABLE "ingestdb"."guides" (
  "id"           UUID NOT NULL DEFAULT gen_random_uuid(),
  "slug"         TEXT NOT NULL,
  "title"        TEXT NOT NULL,
  "summary"      TEXT NOT NULL,
  "body"         TEXT NOT NULL,
  "cover_id"     UUID,
  "category_id"  UUID,
  "is_published" BOOLEAN NOT NULL DEFAULT false,
  "published_at" TIMESTAMPTZ(3),
  "created_at"   TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at"   TIMESTAMPTZ(3) NOT NULL,
  CONSTRAINT "guides_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "guides_slug_key" ON "ingestdb"."guides"("slug");
CREATE INDEX "guides_is_published_published_at_idx" ON "ingestdb"."guides"("is_published", "published_at");
CREATE INDEX "guides_cover_id_idx" ON "ingestdb"."guides"("cover_id");
CREATE INDEX "guides_category_id_idx" ON "ingestdb"."guides"("category_id");
ALTER TABLE "ingestdb"."guides" ADD CONSTRAINT "guides_cover_id_fkey"
  FOREIGN KEY ("cover_id") REFERENCES "ingestdb"."media_assets"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "ingestdb"."guides" ADD CONSTRAINT "guides_category_id_fkey"
  FOREIGN KEY ("category_id") REFERENCES "ingestdb"."categories"("id") ON DELETE SET NULL ON UPDATE CASCADE;

CREATE TABLE "ingestdb"."guide_products" (
  "guide_id"   UUID NOT NULL,
  "product_id" UUID NOT NULL,
  "position"   INTEGER NOT NULL DEFAULT 0,
  CONSTRAINT "guide_products_pkey" PRIMARY KEY ("guide_id", "product_id")
);
CREATE INDEX "guide_products_product_id_idx" ON "ingestdb"."guide_products"("product_id");
ALTER TABLE "ingestdb"."guide_products" ADD CONSTRAINT "guide_products_guide_id_fkey"
  FOREIGN KEY ("guide_id") REFERENCES "ingestdb"."guides"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ingestdb"."guide_products" ADD CONSTRAINT "guide_products_product_id_fkey"
  FOREIGN KEY ("product_id") REFERENCES "ingestdb"."products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Published guides only. The category shows only while it is on the store (category_summary).
CREATE OR REPLACE VIEW "semantic"."guide_summary" AS
SELECT
  g."id",
  g."slug",
  g."title",
  g."summary",
  g."body",
  g."published_at",
  g."updated_at",
  m."variants"  AS "cover_variants",
  cs."slug"     AS "category_slug",
  cs."name"     AS "category_name",
  COALESCE(
    (SELECT array_agg(gp."product_id" ORDER BY gp."position") FROM "ingestdb"."guide_products" gp WHERE gp."guide_id" = g."id"),
    ARRAY[]::uuid[]
  ) AS "product_ids"
FROM "ingestdb"."guides" g
LEFT JOIN "ingestdb"."media_assets" m ON m."id" = g."cover_id"
LEFT JOIN "semantic"."category_summary" cs ON cs."id" = g."category_id"
WHERE g."is_published" AND g."published_at" IS NOT NULL;

-- Starter guides (original wording), saved as DRAFTS: read and publish them in Admin › Guides.
-- Categories and products are matched by slug; missing ones are simply left out.
INSERT INTO "ingestdb"."guides" ("slug", "title", "summary", "body", "category_id", "updated_at")
SELECT v."slug", v."title", v."summary", v."body", c."id", CURRENT_TIMESTAMP
FROM (VALUES
  ($t$how-to-care-for-snake-plant$t$, $t$How to care for a snake plant (Sansevieria)$t$, $t$Light, watering, soil and repotting for snake plants: one of the toughest indoor plants, and an easy first plant for Indian homes.$t$, $t$Snake plants (Sansevieria, now officially grouped with Dracaena) are some of the easiest plants you can grow. Their stiff, upright leaves store water, so they cope with missed waterings, dry air and dim corners better than almost any other houseplant. They suit bedrooms, living rooms and offices, and come in many forms, from tall green and gold-edged varieties to short, rosette-shaped Hahnii types.

## Light

Snake plants grow best in bright, indirect light, such as a few steps from a sunny window. They also tolerate low light, which is why they appear in our [low light plants](/collections/low-light-plants) collection, but in shade they grow slowly and variegated leaves can lose some of their colour. A few hours of gentle morning sun is fine. Harsh afternoon sun through glass can scorch the leaves, so filter it with a sheer curtain.

## Watering

Most snake plants die from too much water, not too little. Water only when the soil is completely dry all the way down:

- In summer, that is usually every two to three weeks.
- In winter and during humid monsoon weeks, often once a month or less.
- Water slowly until it runs out of the drainage hole, then empty the saucer.

If you are not sure, wait a few more days. Wrinkled, thin leaves mean the plant is thirsty. A soft, mushy base or yellow leaves that bend over mean the roots are too wet.

## Soil and pot

Use a fast-draining mix, such as a cactus and succulent mix, or regular potting mix with plenty of perlite or coarse sand added. Always use a pot with a drainage hole. Heavy pots such as ceramic help, because tall snake plants can be top-heavy.

## Repotting

Snake plants like to be a little crowded and usually need repotting only every two to three years, when roots fill the pot or new shoots crack a plastic pot. Move to a pot just a few centimetres wider, and wait about a week before watering so any damaged roots can heal. See our guide on [how to repot a plant](/guides/how-to-repot-a-plant) for the steps.

## Feeding and cleaning

Feed lightly once a month in spring and summer with a balanced fertiliser at half the label dose, and not at all in winter. Wipe dust off the leaves with a damp cloth every few weeks so they can take in light.

## Propagation

The easiest way to make more plants is to divide a large clump when repotting: separate a few leaves with their own roots and pot them up. Leaf cuttings also root, but cuttings from gold-edged varieties usually grow back plain green.

## Are snake plants safe for pets?

No. Snake plants are mildly toxic to cats and dogs if chewed, and can upset their stomachs. Keep them out of reach of pets and small children.

## Common problems

- **Mushy base or roots:** overwatering. Cut away soft parts, let the plant dry out and repot in fresh, dry mix.
- **Brown tips:** usually uneven watering. Trim tips with clean scissors if you like.
- **Leaves falling over:** too little light or too much water.

Looking for a bigger statement? Our [XL plants](/collections/xl-plants) include tall snake plants for floors and office corners.$t$, $t$low-light-plants$t$),
  ($t$how-to-water-indoor-plants$t$, $t$How to water indoor plants: how much, how often and when$t$, $t$A simple way to know when your plants need water, how much to give, and how to spot overwatering before it harms the roots.$t$, $t$Watering is the part of plant care people worry about most, and getting it wrong is the most common reason houseplants struggle. The good news is that you don't need a schedule. You need to check the soil, water properly when the plant needs it, and let the pot drain.

## Check before you water

Push a finger two to three centimetres into the soil. If it feels dry at that depth, it is time to water. If it still feels damp, wait and check again in a day or two. A wooden chopstick works too: push it in, pull it out after a minute, and if it comes out clean and dry, water.

The weight of the pot is another clue. Lift it just after watering and again a few days later, and you will soon feel the difference between wet and dry.

## Water thoroughly, then drain

When you water, water well:

- Pour slowly over the whole soil surface until water runs out of the drainage hole.
- Let the pot drain for 15 to 30 minutes.
- Empty the saucer or cover pot, so the roots never sit in water.

Small sips every day keep the top of the soil wet while the roots below stay dry, and they encourage fungus gnats. A long-spouted [watering can](/collections/watering-tools) makes it easy to reach the soil without wetting the leaves.

## How often?

It depends on the plant, the pot and the season:

- **Summer:** plants drink more, and many need water every few days to once a week.
- **Monsoon:** humid air slows drying, so water less often than in summer.
- **Winter:** growth slows and the soil stays damp much longer.
- **Pots:** terracotta dries faster than plastic or glazed ceramic, and small pots dry faster than large ones.

Succulents and snake plants like to dry out completely between waterings. Leafy plants such as peace lilies and ferns prefer soil that stays lightly moist.

## Signs of too much or too little water

- **Too little:** drooping, crisp or curling leaves and dry soil pulling away from the edge of the pot. Peace lilies droop dramatically when thirsty and perk up within hours of a drink.
- **Too much:** yellowing lower leaves, a sour smell, soft stems, mould on the soil or fungus gnats. Let the soil dry out and check that the pot drains.

## Does misting help?

Misting raises humidity for a few minutes only. It is useful for cleaning dust off leaves and for humidity-loving plants on very dry days, but it never replaces watering the soil. Grouping plants together or standing them on a tray of wet pebbles helps more.

## A few more tips

- Water in the morning where you can, so leaves dry before evening.
- Room-temperature water is gentler than very cold water.
- Plants under air conditioning dry out faster: check them more often.

New to plants? Start with forgiving [indoor plants](/collections/indoor-plants) such as money plants, ZZ plants and snake plants, which handle the odd missed watering without fuss.$t$, $t$indoor-plants$t$),
  ($t$how-to-repot-a-plant$t$, $t$How to repot a plant, step by step$t$, $t$When a plant needs a bigger pot, which pot and potting mix to choose, and how to repot without shocking the roots.$t$, $t$Plants in pots slowly fill their containers with roots and use up the nutrients in the soil. Repotting every year or two gives them fresh mix and room to grow. It only takes a few minutes, and a little care keeps the plant from wilting afterwards.

## Signs a plant needs repotting

- Roots grow out of the drainage holes or circle tightly around the inside of the pot.
- Water runs straight through the pot, or the soil dries out within a day or two.
- The plant is top-heavy and falls over easily.
- Growth has slowed even in the right season, and feeding doesn't help.

## When to repot

Repot at the start of the growing season, usually from February to April in most of India, or once the heaviest monsoon rains have passed. Avoid repotting in peak summer heat, when a plant is flowering, or in its first week or two at home.

## Choosing the new pot

Pick a pot only 2 to 5 cm wider than the old one. A pot that is much bigger holds lots of wet soil the roots can't reach, which can lead to root rot. Make sure it has a drainage hole. Browse our [pots and planters](/collections/pots) by material and size.

## Choosing the potting mix

Use fresh potting mix rather than garden soil, which packs down hard in pots. A good general mix is light and drains well. For most indoor plants, a ready potting mix with some extra perlite and a handful of vermicompost works well. Cacti and succulents need a grittier, faster-draining mix.

## How to repot

- Water the plant a day before, so the root ball holds together.
- Put a little fresh mix in the bottom of the new pot.
- Tip the old pot on its side, support the base of the plant and slide it out. Squeeze or tap plastic pots to loosen them.
- Gently tease apart circling roots with your fingers, and trim any that are black, mushy or dead.
- Set the plant in the new pot at the same depth it grew before, with the top of the root ball about 2 cm below the rim.
- Fill around the sides with mix, pressing gently to remove large air pockets. Don't pack it hard.
- Water thoroughly and let it drain.

## Aftercare

Keep the plant out of strong sun for a week while it settles. Some drooping for a day or two is normal. Hold off on fertiliser for four to six weeks: fresh mix already contains nutrients, and new roots are tender.

Succulents and snake plants are the exception to watering straight away: repot them into dry mix and wait about a week before watering, so damaged roots can heal.

## Tools that help

A trowel, gloves, a pair of clean secateurs for trimming roots and an old sheet or newspaper to catch spilled soil are all you need. Find them in our [garden tools](/collections/garden-tools) and [potting mix and fertilisers](/collections/potting-mix-fertilizers) collections.$t$, $t$potting-mix-fertilizers$t$),
  ($t$best-low-light-indoor-plants$t$, $t$Best indoor plants for low light rooms$t$, $t$Tough, shade-tolerant plants for north-facing rooms, offices and corners away from the window, with tips to keep them healthy.$t$, $t$Not every room gets bright light. Flats with small windows, north-facing rooms, offices and corridors can still be green, as long as you choose plants that naturally grow in the shade of larger plants. Here are some of the most dependable choices, and how to look after them.

## What counts as low light?

Low light means a spot that gets daylight but no direct sun, such as the far side of a room or near a north-facing window. Look at the shadows around noon: if your hand casts only a faint, blurry shadow, that is low light. No plant can live in a room with no daylight at all, unless it has a grow light or bright lighting for most of the day.

## ZZ plant

The ZZ plant (Zamioculcas zamiifolia) has glossy, dark green leaves and thick underground stems that store water. It is close to unkillable: it handles low light, dry air and weeks without water. Water only when the soil is completely dry. It is toxic if eaten, so keep it away from pets.

## Snake plant

Upright and architectural, snake plants suit narrow corners and bedside tables. They prefer bright, indirect light but cope with shade. Let the soil dry out fully between waterings. Read our full [snake plant care guide](/guides/how-to-care-for-snake-plant).

## Money plant (pothos)

Money plants trail from shelves or climb a moss stick, and grow in soil or even in water. Golden and green varieties do better in shade than heavily variegated ones like Marble, which need more light to keep their pattern. Water when the top few centimetres of soil are dry.

## Peace lily

Peace lilies have dark leaves and white flowers, and they tell you when they are thirsty by drooping. They like lightly moist soil and flower best in medium light, but keep their leaves happily in shade. Not safe for pets.

## Rubber plant

Rubber plants grow into small indoor trees with large, glossy leaves. They tolerate medium to low light, though they grow slowly there. Wipe the leaves now and then so they can take in what light there is. The sap can irritate skin, and the plant is not pet safe.

## Caring for plants in low light

- **Water less:** in shade, soil dries slowly. Overwatering is the most common problem.
- **Feed less:** a light feed once a month in the growing season is plenty.
- **Keep leaves clean:** dust blocks the little light available.
- **Turn the pot:** a quarter turn every couple of weeks keeps growth even.
- **Give a holiday:** if a plant gets leggy or pale, a few weeks in brighter, indirect light helps it recover.

Browse all our [low light plants](/collections/low-light-plants), or larger options in [XL plants](/collections/xl-plants).$t$, $t$low-light-plants$t$),
  ($t$grow-vegetables-from-seed-on-a-balcony$t$, $t$How to grow vegetables from seed on a balcony$t$, $t$Grow tomatoes, chillies, spinach and coriander in pots: which containers, soil and seasons to use, and how to raise strong seedlings.$t$, $t$You don't need a garden to grow your own vegetables. A balcony or terrace with good sun can grow leafy greens, herbs, chillies and tomatoes in pots and grow bags. Starting from seed is cheap and rewarding, and it lets you choose varieties you won't find as ready plants.

## Start with sunlight

Most vegetables need at least five to six hours of direct sun a day. Watch your balcony for a day and note when the sun reaches it. Leafy greens such as spinach and coriander manage with a little less sun. Fruiting crops such as tomatoes and chillies need the most.

## Choose easy crops first

- **Leafy greens:** spinach (palak), amaranth and fenugreek are quick and can be harvested again and again.
- **Herbs:** coriander, basil and mint.
- **Fruiting crops:** chillies and cherry tomatoes are productive in containers.

## Containers and soil

Every container needs drainage holes. As a rough guide:

- Leafy greens and coriander: 15 to 20 cm deep.
- Chillies and brinjal: 25 to 30 cm deep.
- Tomatoes: 30 cm or more, ideally a large grow bag.

Fill them with a light, rich mix: for example, cocopeat, garden compost or vermicompost, and some perlite or sand. Avoid plain garden soil, which compacts in pots.

## Sowing the seeds

Sow greens and coriander directly where they will grow. Start chillies and tomatoes in a [seedling tray](/collections/seedling-trays) and move them on later.

- Fill the tray with fine, damp seed-raising mix such as moist cocopeat.
- Sow one or two seeds per cell, covered to about two to three times the seed's own size.
- Keep the mix damp, not soggy: mist or water from below.
- Keep the tray warm and in bright shade until seeds sprout, then give it more light so seedlings don't stretch.

Coriander seeds germinate faster if you gently crush each round seed into its two halves before sowing.

## Moving seedlings on

When seedlings have two to four true leaves, move them into their final pots. Water them the day before, lift each one carefully by its leaves rather than the stem, and plant tomatoes a little deeper than before. Give them a few days of partial shade before full sun.

## When to sow

Seasons vary across India, so check the sowing time on each seed page. As a general guide, cool-season greens, coriander and many vegetables do best sown after the monsoon, from September to November. Tomatoes and chillies can also be sown in late winter. Coriander and spinach run to seed quickly in summer heat.

## Care through the season

- Water when the top of the soil is dry. Containers in sun may need water every day in summer.
- Feed every two to three weeks once plants are established, with compost or a balanced fertiliser.
- Stake tomatoes early and pinch out side shoots on tall varieties.
- Check leaves weekly for pests, and act early.

Browse our [vegetable seeds](/collections/vegetable-seeds) and [herb seeds](/collections/herb-seeds) to plan your first balcony harvest.$t$, $t$vegetable-seeds$t$),
  ($t$how-to-get-rid-of-mealybugs$t$, $t$How to get rid of mealybugs on plants$t$, $t$How to recognise mealybugs, remove them safely and stop them coming back on houseplants, succulents and garden plants.$t$, $t$Mealybugs are one of the most common pests on houseplants, succulents and garden plants in India. They are small, slow and easy to miss at first, but they multiply quickly and weaken plants by sucking their sap. Caught early, they are easy to clear.

## How to recognise mealybugs

- White, cottony patches in leaf joints, under leaves and along stems.
- Small, oval, white insects a few millimetres long that move slowly.
- Sticky leaves (honeydew), sometimes with black sooty mould growing on it.
- Yellowing leaves, stunted new growth and, on succulents, white fluff between the leaves.

Some mealybugs live on the roots. If a plant is struggling for no clear reason, slide it out of its pot and check for white, waxy patches on the roots and soil.

## Step 1: isolate the plant

Move the affected plant away from your other plants straight away, and check its neighbours carefully. Mealybugs crawl and are carried on hands and tools.

## Step 2: remove what you can see

Wipe off visible mealybugs and their cottony nests with a cotton bud or soft cloth dipped in rubbing alcohol. Rinse sturdy plants with a strong spray of water, paying attention to the undersides of leaves. Prune away heavily infested stems and throw them away in a sealed bag.

## Step 3: treat the plant

Use a plant-safe pest control product made for mealybugs, such as a neem-based or insecticidal spray. Follow the product label exactly for how to mix and apply it, how often to repeat, and any safety precautions. Spray in the evening, away from strong sun, and cover every part of the plant, including leaf joints and undersides. Test on a few leaves first if the plant is delicate.

## Step 4: repeat

Mealybug eggs hide in the cotton and hatch over the following weeks, so one treatment is rarely enough. Check the plant every few days and repeat treatment as the label directs until no new mealybugs appear for a few weeks.

## How to stop them coming back

- Check new plants carefully before bringing them home, and keep them apart for a couple of weeks.
- Inspect leaf joints and the undersides of leaves every week.
- Avoid overfeeding with high-nitrogen fertiliser, which produces the soft growth mealybugs prefer.
- Keep plants healthy with the right light and watering: stressed plants are attacked more.

## Safety first

Keep all pest control products away from children and pets, wear gloves, and never spray indoors near food. For edible plants, follow the waiting period on the label before harvesting.

See all our [pest control](/collections/pest-control) products, and keep plants strong with the right [potting mix and fertilisers](/collections/potting-mix-fertilizers).$t$, $t$pest-control$t$)
) AS v("slug", "title", "summary", "body", "category_slug")
LEFT JOIN "ingestdb"."categories" c ON c."slug" = v."category_slug"
ON CONFLICT ("slug") DO NOTHING;

INSERT INTO "ingestdb"."guide_products" ("guide_id", "product_id", "position")
SELECT g."id", p."id", v."position"
FROM (VALUES
  ($t$how-to-care-for-snake-plant$t$, $t$sansevieria-superba-green-snake-plant$t$, 0),
  ($t$how-to-care-for-snake-plant$t$, $t$snake-plant-golden-hahnii$t$, 1),
  ($t$how-to-care-for-snake-plant$t$, $t$sansevieria-laurentii-plant-xl$t$, 2),
  ($t$how-to-care-for-snake-plant$t$, $t$cactus-succulent-potting-mix-5-kg$t$, 3),
  ($t$how-to-water-indoor-plants$t$, $t$ripples-watering-can-5-litre$t$, 0),
  ($t$how-to-water-indoor-plants$t$, $t$mistio-sprayer-for-plants$t$, 1),
  ($t$how-to-water-indoor-plants$t$, $t$money-plant-golden$t$, 2),
  ($t$how-to-water-indoor-plants$t$, $t$peace-lily-plant$t$, 3),
  ($t$how-to-repot-a-plant$t$, $t$pot-o-mix-5-kg-potting-mix$t$, 0),
  ($t$how-to-repot-a-plant$t$, $t$perlite-250gm$t$, 1),
  ($t$how-to-repot-a-plant$t$, $t$vermicompost-5-kg$t$, 2),
  ($t$how-to-repot-a-plant$t$, $t$trowel-with-pvc-handle$t$, 3),
  ($t$best-low-light-indoor-plants$t$, $t$zz-plant-medium$t$, 0),
  ($t$best-low-light-indoor-plants$t$, $t$peace-lily-plant$t$, 1),
  ($t$best-low-light-indoor-plants$t$, $t$money-plant-golden$t$, 2),
  ($t$best-low-light-indoor-plants$t$, $t$sansevieria-whitney-snake-plant$t$, 3),
  ($t$best-low-light-indoor-plants$t$, $t$rubber-plant$t$, 4),
  ($t$grow-vegetables-from-seed-on-a-balcony$t$, $t$cherry-tomato-50-seeds$t$, 0),
  ($t$grow-vegetables-from-seed-on-a-balcony$t$, $t$green-chilli-seeds$t$, 1),
  ($t$grow-vegetables-from-seed-on-a-balcony$t$, $t$spinach-seeds-palak$t$, 2),
  ($t$grow-vegetables-from-seed-on-a-balcony$t$, $t$coriander-seeds$t$, 3),
  ($t$grow-vegetables-from-seed-on-a-balcony$t$, $t$reusable-50-holes-seedling-tray-set-of-3$t$, 4),
  ($t$grow-vegetables-from-seed-on-a-balcony$t$, $t$cocopeat-block-5-kg$t$, 5),
  ($t$how-to-get-rid-of-mealybugs$t$, $t$mealy-magic-plant-protection-spray$t$, 0),
  ($t$how-to-get-rid-of-mealybugs$t$, $t$neem-oil$t$, 1),
  ($t$how-to-get-rid-of-mealybugs$t$, $t$neemguard-ready-to-use-spray-500-ml$t$, 2)
) AS v("guide_slug", "product_slug", "position")
JOIN "ingestdb"."guides" g ON g."slug" = v."guide_slug"
JOIN "ingestdb"."products" p ON p."slug" = v."product_slug"
ON CONFLICT DO NOTHING;
