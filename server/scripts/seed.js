import dotenv from 'dotenv';
dotenv.config();
import mongoose from 'mongoose';
import { connectDB, disconnectDB } from '../config/db.js';
import User from '../models/User.js';
import MenuItem from '../models/MenuItem.js';
import Order from '../models/Order.js';
import WalletTransaction from '../models/WalletTransaction.js';
import { passesHardFilter, rankMeals } from '../algorithms/dietRecommender.js';

if(process.env.NODE_ENV==='production' && !process.argv.includes('--force-prod')){ console.error('Refusing to seed in production without --force-prod'); process.exit(1); }
if(process.env.NODE_ENV==='production' && (!process.env.DEMO_SEED_PASSWORD || !process.env.DEMO_SEED_PIN)){ console.error('Production seed requires DEMO_SEED_PASSWORD and DEMO_SEED_PIN env vars'); process.exit(1); }
const PW=process.env.DEMO_SEED_PASSWORD||'password123';
const PIN=process.env.DEMO_SEED_PIN||'1234';
let passed=0,total=0;
function check(name,cond){ total++; if(cond){passed++;console.log('✅',name);}else console.log('❌',name); }

await connectDB();
await Promise.all([User.deleteMany({}),MenuItem.deleteMany({}),Order.deleteMany({}),WalletTransaction.deleteMany({})]);

const doctor=await User.create({name:'Dr. Anisha Sharma',role:'doctor',loginIdentifier:'DOC-101',staffId:'DOC-101',email:'doctor@medibite.local',specialization:'Internal Medicine',password:PW,walletBalance:1500,wardNode:'DOCTOR_CABIN_1',recoveryPin:'123456'});
const kitchen=await User.create({name:'Kitchen Team',role:'kitchen',loginIdentifier:'KIT-01',staffId:'KIT-01',password:PW,walletBalance:0,wardNode:'KITCHEN',recoveryPin:'123456'});
const admin=await User.create({name:'Canteen Admin',role:'admin',loginIdentifier:'ADM-01',staffId:'ADM-01',password:PW,walletBalance:0,wardNode:'COUNTER_PICKUP',recoveryPin:'123456'});
const diabeticDiet={dietType:'Diabetic / Low-Sugar',restrictions:['high_sugar','fried'],forbiddenAllergens:['peanuts'],allowedTextures:['soft','regular'],maxSugar:6,maxSodium:600,maxCalories:600,targetVector:{calories:400,protein:28,sugar:3,sodium:350}};
const postOpDiet={dietType:'Liquid / Soft Post-Op',restrictions:['fried','spicy'],forbiddenAllergens:[],allowedTextures:['liquid','soft'],maxSugar:20,maxSodium:800,maxCalories:500,targetVector:{calories:250,protein:15,sugar:5,sodium:300}};
const ramesh=await User.create({name:'Ramesh Kumar',role:'patient',loginIdentifier:'ADM-2026-01',admissionId:'ADM-2026-01',password:PIN,walletBalance:2000,wardNode:'WARD_B',bedLabel:'Bed 12',isMedicationScheduledMeal:true,assignedDoctorId:doctor._id,registeredByDoctorId:doctor._id,dietProfile:diabeticDiet,recoveryPin:'123456'});
const sita=await User.create({name:'Sita Devi',role:'patient',loginIdentifier:'ADM-2026-02',admissionId:'ADM-2026-02',password:PIN,walletBalance:1200,wardNode:'ICU_WING',bedLabel:'ICU-04',assignedDoctorId:doctor._id,registeredByDoctorId:doctor._id,dietProfile:postOpDiet,recoveryPin:'123456'});

