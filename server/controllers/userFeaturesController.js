import mongoose from "mongoose";
import Item from "../models/Item.js";
import Bookmark from "../models/Bookmark.js";
import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";
import { generateFindItAnswer } from "../services/assistantProvider.js";

const id = value => new mongoose.Types.ObjectId(value);
const isParticipant = (conversation, userId) => conversation.participants.some(p => String(p?._id || p) === String(userId));
const safeItem = query => query.select("-contactPhone -identifyingDetails").populate("owner", "name");

export async function dashboardSummary(req,res,next){
 try {
  const userId=req.user._id;
  const [total,lost,found,resolved,saved,unread,mine]=await Promise.all([
   Item.countDocuments({owner:userId}),Item.countDocuments({owner:userId,type:"lost",status:"open"}),
   Item.countDocuments({owner:userId,type:"found",status:"open"}),Item.countDocuments({owner:userId,status:"resolved"}),
   Bookmark.countDocuments({user:userId}),
   Message.countDocuments({sender:{$ne:userId},readBy:{$ne:userId},conversation:{$in:await Conversation.find({participants:userId}).distinct("_id")}}),
   Item.find({owner:userId}).sort({createdAt:-1}).limit(30).lean()
  ]);
  res.json({success:true,summary:{totalReports:total,activeLostReports:lost,activeFoundReports:found,resolvedReports:resolved,savedItems:saved,unreadMessages:unread},items:mine});
 }catch(e){next(e);}
}

export async function listSaved(req,res,next){
 try{
  const page=Math.max(1,Number(req.query.page)||1),limit=Math.min(30,Math.max(1,Number(req.query.limit)||12));
  const [rows,total]=await Promise.all([Bookmark.find({user:req.user._id}).sort({createdAt:-1}).skip((page-1)*limit).limit(limit).populate({path:"item",select:"-contactPhone -identifyingDetails",populate:{path:"owner",select:"name"}}).lean(),Bookmark.countDocuments({user:req.user._id})]);
  res.json({success:true,items:rows.filter(r=>r.item).map(r=>({...r.item,savedAt:r.createdAt})),pagination:{page,limit,total,pages:Math.ceil(total/limit)}});
 }catch(e){next(e);}
}
export async function saveItem(req,res,next){
 try{
  if(!mongoose.isValidObjectId(req.params.itemId))return res.status(404).json({success:false,message:"Report not found."});
  const item=await Item.findById(req.params.itemId).select("_id status");
  if(!item||item.status!=="open")return res.status(404).json({success:false,message:"This report is unavailable."});
  await Bookmark.updateOne({user:req.user._id,item:item._id},{$setOnInsert:{user:req.user._id,item:item._id}},{upsert:true});
  res.status(200).json({success:true,saved:true});
 }catch(e){if(e.code===11000)return res.json({success:true,saved:true});next(e);}
}
export async function unsaveItem(req,res,next){
 try{await Bookmark.deleteOne({user:req.user._id,item:req.params.itemId});res.json({success:true,saved:false});}catch(e){next(e);}
}
export async function savedIds(req,res,next){
 try{const rows=await Bookmark.find({user:req.user._id}).select("item").lean();res.json({success:true,ids:rows.map(x=>String(x.item))});}catch(e){next(e);}
}

