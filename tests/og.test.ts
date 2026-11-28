import {it,expect} from 'vitest';
import {renderOg} from '../src/lib/og';
it.each(['tr','en'] as const)('renders a real 1200 by 630 %s PNG using only local fonts and mascot',async locale=>{
  const png=Buffer.from(await renderOg('İzinli ağ güvenliği: Ğ, Ş ve İ',42,'Uygulama Güvenliği','#F26B2A',locale));
  expect(png.subarray(1,4).toString()).toBe('PNG');
  expect(png.readUInt32BE(16)).toBe(1200);
  expect(png.readUInt32BE(20)).toBe(630);
});
it('localizes the byline',async()=>{
  const [tr,en]=await Promise.all((['tr','en'] as const).map(locale=>renderOg('Title',1,'Notes','#F26B2A',locale)));
  expect(Buffer.compare(Buffer.from(tr),Buffer.from(en))).not.toBe(0);
});
