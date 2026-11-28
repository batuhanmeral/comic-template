import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { SITE_NAME, MASCOT } from '../config/site';
import { upper } from './text';
import type { Locale } from '../i18n/locales';
import { fill, t } from '../i18n/ui';
const fontRoot = resolve(process.cwd(),'node_modules/@fontsource');
const font=async(family:string,weight:number,subset:string)=>readFile(resolve(fontRoot,`${family}/files/${family}-${subset}-${weight}-normal.woff`));
export async function renderOg(title:string,issue:number,category:string,color:string,locale:Locale) {
  const copy=t(locale).og;
  const byline=[issue?fill(copy.issue,{n:issue}):'',fill(copy.by,{name:MASCOT.name[locale]})].filter(Boolean).join(' · ');
  const [rubik,rubikExt,lexend,lexendExt,logo,logoExt,mascot]=await Promise.all([
    font('rubik',900,'latin'),font('rubik',900,'latin-ext'),font('lexend',600,'latin'),font('lexend',600,'latin-ext'),font('alfa-slab-one',400,'latin'),font('alfa-slab-one',400,'latin-ext'),
    readFile(resolve(process.cwd(),'src/assets/mascot', MASCOT.images.base)),
  ]);
  const svg=await satori({type:'div',props:{style:{display:'flex',width:'100%',height:'100%',background:'#0D2B7A',padding:48,color:'#F6EAD4',fontFamily:'LexendExt, Lexend',border:'12px solid #0E0B1A'},children:[
    {type:'div',props:{style:{display:'flex',flexDirection:'column',width:790,height:510,flexShrink:1,justifyContent:'space-between'},children:[
      {type:'div',props:{style:{fontFamily:'AlfaExt, Alfa',fontSize:42,color:'#FFD23F'},children:SITE_NAME[locale]}},
      {type:'div',props:{style:{display:'flex',flexDirection:'column'},children:[{type:'div',props:{style:{fontSize:21,color,marginBottom:20},children:upper(category,locale)}},{type:'div',props:{style:{fontFamily:'RubikExt, Rubik',fontSize:title.length>65?48:58,lineHeight:1.12,textShadow:'5px 5px 0 #F26B2A'},children:title}}]}},
      {type:'div',props:{style:{display:'flex',fontSize:24,color:'#C9D7FF'},children:byline}},
    ]}},
    {type:'div',props:{style:{display:'flex',alignSelf:'center',width:280,height:320,flexShrink:0,background:'#FFD23F',border:'5px solid #0E0B1A',marginLeft:20,transform:'rotate(-3deg)'},children:{type:'img',props:{src:`data:image/png;base64,${mascot.toString('base64')}`,width:270,height:310,style:{objectFit:'contain'}}}}},
  ]}},{width:1200,height:630,fonts:[{name:'Rubik',data:rubik,weight:900},{name:'RubikExt',data:rubikExt,weight:900},{name:'Lexend',data:lexend,weight:600},{name:'LexendExt',data:lexendExt,weight:600},{name:'Alfa',data:logo,weight:400},{name:'AlfaExt',data:logoExt,weight:400}]});
  return new Resvg(svg,{fitTo:{mode:'width',value:1200}}).render().asPng();
}
