import { createContext, useContext } from "react";
export const UI = createContext(null);
export const useUI = () => useContext(UI);
const lines = `
app|मशीन खाता|Machine Khata|Machine Ledger
home|होम|Home|Home
contractors|ठेकेदार|Thekedar|Contractors
labours|मज़दूर|Labour|Labour
savings|बचत|Bachat|Savings
messages|संदेश|Sandesh|Messages
language|भाषा|Bhasha|Language
lock|लॉक करें|Lock karein|Lock
login|पिन डालें|PIN daalein|Enter PIN
unlock|खाता खोलने के लिए 4 अंक डालें|Khata kholne ke liye 4 ank daalein|Enter four digits to open your ledger
erase|मिटाएँ|Mitaayein|Backspace
badPin|गलत पिन। फिर कोशिश करें।|Galat PIN. Phir koshish karein.|Incorrect PIN. Try again.
slow|थोड़ी देर बाद कोशिश करें।|Thodi der baad phir koshish karein.|Wait a few minutes before trying again.
needNet|साइन इन के लिए इंटरनेट चाहिए।|Login ke liye internet chahiye.|Connect to the internet to sign in.
renew|सत्र खत्म हुआ। फिर पिन डालें।|Dobara PIN daalein.|Session expired. Enter your PIN again.
loading|खुल रहा है…|Khul raha hai…|Opening…
offline|ऑफ़लाइन मोड|Offline Mode|Offline Mode
syncing|सिंक हो रहा है…|Syncing...|Syncing...
online|ऑनलाइन (सिंक हुआ)|Online (Synced)|Online (Synced)
pending|सिंक बाकी|Sync baaki|Pending sync
retry|फिर कोशिश करें|Phir koshish karein|Retry
error|सिंक नहीं हुआ। डेटा यहाँ सुरक्षित है।|Sync nahi hua. Data yahan saved hai.|Sync failed. Changes are saved here.
storage|सेव नहीं हुआ। फ़ोन की जगह जाँचें।|Save nahi hua. Storage check karein.|Save failed. Check device storage.
newJob|नई बुकिंग|Nayi booking|New booking
next|अगला काम|Agla kaam|Next job
availableNow|मशीन खाली है|Machine khaali hai|Machine available
emptyJob|अभी कोई बुकिंग नहीं है|Abhi koi booking nahi hai|No upcoming bookings
calendar|काम का कैलेंडर|Kaam ka calendar|Work calendar
today|आज|Aaj|Today
prev|पिछला महीना|Pichhla mahina|Previous month
forward|अगला महीना|Agla mahina|Next month
week|रवि सोम मंगल बुध गुरु शुक्र शनि|Rav Som Man Bud Gur Shu Sha|Sun Mon Tue Wed Thu Fri Sat
BOOKED|बुक है|Book hai|Booked
COMPLETED|पूरा हुआ|Poora hua|Completed
CANCELLED|रद्द|Radd|Cancelled
finish|काम पूरा हुआ|Kaam poora hua|Complete job
cancelJob|बुकिंग रद्द करें|Booking radd karein|Cancel booking
reopen|फिर बुक करें|Phir book karein|Rebook
emptyDay|इस दिन कोई काम नहीं है|Is din koi kaam nahi hai|No jobs on this date
monthJobs|इस महीने काम|Mahine ke kaam|Jobs this month
presentToday|आज हाज़िर|Aaj haazir|Present today
monthSavings|महीने की बचत|Mahine ki bachat|Monthly savings
yearSavings|साल की बचत|Saal ki bachat|Yearly savings
month|महीना|Mahina|Month
year|साल|Saal|Year
addSaving|बचत जोड़ें|Bachat jodein|Add savings
noSavings|इस महीने की बचत अभी नहीं जोड़ी है।|Is mahine koi bachat nahi hai.|No savings recorded this month.
add|जोड़ें|Jodein|Add
addContractor|ठेकेदार जोड़ें|Thekedar jodein|Add contractor
addLabour|मज़दूर जोड़ें|Labour jodein|Add worker
pick|ठेकेदार चुनें|Thekedar chunein|Select a contractor
name|नाम|Naam|Name
phone|मोबाइल नंबर|Mobile number|Mobile number
site|जगह|Jagah|Site
note|नोट|Note|Note
date|तारीख|Tareekh|Date
paidAt|तारीख और समय|Tareekh aur samay|Date and time
rate|दिहाड़ी (₹)|Dihaadi (₹)|Daily wage (₹)
rent|किराया (₹)|Kiraya (₹)|Rent (₹)
amount|रकम (₹)|Rakam (₹)|Amount (₹)
hasWhatsApp|इस नंबर पर WhatsApp है|Is number par WhatsApp hai|Uses WhatsApp
edit|बदलें|Badlein|Edit
delete|हटाएँ|Hataayein|Delete
confirm|यह नंबर हमेशा के लिए हटाएँ?|Yeh number hamesha ke liye hataayein?|Permanently delete this contact?
call|कॉल करें|Call karein|Call
search|नाम या नंबर खोजें|Naam ya number khojein|Search name or number
empty|कोई नाम नहीं मिला|Koi naam nahi mila|No contacts found
save|सेव करें|Save karein|Save
saved|सेव हो गया|Save ho gaya|Saved
close|बंद करें|Band karein|Close
voice|हिंदी में बोलें|Hindi mein bolein|Speak in Hindi
micError|माइक नहीं चला। अनुमति और इंटरनेट जाँचें या लिखें।|Mic nahi chala. Permission aur net check karein ya type karein.|Check microphone access and connection, or type instead.
attendance|हाज़िरी|Haazri|Attendance
allPresent|सब प्रेज़ेंट करो|Sab Present Karo|Mark all present
days|दिन हाज़िर|Din haazir|Days present
due|बाकी|Baaki|Balance
earned|मज़दूरी|Mazdoori|Earned
paid|दिया|Diya|Paid
pay|पैसा दें|Paisa dein|Record payment
history|हिसाब देखें|Hisaab dekhein|View ledger
custom|अन्य|Aur|Custom
payments|भुगतान|Bhugtaan|Payments
none|अभी कोई एंट्री नहीं|Koi entry nahi|No entries yet
onlyC|सिर्फ़ ठेकेदार|Sirf Thekedar|Contractors only
onlyL|सिर्फ़ मज़दूर|Sirf Labour|Labour only
all|सबको|Sabko|Everyone
send|सबको भेजो|Sabko Bhejo|Send to all
compose|संदेश लिखें|Sandesh likhein|Write a message
placeholder|हर किसी का नाम लगाने के लिए {Name} लिखें|Naam ke liye {Name} likhein|Use {Name} to insert each name
queued|नेट आने पर भेजेंगे|Net aane par bhejenge|Will send when online
reports|डिलीवरी रिपोर्ट|Delivery report|Delivery reports
diwali|दीवाली|Diwali|Diwali
chhath|छठ पूजा|Chhath Puja|Chhath Puja
holi|होली|Holi|Holi
eid|ईद|Eid|Eid
available|खाली मशीन अलर्ट|Khaali Machine Alert|Machine available
MOCK|डेमो · नहीं भेजा|Demo · nahi bheja|Mock · not sent
SENDING|भेज रहे हैं|Bhej rahe hain|Sending
QUEUED|कतार में|Line mein|Queued
ACCEPTED|कंपनी को मिला|Provider ko mila|Accepted
DELIVERED|पहुँच गया|Pahunch gaya|Delivered
SENT|भेजा|Bheja|Sent
READ|पढ़ा|Padha|Read
FAILED|विफल|Nahi gaya|Failed
UNKNOWN|पुष्टि बाकी|Pushti baaki|Unconfirmed
`;
const dictionary = Object.fromEntries(
  lines
    .trim()
    .split("\n")
    .map((row) => {
      const [key, ...values] = row.split("|");
      return [key, values];
    }),
);
export const translator = (lang) => (key) => dictionary[key]?.[lang] ?? key;
export const dateText = (
  date,
  lang,
  opts = { day: "numeric", month: "short", year: "numeric" },
) =>
  new Date(date + "T12:00:00").toLocaleDateString(
    lang === 0 ? "hi-IN" : "en-IN",
    opts,
  );