const menuData=[
 {name:'Steamed Khichdi',description:'Soft rice-lentil khichdi, diabetic friendly',category:'Therapeutic / Diet',price:180,prepTimeMins:12,stockCount:40,texture:'soft',nutritionVector:{calories:380,protein:30,sugar:2,sodium:280},tags:['diabetic_friendly','low_sodium','nepali'],allergens:[],imageUrl:'https://b.zmtcdn.com/data/dish_photos/419/641cc4bd879b8f2c6f3d8dd594b76419.jpeg'},
 {name:'Dal Bhat Tarkari Thali',description:'Nepali thali: dal, bhat, tarkari, achar, papad',category:'Nepali Thali',price:250,prepTimeMins:15,stockCount:40,texture:'regular',nutritionVector:{calories:650,protein:24,sugar:4,sodium:520},tags:['nepali','balanced'],allergens:[],imageUrl:'https://chicknnest.nbg1.your-objectstorage.com/dishroute.com/images/recipes/nepali-dal-bhat/hero.jpg'},
 {name:'Steamed Mo:Mo (10 pc)',description:'Steamed Nepali dumplings with tomato achar',category:'Nepali Snacks',price:180,prepTimeMins:12,stockCount:50,texture:'soft',nutritionVector:{calories:420,protein:18,sugar:3,sodium:480},tags:['nepali','steamed'],allergens:['gluten'],imageUrl:'https://www.mspinaq.com/_next/image?url=https%3A%2F%2Fpub-49788b1c90cf4c5cba4f243da1ce1f9e.r2.dev%2Fuploads%2Frecipes%2Fnepalese-chicken-momo-with-spicy-tomato-achar-sauce.webp&w=828&q=65'},
 {name:'Gundruk ko Jhol',description:'Fermented leafy-green soup, light and tangy',category:'Therapeutic / Diet',price:120,prepTimeMins:8,stockCount:35,texture:'liquid',nutritionVector:{calories:160,protein:8,sugar:2,sodium:320},tags:['nepali','low_sodium'],allergens:[],imageUrl:'https://theworldonaplate.co.uk/img/dishes/nepal/nepalese-gundruk-ko-jhol.webp'},
 {name:'Sel Roti',description:'Traditional ring-shaped rice bread (2 pc)',category:'Nepali Snacks',price:100,prepTimeMins:6,stockCount:60,texture:'regular',nutritionVector:{calories:380,protein:5,sugar:22,sodium:140},tags:['high_sugar','fried','nepali'],allergens:[],imageUrl:'https://cdn.tasteatlas.com/images/dishes/9b16317d2d8e4dfeb20e1d0e20497cf5.jpg?m=facebook'},
 {name:'Veg Thukpa',description:'Himalayan noodle soup with vegetables',category:'Nepali Main',price:200,prepTimeMins:14,stockCount:30,texture:'regular',nutritionVector:{calories:480,protein:16,sugar:5,sodium:640},tags:['nepali','spicy'],allergens:['gluten'],imageUrl:'https://www.funfoodfrolic.com/wp-content/uploads/2024/07/thukpa-Blog.jpg'},
 {name:'Chicken Chowmein',description:'Nepali-style stir-fried noodles with chicken',category:'Nepali Main',price:220,prepTimeMins:14,stockCount:30,texture:'regular',nutritionVector:{calories:540,protein:22,sugar:7,sodium:920},tags:['fried','spicy','nepali'],allergens:['gluten'],imageUrl:'https://b.zmtcdn.com/data/dish_photos/017/c7ff6074feabd8f33a072e1522113017.jpg'},
 {name:'Juju Dhau',description:'Bhaktapur king yogurt in clay pot',category:'Dessert',price:130,prepTimeMins:3,stockCount:40,texture:'soft',nutritionVector:{calories:260,protein:9,sugar:28,sodium:120},tags:['high_sugar','nepali'],allergens:['dairy'],imageUrl:'https://v3b.fal.media/files/b/0a94014a/2MB-uj3bdOd0qMyHwHEWu_bR2jS21P.png'},
 {name:'Masala Chiya',description:'Nepali spiced milk tea',category:'Drinks',price:60,prepTimeMins:4,stockCount:80,texture:'liquid',nutritionVector:{calories:120,protein:3,sugar:14,sodium:60},tags:['nepali'],allergens:['dairy'],imageUrl:'https://deih43ym53wif.cloudfront.net/nepal-tea-shutterstock_238362388_834cee342a.jpeg'},
 {name:'Oats Porridge',description:'Warm oats porridge with milk',category:'Breakfast',price:120,prepTimeMins:8,stockCount:35,texture:'soft',nutritionVector:{calories:310,protein:14,sugar:5,sodium:180},tags:['high_protein'],allergens:['dairy'],imageUrl:'https://www.herkkusuut.com/app/uploads/2025/06/Kuva.-5.jpg'}
];
const menu=await MenuItem.insertMany(menuData);
const khichdi=menu[0], jamun=menu[4];

