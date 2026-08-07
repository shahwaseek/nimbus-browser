import React, { useEffect, useState } from 'react';
import { PermissionGrant } from '../../../shared/types';
import { ShieldCheck, Trash2, Globe, AlertTriangle } from 'lucide-react';

export const PermissionDashboard: React.FC = () => {
  const [grants, setGrants] = useState<PermissionGrant[]>([]);

  const loadGrants = () => {
    if ((window as any).nimbus?.getPermissions) {
      (window as any).nimbus.getPermissions().then(setGrants);
    }
  };

  useEffect(() => {
    loadGrants();
  }, []);

  const handleRevoke = async (grantId: string) => {
    if ((window as any).nimbus?.revokePermission) {
      await (window as any).nimbus.revokePermission(grantId);
      loadGrants();
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-950/80 p-4 space-y-3 overflow-y-auto">
      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
        <h3 className="text-sm font-semibold text-slate-200 flex items-center space-x-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Active Permission Scopes</span>
        </h3>
        <span className="text-xs text-slate-500">{grants.length} grants active</span>
      </div>

      {grants.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-slate-500 space-y-2">
          <ShieldCheck className="w-8 h-8 opacity-30 text-emerald-400" />
          <p className="text-xs">No active standing or session permission grants.</p>
          <p className="text-[11px] text-slate-600 text-center max-w-xs">
            Permissions are requested explicitly when agents perform actions on specific web pages.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {grants.map((grant) => (
            <div
              key={grant.id}
              className="flex items-center justify-between p-3 rounded-lg bg-slate-900/60 border border-slate-800 text-xs hover:border-slate-700 transition-colors"
            >
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <Globe className="w-3.5 h-3.5 text-indigo-400" />
                  <span className="font-semibold text-slate-200">{grant.sitePattern}</span>
                  <span className="bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded text-[10px] uppercase font-mono">
                    {grant.scope}
                  </span>
                </div>
                <div className="flex items-center space-x-2 text-[11px] text-slate-400">
                  <span className="text-indigo-300 capitalize">{grant.agentType} Agent</span>
                  <span>•</span>
                  <span className="font-mono text-emerald-400">{grant.permissionType}</span>
                </div>
              </div>

              <button
                onClick={() => handleRevoke(grant.id)}
                className="p-1.5 rounded-md text-rose-400 hover:text-rose-200 hover:bg-rose-950/40 border border-transparent hover:border-rose-800/40 transition-all flex items-center space-x-1"
                title="Revoke Permission"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span className="text-[11px]">Revoke</span>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
