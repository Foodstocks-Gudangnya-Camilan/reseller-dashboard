// Seed sekali-jalan: import data historis dari "Foodstocks Reseller CRM"
// (Google Sheets 2026) ke tabel resellers & orders. Tiap bulan yang ada
// angkanya jadi satu baris `orders` (order_date = tanggal 1 bulan itu,
// products = null — detail produk diisi bertahap lewat dashboard).
//
// Jalankan: npm run db:seed

import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";

config({ path: ".env.local" });

type MonthlyAmounts = Partial<Record<1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12, number>>;

const YEAR = 2026;

const RESELLERS: { name: string; months: MonthlyAmounts }[] = [
  { name: "7 Days Otista", months: { 7: 389000 } },
  { name: "Adam", months: { 12: 4947000 } },
  { name: "Agustin", months: { 12: 1290000 } },
  { name: "Aidil", months: { 9: 2105000 } },
  { name: "Ali", months: { 6: 2500000, 7: 2280000 } },
  { name: "Ali Alasyaf", months: { 7: 388930, 8: 1077465, 9: 507760, 10: 727580, 11: 268375 } },
  { name: "Alia Silfiana", months: { 3: 998000, 4: 999000, 6: 998000 } },
  { name: "Anna Sembawang", months: { 9: 1500000, 10: 1866000, 11: 1500000 } },
  { name: "Anindita", months: { 9: 3101300, 10: 807500 } },
  { name: "Arini", months: { 4: 520000, 6: 363000 } },
  {
    name: "Aulia",
    months: { 3: 747500, 4: 506000, 5: 990000, 7: 1020350, 8: 284850, 9: 232725, 10: 780750, 11: 241500, 12: 490000 },
  },
  { name: "Ayu", months: { 6: 1125000, 7: 862500 } },
  { name: "Bu Indri", months: { 1: 13531125 } },
  { name: "Cantika", months: { 1: 4550000 } },
  { name: "Catherine", months: { 4: 460000 } },
  { name: "Dede", months: { 7: 249000 } },
  { name: "Desi", months: { 3: 3480000, 4: 2320000, 5: 1403000, 6: 2323000, 7: 2300000, 8: 2300000, 9: 2300000, 10: 4600000 } },
  { name: "Desy Yusela", months: { 11: 1300800 } },
  { name: "Diana", months: { 3: 5032700 } },
  { name: "Dyana", months: { 7: 382250 } },
  { name: "Ega", months: { 7: 1529500 } },
  { name: "Explorein", months: { 9: 1535500, 10: 345000, 11: 1522000 } },
  { name: "Fanny", months: { 9: 241500, 10: 483000 } },
  { name: "Fikri", months: { 4: 212000 } },
  {
    name: "Fujino",
    months: {
      3: 29454130,
      4: 30552570,
      5: 28312090,
      6: 34086000,
      7: 29928930,
      8: 36903520,
      9: 34115700,
      10: 40920800,
      11: 60913050,
      12: 52110000,
    },
  },
  { name: "Hana", months: { 10: 669750 } },
  { name: "Heriyanto", months: { 10: 230000 } },
  { name: "Indri", months: { 7: 1365200, 8: 488300 } },
  { name: "Irfan", months: { 2: 5333500 } },
  { name: "Javida Khaiana", months: { 4: 411750, 10: 427600 } },
  { name: "Krani/Ramli", months: { 3: 2992750 } },
  { name: "Kristin", months: { 12: 1264000 } },
  { name: "Latifah", months: { 6: 1322500 } },
  { name: "Letisya", months: { 6: 1062600 } },
  { name: "Martanto Ika", months: { 12: 4081200 } },
  { name: "Maulida", months: { 8: 259000, 9: 215550 } },
  { name: "Nadiyani", months: { 1: 243500, 2: 241500, 7: 775960 } },
  { name: "Nina", months: { 3: 6407512 } },
  { name: "Novi", months: { 5: 609350, 8: 387040, 9: 959799, 10: 637200, 12: 231291 } },
  { name: "Nuraini", months: { 1: 858000, 2: 1170925, 4: 480400, 5: 523000, 6: 1005800, 7: 706000, 9: 2473500 } },
  {
    name: "Nurmalisna",
    months: {
      1: 6660200,
      2: 2157000,
      3: 3418750,
      4: 2276500,
      5: 2276500,
      6: 9994250,
      7: 10897200,
      8: 3264750,
      9: 12317800,
      10: 11229500,
      11: 4753000,
      12: 3276500,
    },
  },
  { name: "Nurwidyawati", months: { 3: 177202 } },
  { name: "Padli", months: { 8: 2400000, 10: 1200000 } },
  { name: "Rami Frozen", months: { 4: 918000 } },
  { name: "RN Frozen", months: { 4: 650500, 7: 222000, 8: 240000 } },
  { name: "Safatansa", months: { 2: 5153500, 6: 313750, 8: 723750, 9: 4265450, 11: 6406250, 12: 2767500 } },
  { name: "Shakira JM", months: { 2: 837470, 3: 4773015, 6: 20449410, 8: 12225984, 9: 3411000, 11: 6079200 } },
  { name: "Shinta", months: { 10: 1175000 } },
  {
    name: "Siti Chanifah",
    months: {
      1: 1435870,
      2: 1321325,
      3: 2721276,
      4: 1778072,
      5: 2028613,
      6: 373875,
      7: 2331555,
      8: 830184,
      9: 230783,
      10: 3201123,
      11: 1888177,
      12: 657030,
    },
  },
  { name: "Sri Mulyati", months: { 4: 723500 } },
  { name: "Sundari", months: { 8: 3890500, 10: 2166000 } },
  { name: "Syafik", months: { 2: 948000, 4: 1437000, 5: 1798000, 6: 713000, 7: 781000, 8: 709000, 9: 1023500, 10: 1449000 } },
  { name: "Syahrul", months: { 2: 2320000 } },
  { name: "Tri Anilya", months: { 7: 11215125, 8: 3100500, 9: 3335000, 10: 1973000, 11: 7121500 } },
  { name: "Wasi", months: { 1: 445000 } },
  { name: "Wina", months: { 5: 735300 } },
  { name: "Yanti Tuti Sg (dian)", months: { 11: 845250 } },
  { name: "Yenny", months: { 4: 630000 } },
  { name: "Yoko", months: { 8: 471500 } },
  { name: "Zahrina", months: { 8: 2267500, 9: 3378000, 10: 5600000, 11: 2300000, 12: 1000000 } },
];

