import type { HomeSection } from '@ecotrivia/shared-utility';
import { useState } from 'react';
import { Icon, Rail } from '@/components';
import { Address, CityTab, CityTabs, MapLink, Store, StoreFoot, StoreMedia } from './StoreFinder.style';
import { Picture } from './shared/Picture';
import { SectionShell } from './shared/SectionShell';

/** STORES: city buttons, then that city's stores with a photo, address and a map link. */
export function StoreFinder({ section }: { section: HomeSection }) {
  const stores = section.items.filter((i) => i.title && i.city);
  const cities = [...new Set(stores.map((s) => s.city!))];
  const [city, setCity] = useState(cities[0]);
  if (!stores.length) return null;
  const shown = stores.filter((s) => s.city === (cities.includes(city!) ? city : cities[0]));
  return (
    <SectionShell tone={section.tone} title={section.title} subtitle={section.subtitle}>
      {cities.length > 1 && (
        <CityTabs role="group" aria-label="Choose a city">
          {cities.map((c) => (
            <CityTab key={c} type="button" aria-pressed={c === city} onClick={() => setCity(c)}>{c}</CityTab>
          ))}
        </CityTabs>
      )}
      <Rail label={`Stores in ${city}`} perView={{ lg: 4, md: 3, sm: 2.2, xs: 1.3 }}>
        {shown.map((s) => (
          <Store key={s.id}>
            {s.image && <StoreMedia><Picture variants={s.image} alt="" sizes="(max-width: 600px) 75vw, 300px" /></StoreMedia>}
            <StoreFoot>
              <div>
                <strong>{s.title}</strong>
                {s.text && <Address>{s.text}</Address>}
              </div>
              {s.linkUrl && (
                <MapLink href={s.linkUrl} target="_blank" rel="noopener noreferrer" aria-label={`${s.title} on the map`}>
                  <Icon name="external" size={18} />
                </MapLink>
              )}
            </StoreFoot>
          </Store>
        ))}
      </Rail>
    </SectionShell>
  );
}