export async function startConversation(req,res,next){
 try{
  if(!mongoose.isValidObjectId(req.params.itemId))return res.status(404).json({success:false,message:"Report not found."});
  const item=await Item.findById(req.params.itemId).select("_id owner status title");
  if(!item||item.status!=="open")return res.status(404).json({success:false,message:"This report is no longer open."});
  if(String(item.owner)===String(req.user._id))return res.status(400).json({success:false,message:"You cannot message yourself about your own report."});
  const participants=[item.owner,req.user._id].sort((a,b)=>String(a).localeCompare(String(b)));
  const conversationKey=String(item._id)+":"+participants.map(String).join(":");
  let conversation=await Conversation.findOne({conversationKey});
  if(!conversation)try{conversation=await Conversation.create({item:item._id,participants,conversationKey});}catch(e){if(e.code===11000)conversation=await Conversation.findOne({conversationKey});else throw e;}
  res.status(200).json({success:true,conversationId:conversation._id});
 }catch(e){next(e);}
}
export async function listConversations(req,res,next){
 try{
  const conversations=await Conversation.find({participants:req.user._id}).sort({lastMessageAt:-1}).populate("item","title type status imageUrl location").populate("participants","name").populate("lastMessage","body sender createdAt").lean();
  const rows=await Promise.all(conversations.map(async c=>({...c,unreadCount:await Message.countDocuments({conversation:c._id,sender:{$ne:req.user._id},readBy:{$ne:req.user._id}})})));
  res.json({success:true,conversations:rows});
 }catch(e){next(e);}
}
export async function getConversation(req,res,next){
 try{
  const conversation=await Conversation.findById(req.params.id).populate("item","title type status imageUrl location owner").populate("participants","name");
  if(!conversation||!isParticipant(conversation,req.user._id))return res.status(404).json({success:false,message:"Conversation not found."});
  await Message.updateMany({conversation:conversation._id,sender:{$ne:req.user._id},readBy:{$ne:req.user._id}},{$addToSet:{readBy:req.user._id}});
  const messages=await Message.find({conversation:conversation._id}).sort({createdAt:1}).limit(300).populate("sender","name").lean();
  res.json({success:true,conversation,messages});
 }catch(e){next(e);}
}
export async function sendMessage(req,res,next){
 try{
  const body=typeof req.body.body==="string"?req.body.body.trim():"";
  if(body.length<1||body.length>2000)return res.status(400).json({success:false,message:"Message must contain 1–2000 characters."});
  const conversation=await Conversation.findById(req.params.id);
  if(!conversation||!isParticipant(conversation,req.user._id))return res.status(404).json({success:false,message:"Conversation not found."});
  if(conversation.closed)return res.status(409).json({success:false,message:"This conversation is closed."});
  const item=await Item.findById(conversation.item).select("status");
  if(!item||item.status!=="open")return res.status(409).json({success:false,message:"This report is closed. New messages are disabled."});
  const message=await Message.create({conversation:conversation._id,sender:req.user._id,body,readBy:[req.user._id]});
  conversation.lastMessage=message._id;conversation.lastMessageAt=message.createdAt;await conversation.save();
  await message.populate("sender","name");
  res.status(201).json({success:true,message});
 }catch(e){next(e);}
}

const categories=["Electronics","Bags & Wallets","Documents","Keys","Clothing","Jewellery","Accessories","Pets","Books & Stationery","Other"];
export async function parseNaturalSearch(req,res){
 const raw=typeof req.body.query==="string"?req.body.query.trim().slice(0,300):"";
 if(raw.length<3)return res.status(400).json({success:false,message:"Enter a little more detail to interpret your search."});
 const q=raw.toLowerCase();const filters={q:raw,type:"all",category:"All categories",location:"",dateFrom:"",dateTo:"",radius:""};
 if(/\b(found|available|someone found)\b/.test(q))filters.type="found";
 else if(/\b(lost|missing|misplaced|i lost)\b/.test(q))filters.type="lost";
 const categoryMatchers=[[/\b(phone|mobile|laptop|computer|tablet|charger|headphone|earbuds)\b/,"Electronics"],[/\b(wallet|purse|bag|backpack)\b/,"Bags & Wallets"],[/\b(document|id card|aadhar|passport|license|certificate)\b/,"Documents"],[/\b(key|keys|keychain)\b/,"Keys"],[/\b(shirt|jacket|clothes|clothing|coat)\b/,"Clothing"],[/\b(ring|jewellery|jewelry|chain)\b/,"Jewellery"],[/\b(watch|glasses|accessory)\b/,"Accessories"],[/\b(pet|dog|cat)\b/,"Pets"],[/\b(book|notebook|stationery)\b/,"Books & Stationery"]];
 for(const [pattern,category] of categoryMatchers)if(pattern.test(q)){filters.category=category;break;}
 const radius=q.match(/\b(\d+(?:\.\d+)?)\s*km\b/);if(radius&&[1,5,10,25,50,100].includes(Number(radius[1])))filters.radius=radius[1];
 const days=q.match(/\b(yesterday|today|last week|last month)\b/);if(days){const end=new Date();if(days[1]==="yesterday"){end.setDate(end.getDate()-1);filters.dateFrom=end.toISOString().slice(0,10);filters.dateTo=filters.dateFrom;}else if(days[1]==="today"){filters.dateFrom=end.toISOString().slice(0,10);filters.dateTo=filters.dateFrom;}else{end.setDate(end.getDate()-(days[1]==="last week"?7:30));filters.dateFrom=end.toISOString().slice(0,10);}}
 const stop=/\b(i|lost|found|a|an|the|my|near|at|in|on|yesterday|today|last week|last month|within|show|me|find|search|for|km|radius|please|someone|around)\b/gi;
 const locationMatch=raw.match(/\b(?:near|at|in|around)\s+([a-z][a-z\s,]{2,50}?)(?=\s+(?:yesterday|today|within|last week|last month)|$)/i);
 if(locationMatch)filters.location=locationMatch[1].replace(/\b(railway station|station|airport|college|market|mall)\b/i,m=>m);
 const keyword=raw.replace(stop," ").replace(/\s+/g," ").trim();
 if(keyword.length>=2)filters.q=keyword;
 res.json({success:true,interpreted:filters,needsLocationSelection:Boolean(filters.radius&&!filters.location),message:"Review the interpreted filters before searching. Location radius requires selecting a suggested place."});
}

