import React, { useState } from 'react';
import { Calculator, Ruler, Package, Layers, Anchor, Droplets } from 'lucide-react';

const SIZE_MAP = {
  '10FT': { len: 10, wid: 8 },
  '16FT': { len: 16, wid: 8 },
  '20FT': { len: 20, wid: 8 },
  '30FT': { len: 30, wid: 8 },
  '40FT': { len: 40, wid: 8 },
  '45FT': { len: 45, wid: 8 },
  '53FT': { len: 53, wid: 8.5 },
};

function fmtNum(n) {
  return Math.round(n).toLocaleString('en-US');
}

function MaterialRow({ icon: Icon, label, value, unit }) {
  return (
    <div className="flex items-center gap-3 py-3 border-b border-outback-charcoal/5 last:border-b-0">
      <div className="w-9 h-9 bg-outback-red/10 border border-outback-red/20 flex items-center justify-center shrink-0">
        <Icon className="w-4 h-4 text-outback-red" strokeWidth={1.5} />
      </div>
      <div className="flex-1 min-w-0">
        <span className="text-sm text-outback-charcoal font-medium">{label}</span>
      </div>
      <div className="text-right shrink-0">
        <span className="font-heading font-black text-base text-outback-charcoal">{value}</span>
        {unit && <span className="text-xs text-muted-foreground ml-1">{unit}</span>}
      </div>
    </div>
  );
}

export default function FoundationCalculator({ product }) {
  const s = product.size || '20FT';
  const { len, wid } = SIZE_MAP[s] || { len: 20, wid: 8 };
  const [overhang, setOverhang] = useState(1);

  const padLen = len + overhang * 2;
  const padWid = wid + overhang * 2;
  const padArea = padLen * padWid;
  const slabThick = 6;
  const stoneThick = 6;

  const concreteVol = (padArea * (slabThick / 12)) / 27;
  const stoneVol = (padArea * (stoneThick / 12)) / 27;

  const barsLong = Math.ceil(padWid) + 1;
  const barsShort = Math.ceil(padLen) + 1;
  const rebarLen = barsLong * padLen + barsShort * padWid;
  const rebarPieces = barsLong + barsShort;

  const vaporArea = padArea;
  const anchorBolts = 4 + (len >= 40 ? 6 : len >= 20 ? 4 : 2);

  return (
    <div className="bg-white border-2 border-outback-charcoal/10">
      <div className="bg-outback-charcoal px-6 py-4 flex items-center gap-3">
        <Calculator className="w-5 h-5 text-[#FFD500]" />
        <h3 className="font-heading font-bold text-sm uppercase tracking-wider text-white">Foundation Material Calculator</h3>
      </div>

      <div className="p-6 md:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 pb-6 border-b-2 border-outback-charcoal/10">
          <div>
            <div className="font-mono text-xs text-outback-red font-semibold tracking-widest uppercase mb-1">Your Container</div>
            <div className="font-heading font-black text-2xl text-outback-charcoal">{len}' &times; {wid}'</div>
            <div className="text-xs text-muted-foreground mt-1">{product.name}</div>
          </div>
          <div className="flex items-center gap-4">
            <label className="text-xs font-heading font-bold uppercase tracking-wider text-outback-charcoal">Pad Overhang</label>
            <div className="flex items-center gap-2">
              <button onClick={() => setOverhang(Math.max(0, overhang - 0.5))} className="w-8 h-8 bg-outback-concrete border border-outback-charcoal/10 text-outback-charcoal font-heading font-black hover:bg-outback-charcoal hover:text-white transition-colors press">&ndash;</button>
              <span className="font-heading font-black text-lg text-outback-charcoal w-12 text-center">{overhang}'</span>
              <button onClick={() => setOverhang(Math.min(3, overhang + 0.5))} className="w-8 h-8 bg-outback-concrete border border-outback-charcoal/10 text-outback-charcoal font-heading font-black hover:bg-outback-charcoal hover:text-white transition-colors press">+</button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          <div className="bg-outback-concrete p-3 text-center">
            <div className="font-mono text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Pad Size</div>
            <div className="font-heading font-black text-sm text-outback-charcoal">{padLen}' &times; {padWid}'</div>
          </div>
          <div className="bg-outback-concrete p-3 text-center">
            <div className="font-mono text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Pad Area</div>
            <div className="font-heading font-black text-sm text-outback-charcoal">{fmtNum(padArea)} SF</div>
          </div>
          <div className="bg-outback-concrete p-3 text-center">
            <div className="font-mono text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Slab Thickness</div>
            <div className="font-heading font-black text-sm text-outback-charcoal">{slabThick}"</div>
          </div>
          <div className="bg-outback-concrete p-3 text-center">
            <div className="font-mono text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Stone Base</div>
            <div className="font-heading font-black text-sm text-outback-charcoal">{stoneThick}"</div>
          </div>
        </div>

        <div className="bg-outback-concrete p-5">
          <div className="font-heading font-bold text-xs uppercase tracking-wider text-outback-charcoal mb-2">Estimated Materials</div>
          <MaterialRow icon={Droplets} label="Concrete (f'c=3000 PSI)" value={fmtNum(concreteVol)} unit="cu yd" />
          <MaterialRow icon={Package} label={'Crushed Stone Base (3/4" minus)'} value={fmtNum(stoneVol)} unit="cu yd" />
          <MaterialRow icon={Layers} label={'Rebar (#4 @ 12" O.C. each way)'} value={fmtNum(rebarLen)} unit="lin ft" />
          <MaterialRow icon={Ruler} label={`Rebar Pieces (${barsLong} long + ${barsShort} short)`} value={rebarPieces} unit="pcs" />
          <MaterialRow icon={Droplets} label="Vapor Barrier (6mil poly)" value={fmtNum(vaporArea)} unit="SF" />
          <MaterialRow icon={Anchor} label={'Anchor Bolts (5/8" A307)'} value={anchorBolts} unit="pcs" />
        </div>

        <p className="text-[11px] text-muted-foreground leading-relaxed mt-4">
          Estimates are based on a {padLen}' &times; {padWid}' reinforced concrete pad with {slabThick}" slab thickness, {stoneThick}" crushed stone base, #4 rebar at 12" O.C. each way, and 5/8" anchor bolts at corner castings. Actual requirements vary by soil conditions, local building codes, and AHJ review. Consult a licensed contractor or engineer before construction.
        </p>
      </div>
    </div>
  );
}