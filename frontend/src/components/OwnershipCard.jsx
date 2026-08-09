import React from 'react';
import { Building2, Landmark, DollarSign, ShieldCheck } from 'lucide-react';

const OwnershipCard = () => {
  return (
    <div className="glass-panel p-6">
      <h4 className="font-semibold text-lg flex items-center gap-2 mb-4 text-textMain">
        <Building2 className="text-primary w-5 h-5" /> Media Ownership
      </h4>
      <div className="space-y-4 text-sm">
        <div className="flex justify-between items-center p-3 rounded-lg bg-background border border-border">
          <div className="flex items-center gap-2 text-textMain">
            <Building2 className="w-4 h-4 text-textMuted" />
            <span className="font-medium">Parent Org</span>
          </div>
          <span className="text-textMuted">Media Conglomerate X</span>
        </div>
        
        <div className="flex justify-between items-center p-3 rounded-lg bg-background border border-border">
          <div className="flex items-center gap-2 text-textMain">
            <Landmark className="w-4 h-4 text-textMuted" />
            <span className="font-medium">Alignment</span>
          </div>
          <span className="text-danger text-xs font-semibold bg-danger/10 px-2 py-1 rounded">Leans Governing Party</span>
        </div>

        <div className="flex justify-between items-center p-3 rounded-lg bg-background border border-border">
          <div className="flex items-center gap-2 text-textMain">
            <DollarSign className="w-4 h-4 text-textMuted" />
            <span className="font-medium">Funding</span>
          </div>
          <span className="text-textMuted">Corporate Ad-Supported</span>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-border flex justify-between items-center">
        <span className="text-sm font-semibold text-textMain">Transparency</span>
        <span className="flex items-center gap-1 text-success text-xs font-semibold bg-success/10 px-2 py-1 rounded">
          <ShieldCheck className="w-3 h-3" /> High
        </span>
      </div>
    </div>
  );
};

export default OwnershipCard;
