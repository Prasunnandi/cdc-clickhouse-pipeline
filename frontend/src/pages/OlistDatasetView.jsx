import React from 'react';
import { Database, Table, ExternalLink } from 'lucide-react';

export default function OlistDatasetView() {
  const sampleOrders = [
    { orderId: 'e481f51cbdc54678b7cc49136f2d6af7', customerId: '9ef432eb6251297304e76186b10a928d', status: 'delivered', purchaseTime: '2017-10-02 10:56:33', deliveredTime: '2017-10-10 21:25:13', estTime: '2017-10-18' },
    { orderId: '53cdb2fc8bc7dce0b6741e2150273451', customerId: 'b0830fb4747a6c6d20dea0b8c802d7ef', status: 'delivered', purchaseTime: '2018-07-24 20:41:37', deliveredTime: '2018-08-07 15:27:45', estTime: '2018-08-13' },
    { orderId: '47770eb9100c2d0c44946d9cf07ec65d', customerId: '41ce2a54c0b03bf3443c3d931a367089', status: 'delivered', purchaseTime: '2018-08-08 08:38:49', deliveredTime: '2018-08-17 18:06:29', estTime: '2018-09-04' },
    { orderId: '949d5b44dbf5de918fe9c166b3e67049', customerId: 'f88197465ea7401d4402636a0f0010cd', status: 'delivered', purchaseTime: '2017-11-18 19:28:06', deliveredTime: '2017-12-02 00:28:42', estTime: '2017-12-12' },
    { orderId: 'ad21c59c0840e6cb83a9ceb5573f8159', customerId: '8ab97904e6daea8866dbdbc4fb7aad2c', status: 'delivered', purchaseTime: '2018-02-13 21:18:39', deliveredTime: '2018-02-16 18:17:02', estTime: '2018-02-26' },
    { orderId: 'a4591c265e18cb1dcee528d60476b684', customerId: 'c36323f35295038f3ea31cbff1274396', status: 'shipped', purchaseTime: '2017-05-05 16:12:29', deliveredTime: 'In Transit', estTime: '2017-05-29' },
    { orderId: '136cce7faa4293821641830d6093611f', customerId: 'ed0271e0b7da060a393796590e7b737a', status: 'invoiced', purchaseTime: '2017-04-11 12:22:08', deliveredTime: 'Processing', estTime: '2017-05-09' },
    { orderId: '6514b8ad80e6c82386550323a2587526', customerId: 'f54473fe42a090df9f4327ba07378857', status: 'delivered', purchaseTime: '2017-05-16 13:10:30', deliveredTime: '2017-05-26 12:55:51', estTime: '2017-06-07' },
    { orderId: '76c6e866289321a7c93b82b54852dc33', customerId: 'f54d9f636a61f1ffde3e814154b4b922', status: 'delivered', purchaseTime: '2017-01-23 18:29:09', deliveredTime: '2017-02-02 14:08:10', estTime: '2017-03-06' },
    { orderId: 'e6950509656819fe5de0b164b484379f', customerId: '2e7fa9d86473ac1f095f2a1a3db1a68b', status: 'delivered', purchaseTime: '2018-06-26 09:54:04', deliveredTime: '2018-07-03 16:21:49', estTime: '2018-07-23' }
  ];

  return (
    <div className="space-y-6">
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 px-2.5 py-1 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-full text-xs font-medium mb-2">
            <Database className="w-3.5 h-3.5" />
            <span>Kaggle Brazilian E-Commerce Benchmark</span>
          </div>
          <h2 className="text-xl font-bold text-slate-100">Kaggle Olist E-Commerce Orders Dataset</h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed">
            Real order lifecycle transactions tracking status progression from invoice approval to carrier handoff and customer delivery across 1,000 records.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <div className="text-xs text-slate-400">Total Validated Orders</div>
          <div className="text-2xl font-bold text-white font-mono mt-1">1,000</div>
          <div className="text-[11px] text-slate-500 mt-1">In data/ directory</div>
        </div>
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <div className="text-xs text-slate-400">State Transitions</div>
          <div className="text-2xl font-bold text-amber-400 font-mono mt-1">5 Statuses</div>
          <div className="text-[11px] text-slate-500 mt-1">Invoiced, shipped, delivered...</div>
        </div>
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <div className="text-xs text-slate-400">Target OLAP Engine</div>
          <div className="text-2xl font-bold text-cyan-300 font-mono mt-1">ClickHouse</div>
          <div className="text-[11px] text-slate-500 mt-1">ReplacingMergeTree table</div>
        </div>
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <div className="text-xs text-slate-400">File Footprint</div>
          <div className="text-2xl font-bold text-emerald-400 font-mono mt-1">176 KB</div>
          <div className="text-[11px] text-slate-500 mt-1">CSV (UTF-8) raw data</div>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Table className="w-4 h-4 text-amber-400" />
            <h3 className="font-semibold text-xs text-slate-200">Sample Records (First 10 of 1,000)</h3>
          </div>
          <span className="text-[11px] text-slate-400 font-mono">kaggle_olist_orders_cdc.csv</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400 text-[11px] border-b border-slate-800 font-mono">
              <tr>
                <th className="py-2.5 px-4">Order ID</th>
                <th className="py-2.5 px-4">Customer ID</th>
                <th className="py-2.5 px-4 text-center">Status</th>
                <th className="py-2.5 px-4">Purchase Date</th>
                <th className="py-2.5 px-4">Delivered Date</th>
                <th className="py-2.5 px-4">Estimated Delivery</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-300 font-mono text-[11px]">
              {sampleOrders.map((o) => (
                <tr key={o.orderId} className="hover:bg-slate-800/40">
                  <td className="py-2 px-4 font-mono text-slate-300">{o.orderId}</td>
                  <td className="py-2 px-4 text-slate-400">{o.customerId}</td>
                  <td className="py-2 px-4 text-center">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                      o.status === 'delivered' ? 'bg-emerald-500/20 text-emerald-300' :
                      o.status === 'shipped' ? 'bg-blue-500/20 text-blue-300' : 'bg-amber-500/20 text-amber-300'
                    }`}>
                      {o.status}
                    </span>
                  </td>
                  <td className="py-2 px-4 text-slate-400">{o.purchaseTime}</td>
                  <td className="py-2 px-4 text-slate-300">{o.deliveredTime}</td>
                  <td className="py-2 px-4 text-slate-500">{o.estTime}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
