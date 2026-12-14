import { HeroSlidesField } from "@/components/admin/HeroSlidesField";
import { PortraitField } from "@/components/admin/PortraitField";
import { PairsField, SettingsCard, TextField } from "@/components/admin/SettingsCard";
import { getAdminSettings, listPickerPhotos } from "@/lib/admin/queries";

const EM = "Put *asterisks* around words to make them italic.";

export default async function ContentPage() {
  const [{ settings: s, photos }, picker] = await Promise.all([getAdminSettings(), listPickerPhotos()]);
  return (
    <>
      <div className="top">
        <div>
          <p className="eyebrow">Studio</p>
          <h1 className="serif">Page text</h1>
        </div>
      </div>
      <div className="stack-cards">
        <SettingsCard title="Home: top of the page" hint="The big photos and headline visitors see first.">
          <TextField name="hero_eyebrow" label="Small line above the headline" value={s.hero_eyebrow} placeholder="Wedding & couple photography · Bacolod" />
          <TextField name="hero_title" label="Headline" value={s.hero_title} help={EM} />
          <HeroSlidesField initial={s.hero_slides ?? []} known={photos} picker={picker} />
        </SettingsCard>

        <SettingsCard title="Home: introduction" hint="The statement under the hero, with your numbers and the three steps.">
          <TextField name="intro_eyebrow" label="Small line" value={s.intro_eyebrow} />
          <TextField name="intro_statement" label="Statement" value={s.intro_statement} rows={4} help={EM} />
          <PairsField name="stats" label="Numbers" items={s.stats ?? []} a="value" b="label" aLabel="Number, e.g. 200+" bLabel="Label, e.g. Couples photographed" max={4} />
          <PairsField name="steps" label="How it works (3 steps)" items={s.steps ?? []} a="title" b="text" aLabel="Step title" bLabel="Short description" long max={5} />
          <TextField name="about_teaser_title" label="About teaser: heading" value={s.about_teaser_title} help={EM} />
          <TextField name="about_teaser_text" label="About teaser: text" value={s.about_teaser_text} rows={4} />
        </SettingsCard>

        <SettingsCard title="About page" hint="Your story. Separate paragraphs with a blank line.">
          <PortraitField url={s.portrait_photo_id ? (photos[s.portrait_photo_id]?.url ?? null) : null} />
          <TextField name="about_title" label="Headline" value={s.about_title} help={EM} />
          <TextField name="about_lead" label="Opening line" value={s.about_lead} rows={3} />
          <TextField name="about_body" label="Your story" value={s.about_body} rows={9} />
          <PairsField name="about_values" label="How I work" items={s.about_values ?? []} a="title" b="text" aLabel="Title" bLabel="Short description" long max={6} />
        </SettingsCard>

        <SettingsCard title="Packages page" hint="The line under the Packages headline. Prices are edited under Packages.">
          <TextField name="packages_intro" label="Intro" value={s.packages_intro} rows={3} />
        </SettingsCard>

        <SettingsCard title="Links and contact" hint="Where the Messenger, Facebook and Instagram buttons go.">
          <TextField name="facebook_url" label="Facebook page link" value={s.facebook_url} placeholder="https://www.facebook.com/islapictures.bcd" />
          <TextField
            name="messenger_username"
            label="Messenger name"
            value={s.messenger_username}
            placeholder="islapictures.bcd"
            help="The part after m.me/ in your Messenger link. Inquiries open a chat with this page."
            full={false}
          />
          <TextField name="instagram_handle" label="Instagram name" value={s.instagram_handle} placeholder="islapictures.ph" full={false} />
          <TextField name="booking_line" label="Booking line (footer)" value={s.booking_line} placeholder="Booking 2026 & 2027 dates" />
        </SettingsCard>
      </div>
    </>
  );
}