export async function assistantReply(req,res,next){
 try{
  const message=typeof req.body.message==="string"?req.body.message.trim().slice(0,1000):"";
  if(message.length<2)return res.status(400).json({success:false,message:"Please enter a question."});
  const q=message.toLowerCase();let answer="";let suggestionsEnabled=true;
  if(/^(hi|hello|hey|good morning|good afternoon|good evening|greetings)(\\s|[!.?,]|$)/i.test(q)){answer="Hello! Welcome to FindIt. How can I help you today? You can ask me about lost and found reports, searching, saved items or messaging.";suggestionsEnabled=false;}
  else if(/\\b(thank you|thanks|thank u|thx|many thanks)\\b/i.test(q)){answer="You’re very welcome! I’m happy to help. Let me know if you need anything else with FindIt.";suggestionsEnabled=false;}
  else if(/(report|post|create).*(lost|found)|(lost|found).*(report|item)/.test(q))answer="To publish a report, sign in, choose Report Lost or Report Found, then add a clear title, category, description, event date and location. Add a photo if available. Your report is saved to your account and can be managed from My Dashboard.";
  else if(/claim|prove|owner|ownership|handover/.test(q))answer="For a safe handover, ask the claimant to describe a non-public identifying detail that only the true owner would know. Meet in a public, well-lit place, bring someone you trust when possible, and do not publish serial numbers, passwords, full ID details or private contact information in a public report.";
  else if(/search|filter|category|near|location/.test(q))answer="Open Browse to search reports by keywords, Lost/Found type, category, date and location. For distance-based results, select a suggested location so FindIt can use its verified coordinates, then choose a radius. You can adjust filters before applying them.";
  else if(/message|contact|chat|inbox/.test(q))answer="Open an available report and choose Message Reporter. You can then continue in your protected inbox. FindIt does not display private phone numbers or email addresses publicly.";
  else if(/saved|bookmark/.test(q))answer="Use the bookmark control on a report card or report details page to save it. Your Saved Items are private to your account and available from your dashboard.";
  else if(/status|resolved|close/.test(q))answer="You can update the status of your own report from My Dashboard. Mark it resolved when the item is no longer being searched for or has been returned.";
  else {answer="Sorry, I couldn’t find a matching answer. I can help with FindIt features such as reporting lost or found items, searching reports, saved items, messaging and safe handovers. Please ask me about one of these topics.";suggestionsEnabled=false;}
  const recent=await Item.find({status:"open"}).select("title type category location createdAt").sort({createdAt:-1}).limit(3).lean();
  const aiAnswer=suggestionsEnabled?await generateFindItAnswer({message,recentReports:recent.map(x=>({title:x.title,type:x.type,category:x.category,location:x.location}))}):null;
  if(aiAnswer)answer=aiAnswer;
  res.json({success:true,answer,suggestions:suggestionsEnabled?recent.map(x=>({title:x.title,type:x.type,category:x.category,location:x.location})):[]});
 }catch(e){next(e);}
}
