import { runReconciliation } from './lib/reconciliation';

const userCsv = `Time,Asset,Type,Qty
10:00,BTC,TRANSFER_OUT,1
10:10,bitcoin,BUY,0.5
10:20,ETH,TRANSFER_OUT,-0.1
,SOL,SELL,100
10:30,ADA,TRANSFER_OUT,1000
10:30,ADA,TRANSFER_OUT,1000
`;

const exchangeCsv = `Time,Asset,Type,Qty
10:03,Bitcoin,TRANSFER_IN,1.0001
10:10,BTC,BUY,0.5
10:45,ADA,TRANSFER_IN,1000
10:55,XRP,TRANSFER_IN,500
`;

async function test() {
  console.log("Starting reconciliation test...");
  const result = await runReconciliation(userCsv, exchangeCsv);
  
  console.log("\n--- User Results ---");
  result.user.forEach(u => {
    console.log(`${u.normalized.asset} | ${u.normalized.type} | ${u.normalized.quantity} => ${u.matchResult.status} ${u.matchResult.issue ? '('+u.matchResult.issue+')' : ''}`);
  });

  console.log("\n--- Exchange Results ---");
  result.exchange.forEach(e => {
    console.log(`${e.normalized.asset} | ${e.normalized.type} | ${e.normalized.quantity} => ${e.matchResult.status} ${e.matchResult.issue ? '('+e.matchResult.issue+')' : ''}`);
  });
}

test().catch(console.error);