// Historical multi-item orders so Apriori can learn diet-safe pairings
const byName=Object.fromEntries(menu.map(m=>[m.name,m]));
const combos=[
 ['Steamed Khichdi','Oats Porridge'],['Steamed Khichdi','Oats Porridge'],
 ['Steamed Khichdi','Oats Porridge'],['Steamed Khichdi','Oats Porridge'],
 ['Steamed Khichdi','Steamed Mo:Mo (10 pc)'],['Steamed Khichdi','Steamed Mo:Mo (10 pc)'],
 ['Steamed Khichdi','Steamed Mo:Mo (10 pc)'],
 ['Dal Bhat Tarkari Thali','Steamed Mo:Mo (10 pc)'],['Dal Bhat Tarkari Thali','Oats Porridge'],
 ['Dal Bhat Tarkari Thali','Masala Chiya'],['Veg Thukpa','Masala Chiya'],['Chicken Chowmein','Masala Chiya'],
];
for(let i=0;i<combos.length;i++){
  const items=combos[i].map(n=>{const m=byName[n];return{menuItemId:m._id,name:m.name,quantity:1,unitPrice:m.price,prepTimeMins:m.prepTimeMins};});
  await Order.create({ticketNumber:'MB-HIST-'+String(i+1).padStart(3,'0'),userId:ramesh._id,customerRole:'patient',
    orderType:'delivery',destinationNode:'WARD_B',bedLabel:'Bed 12',items,
    totalAmount:items.reduce((a,x)=>a+x.unitPrice,0),roleUrgencyWeight:20,
    maxPrepTimeMins:Math.max(...items.map(x=>x.prepTimeMins)),initialPriorityScore:30,
    dietWarningBadge:'STRICT LOW SUGAR',status:'Completed',completedAt:new Date(Date.now()-(i+1)*86400000)});
}

// Genesis wallet entries (balance already set on user)
for(const [user,amount] of [[doctor,1500],[ramesh,2000],[sita,1200]]){
  await WalletTransaction.recordTransaction({userId:user._id,type:'topup',amount,balanceAfter:amount,paymentChannel:'seed_genesis',remarks:'Genesis balance'});
}
// 1 debit test: Ramesh 2000 -> 1820 (khichdi 180) — then restore balance note in README; keep debit to match spec appendix
const debited=await User.atomicDebitWallet(ramesh._id,180,null);
await WalletTransaction.recordTransaction({userId:ramesh._id,type:'debit',amount:180,balanceAfter:debited.walletBalance,paymentChannel:'wallet_checkout',remarks:'Seed debit test — Steamed Khichdi'});

// 13-point verification
check('5 users seeded',(await User.countDocuments())===5);
check('10 Nepali menu items seeded',(await MenuItem.countDocuments())===10);
check('Doctor DOC-101 exists',Boolean(await User.findByLoginIdentifier('DOC-101')));
check('Diabetic patient exists with maxSugar 6',ramesh.dietProfile.maxSugar===6);
check('Sel Roti locked for diabetic',passesHardFilter(diabeticDiet,jamun.toObject()).pass===false);
check('Khichdi passes hard filter',passesHardFilter(diabeticDiet,khichdi.toObject()).pass===true);
const ranked=rankMeals(diabeticDiet,menu.map(m=>m.toObject()));
check('Khichdi ranked #1 recommended',ranked.safe[0]?.item.name==='Steamed Khichdi');
check('Khichdi recommendation score >= 0.8',ranked.safe[0]?.score>=0.8);
check('Ramesh balance 1820 after debit test',debited.walletBalance===1820);
const chain=await WalletTransaction.verifyUserChain(ramesh._id);
check('Ramesh wallet hash chain valid',chain.valid===true);
check('Password hash not in toJSON',!('password' in ramesh.toJSON()));
check('Medication-scheduled flag set',ramesh.isMedicationScheduledMeal===true);
check('Post-op patient liquid/soft only',sita.dietProfile.allowedTextures.join(',')==='liquid,soft');

console.log(`\nSeed verification: ${passed}/${total} passed`);
if(process.env.NODE_ENV!=='production') console.log('Demo logins: DOC-101/'+PW+' | KIT-01/'+PW+' | ADM-01/'+PW+' | ADM-2026-01/'+PIN+' | ADM-2026-02/'+PIN);
await disconnectDB();
if(passed!==total) process.exit(1);