async function main() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error("Set SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY di .env.local sebelum seeding.");
  }
  const sb = createClient(url, key, { auth: { persistSession: false } });

  let insertedResellers = 0;
  let insertedOrders = 0;

  for (const r of RESELLERS) {
    const { data: existing } = await sb.from("resellers").select("id").eq("name", r.name).maybeSingle();
    let resellerId = existing?.id as string | undefined;
    let isNewReseller = false;

    if (!resellerId) {
      const { data, error } = await sb.from("resellers").insert({ name: r.name, status: "active" }).select("id").single();
      if (error) throw error;
      resellerId = data.id;
      isNewReseller = true;
      insertedResellers++;
    }

    if (!isNewReseller) {
      // Reseller ini sudah pernah di-seed sebelumnya — lewati order-nya
      // supaya skrip ini aman dijalankan ulang tanpa menduplikasi data.
      continue;
    }

    const orderRows = Object.entries(r.months).map(([month, amount]) => ({
      reseller_id: resellerId,
      order_date: `${YEAR}-${String(month).padStart(2, "0")}-01`,
      amount,
      products: null,
      note: "Import rekap bulanan 2026",
    }));

    const { error: insertOrdersError } = await sb.from("orders").insert(orderRows);
    if (insertOrdersError) throw insertOrdersError;
    insertedOrders += orderRows.length;
  }

  console.log(`Selesai. Reseller baru: ${insertedResellers}, order baru: ${insertedOrders}.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
