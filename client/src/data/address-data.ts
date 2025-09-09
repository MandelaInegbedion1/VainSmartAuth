// Comprehensive worldwide address data for multi-step dropdown selection

export interface AddressOption {
  value: string;
  label: string;
}

export interface RegionData {
  [continent: string]: {
    [region: string]: {
      [country: string]: string[];
    };
  };
}

export const addressData: RegionData = {
  "Africa": {
    "North Africa": {
      "Egypt": ["Cairo", "Alexandria", "Giza", "Luxor", "Aswan", "Suez", "Port Said", "Mansoura", "Tanta", "Asyut", "Ismailia", "Faiyum", "Zagazig", "Damietta", "Minya", "Damanhur", "Beni Suef", "Hurghada", "Qena", "Sohag", "Shibin El Kom", "Banha", "Kafr El Sheikh", "Arish", "Mallawi", "Bilbays", "Marsa Matruh", "Idfu", "Mit Ghamr", "Girga", "Akhmim", "Matay", "Desouk", "Abu Kabir", "Kafr El Dawwar", "Qus", "Maghagha", "Nag Hammadi", "Tahta", "Kom Ombo"],
      "Libya": ["Tripoli", "Benghazi", "Misrata", "Bayda", "Sabha", "Zawiya", "Ajdabiya", "Tobruk", "Sirte", "Gharyan"],
      "Tunisia": ["Tunis", "Sfax", "Sousse", "Kairouan", "Bizerte", "Gabès", "Ariana", "Gafsa", "Monastir", "Ben Arous"],
      "Algeria": ["Algiers", "Oran", "Constantine", "Annaba", "Blida", "Batna", "Djelfa", "Sétif", "Sidi Bel Abbès", "Biskra"],
      "Morocco": ["Casablanca", "Rabat", "Marrakech", "Fez", "Tangier", "Agadir", "Meknes", "Oujda", "Kenitra", "Tetouan"],
      "Sudan": ["Khartoum", "Omdurman", "Port Sudan", "Kassala", "Obeid", "Nyala", "Gedaref", "Kosti", "Wad Madani", "Atbara"]
    },
    "West Africa": {
      "Nigeria": ["Lagos", "Abuja", "Kano", "Ibadan", "Port Harcourt", "Benin City", "Maiduguri", "Zaria", "Aba", "Jos", "Ilorin", "Oyo", "Enugu", "Abeokuta", "Kaduna", "Ogbomoso", "Osogbo", "Ilesha", "Okene", "Calabar", "Uyo", "Onitsha", "Owerri", "Abakaliki", "Bauchi", "Akure", "Ikorodu", "Ikeja", "Warri", "Sapele", "Ondo", "Ife", "Iwo", "Offa", "Shagamu", "Auchi", "Lafia", "Makurdi", "Minna", "Yola", "Gombe", "Katsina", "Birnin Kebbi", "Sokoto", "Gashua", "Hadejia", "Azare", "Misau", "Potiskum", "Damaturu", "Mubi", "Yenagoa", "Lokoja", "Awka", "Nnewi", "Asaba", "Uromi", "Agbor", "Bida", "Kontagora", "Suleja", "Gboko", "Otukpo", "Jalingo", "Wukari", "Gusau", "Anka", "Funtua", "Malumfashi", "Kankia", "Daura", "Dutse", "Kazaure", "Hadejia", "Gumel", "Ringim", "Jahun"],
      "Ghana": ["Accra", "Kumasi", "Tamale", "Cape Coast", "Sekondi-Takoradi", "Tema", "Teshie", "Koforidua", "Sunyani", "Ho", "Ashaiman", "Madina", "Kasoa", "Obuasi", "Techiman", "Wa", "Bolgatanga", "Bawku", "Hohoe", "Kintampo", "Yendi", "Salaga", "Navrongo", "Kpandae", "Prestea", "Tarkwa", "Axim", "Aflao", "Elmina", "Winneba", "Ejura", "Mampong", "Berekum", "Goaso", "Sampa", "Wenchi", "Nkawkaw", "Mpraeso", "Jasikan", "Kpandu", "Anloga"],
      "Senegal": ["Dakar", "Touba", "Thiès", "Kaolack", "Saint-Louis", "Mbour", "Rufisque", "Ziguinchor", "Diourbel", "Louga"],
      "Mali": ["Bamako", "Sikasso", "Mopti", "Koutiala", "Kayes", "Ségou", "Gao", "Kati", "Tombouctou", "Markala"],
      "Burkina Faso": ["Ouagadougou", "Bobo-Dioulasso", "Koudougou", "Banfora", "Ouahigouya", "Pouytenga", "Kaya", "Tenkodogo", "Fada N'gourma", "Dori"],
      "Ivory Coast": ["Abidjan", "Bouaké", "Daloa", "Yamoussoukro", "San-Pédro", "Divo", "Korhogo", "Anyama", "Gagnoa", "Man"],
      "Guinea": ["Conakry", "Nzérékoré", "Kankan", "Kindia", "Labe", "Mamou", "Boke", "Siguiri", "Kouroussa", "Faranah"],
      "Benin": ["Cotonou", "Porto-Novo", "Parakou", "Djougou", "Bohicon", "Kandi", "Lokossa", "Ouidah", "Abomey", "Natitingou"],
      "Togo": ["Lomé", "Sokodé", "Kara", "Kpalimé", "Atakpamé", "Tsévié", "Aného", "Dapaong", "Bassar", "Mango"],
      "Sierra Leone": ["Freetown", "Bo", "Kenema", "Koidu", "Makeni", "Lunsar", "Port Loko", "Waterloo", "Kabala", "Kailahun"],
      "Liberia": ["Monrovia", "Gbarnga", "Kakata", "Bensonville", "Harper", "Voinjama", "Buchanan", "Zwedru", "New Kru Town", "Pleebo"],
      "Niger": ["Niamey", "Zinder", "Maradi", "Agadez", "Tahoua", "Dosso", "Arlit", "Tillabéri", "Birni N Konni", "Tessaoua"],
      "Mauritania": ["Nouakchott", "Nouadhibou", "Néma", "Kaédi", "Zouérat", "Rosso", "Atar", "Boghé", "Sélibaby", "Kiffa"],
      "Gambia": ["Banjul", "Serekunda", "Brikama", "Bakau", "Farafenni", "Lamin", "Sukuta", "Gunjur", "Basse Santa Su", "Soma"],
      "Guinea-Bissau": ["Bissau", "Gabú", "Bafatá", "Cacheu", "Bolama", "Bubaque", "Mansôa", "Canchungo", "Bissorã", "Fulacunda"],
      "Cape Verde": ["Praia", "Mindelo", "Santa Maria", "Assomada", "Porto Novo", "Espargos", "Ribeira Grande", "São Filipe", "Tarrafal", "Pedra Badejo"]
    },
    "East Africa": {
      "Kenya": ["Nairobi", "Mombasa", "Kisumu", "Nakuru", "Eldoret", "Kehancha", "Malindi", "Kitale", "Garissa", "Kakamega", "Thika", "Kiambu", "Machakos", "Nyeri", "Meru", "Kericho", "Naivasha", "Kitui", "Lamu", "Isiolo", "Marsabit", "Lodwar", "Kapenguria", "Homa Bay", "Migori", "Kisii", "Nyamira", "Bomet", "Sotik", "Bungoma", "Webuye", "Busia", "Siaya", "Vihiga", "Embu", "Mwingi", "Wajir", "Mandera", "Moyale", "Maralal"],
      "Tanzania": ["Dar es Salaam", "Dodoma", "Mwanza", "Arusha", "Mbeya", "Morogoro", "Tanga", "Kahama", "Tabora", "Kigoma"],
      "Ethiopia": ["Addis Ababa", "Dire Dawa", "Mekelle", "Gondar", "Hawassa", "Bahir Dar", "Dessie", "Jimma", "Jijiga", "Shashamane"],
      "Uganda": ["Kampala", "Gulu", "Lira", "Mbarara", "Jinja", "Bwizibwera", "Mbale", "Mukono", "Kasese", "Masaka"],
      "Rwanda": ["Kigali", "Butare", "Gitarama", "Musanze", "Gisenyi", "Byumba", "Cyangugu", "Kibungo", "Ruhengeri", "Kibuye"],
      "Burundi": ["Gitega", "Bujumbura", "Muyinga", "Ngozi", "Ruyigi", "Kayanza", "Muramvya", "Makamba", "Cibitoke", "Bururi"],
      "South Sudan": ["Juba", "Malakal", "Wau", "Bentiu", "Yei", "Bor", "Torit", "Yambio", "Kuacjok", "Aweil"],
      "Djibouti": ["Djibouti", "Ali Sabieh", "Dikhil", "Tadjourah", "Obock", "Arta", "Holhol", "Loyada", "Galafi", "Randa"],
      "Eritrea": ["Asmara", "Assab", "Massawa", "Keren", "Mendefera", "Barentu", "Adi Keih", "Adi Quala", "Dekemhare", "Akurdet"],
      "Somalia": ["Mogadishu", "Hargeisa", "Bosaso", "Galkayo", "Merca", "Jamame", "Borama", "Baidoa", "Garowe", "Kismayo"],
      "Madagascar": ["Antananarivo", "Toamasina", "Antsirabe", "Fianarantsoa", "Mahajanga", "Toliara", "Antsiranana", "Ambovombe", "Morondava", "Sambava"],
      "Mauritius": ["Port Louis", "Beau Bassin-Rose Hill", "Vacoas-Phoenix", "Curepipe", "Quatre Bornes", "Triolet", "Goodlands", "Centre de Flacq", "Mahebourg", "Saint Pierre"],
      "Seychelles": ["Victoria", "Anse Boileau", "Beau Vallon", "Cascade", "English River", "Takamaka", "Grand Anse Mahé", "Baie Lazare", "Anse Royale", "Mont Buxton"],
      "Comoros": ["Moroni", "Mutsamudu", "Fomboni", "Domoni", "Mitsoudjé", "Ouani", "Sima", "Foumbouni", "Tsémbéhou", "Adda-Douéni"]
    },
    "Central Africa": {
      "Democratic Republic of Congo": ["Kinshasa", "Lubumbashi", "Mbuji-Mayi", "Kisangani", "Masina", "Kananga", "Likasi", "Kolwezi", "Tshikapa", "Beni"],
      "Cameroon": ["Douala", "Yaoundé", "Bamenda", "Bafoussam", "Garoua", "Maroua", "Nkongsamba", "Kumba", "Edéa", "Loum"],
      "Central African Republic": ["Bangui", "Bimbo", "Berbérati", "Carnot", "Bambari", "Bouar", "Bossangoa", "Bria", "Bangassou", "Nola"],
      "Chad": ["N'Djamena", "Moundou", "Sarh", "Abéché", "Kelo", "Koumra", "Pala", "Am Timan", "Bongor", "Doba"],
      "Republic of Congo": ["Brazzaville", "Pointe-Noire", "Dolisie", "Nkayi", "Mossendjo", "Sibiti", "Owando", "Ouesso", "Madingou", "Gamboma"],
      "Gabon": ["Libreville", "Port-Gentil", "Franceville", "Oyem", "Moanda", "Mouila", "Lambaréné", "Tchibanga", "Koulamoutou", "Makokou"],
      "Equatorial Guinea": ["Malabo", "Bata", "Ebebiyin", "Aconibe", "Añisok", "Luba", "Evinayong", "Mongomo", "Mengomeyén", "Acurenam"],
      "São Tomé and Príncipe": ["São Tomé", "Príncipe", "Trindade", "Neves", "Santa Catarina", "Santana", "Guadalupe", "Ribeira Afonso", "Porto Alegre", "Lobata"]
    },
    "Southern Africa": {
      "South Africa": ["Cape Town", "Johannesburg", "Durban", "Pretoria", "Port Elizabeth", "Bloemfontein", "East London", "Nelspruit", "Polokwane", "Kimberley", "Pietermaritzburg", "Benoni", "Tembisa", "Vereeniging", "Wonderboom South", "Roodepoort", "Boksburg", "Klerksdorp", "Welkom", "Newcastle", "Krugersdorp", "Diepsloot", "Botshabelo", "Brakpan", "Witbank", "Oberholzer", "Germiston", "Springs", "Alberton", "Randfontein", "Westonaria", "Middelburg", "Vanderbijlpark", "Centurion", "Uitenhage", "Rustenburg", "Potchefstroom", "Carletonville", "Standerton", "Lichtenburg"],
      "Zimbabwe": ["Harare", "Bulawayo", "Chitungwiza", "Mutare", "Gweru", "Kwekwe", "Kadoma", "Masvingo", "Chinhoyi", "Norton"],
      "Botswana": ["Gaborone", "Francistown", "Molepolole", "Maun", "Serowe", "Selibe Phikwe", "Kanye", "Mochudi", "Mahalapye", "Palapye"],
      "Namibia": ["Windhoek", "Rundu", "Walvis Bay", "Oshakati", "Swakopmund", "Katima Mulilo", "Grootfontein", "Rehoboth", "Otjiwarongo", "Okahandja"],
      "Zambia": ["Lusaka", "Kitwe", "Ndola", "Kabwe", "Chingola", "Mufulira", "Luanshya", "Livingstone", "Kasama", "Chipata"],
      "Malawi": ["Lilongwe", "Blantyre", "Mzuzu", "Zomba", "Kasungu", "Mangochi", "Karonga", "Salima", "Balaka", "Dedza"],
      "Mozambique": ["Maputo", "Matola", "Beira", "Nampula", "Chimoio", "Nacala", "Quelimane", "Tete", "Xai-Xai", "Lichinga"],
      "Angola": ["Luanda", "Huambo", "Lobito", "Benguela", "Kuito", "Lubango", "Malanje", "Namibe", "Soyo", "Cabinda"],
      "Lesotho": ["Maseru", "Teyateyaneng", "Mafeteng", "Hlotse", "Mohales Hoek", "Maputsoe", "Qacha's Nek", "Quthing", "Butha-Buthe", "Mokhotlong"],
      "Eswatini": ["Mbabane", "Manzini", "Lobamba", "Siteki", "Malkerns", "Hluti", "Simunye", "Big Bend", "Mankayane", "Nhlangano"]
    }
  },
  "Asia": {
    "Southeast Asia": {
      "Indonesia": ["Jakarta", "Surabaya", "Bandung", "Medan", "Semarang", "Makassar", "Palembang", "Tangerang", "Depok", "Bandar Lampung"],
      "Philippines": ["Manila", "Quezon City", "Davao", "Cebu", "Zamboanga", "Antipolo", "Pasig", "Taguig", "Cagayan de Oro", "Parañaque"],
      "Thailand": ["Bangkok", "Chiang Mai", "Phuket", "Pattaya", "Hat Yai", "Nakhon Ratchasima", "Udon Thani", "Khon Kaen", "Nakhon Si Thammarat", "Chiang Rai"],
      "Malaysia": ["Kuala Lumpur", "George Town", "Ipoh", "Shah Alam", "Petaling Jaya", "Klang", "Johor Bahru", "Seremban", "Kuching", "Kota Kinabalu"],
      "Singapore": ["Singapore"],
      "Vietnam": ["Ho Chi Minh City", "Hanoi", "Da Nang", "Haiphong", "Bien Hoa", "Hue", "Nha Trang", "Can Tho", "Rach Gia", "Quy Nhon"],
      "Myanmar": ["Yangon", "Mandalay", "Naypyidaw", "Mawlamyine", "Bago", "Pathein", "Monywa", "Meiktila", "Myitkyina", "Lashio"],
      "Cambodia": ["Phnom Penh", "Siem Reap", "Battambang", "Sihanoukville", "Poipet", "Kampong Cham", "Pursat", "Kampong Speu", "Ta Khmau", "Kampong Chhnang"],
      "Laos": ["Vientiane", "Luang Prabang", "Savannakhet", "Pakse", "Thakhek", "Xam Neua", "Muang Xay", "Phonsavan", "Muang Pakbeng", "Attapeu"],
      "Brunei": ["Bandar Seri Begawan", "Kuala Belait", "Seria", "Tutong", "Bangar", "Muara", "Sukang", "Labi", "Lumapas", "Wasan"],
      "Timor-Leste": ["Dili", "Dare", "Baucau", "Maliana", "Suai", "Same", "Ainaro", "Maubisse", "Liquiça", "Aileu"]
    },
    "South Asia": {
      "India": ["Mumbai", "Delhi", "Bangalore", "Hyderabad", "Chennai", "Kolkata", "Pune", "Ahmedabad", "Jaipur", "Surat", "Lucknow", "Kanpur", "Nagpur", "Indore", "Thane", "Bhopal", "Visakhapatnam", "Patna", "Vadodara", "Ghaziabad", "Ludhiana", "Agra", "Nashik", "Faridabad", "Meerut", "Rajkot", "Kalyan-Dombivli", "Vasai-Virar", "Varanasi", "Srinagar", "Aurangabad", "Dhanbad", "Amritsar", "Navi Mumbai", "Allahabad", "Howrah", "Ranchi", "Gwalior", "Jabalpur", "Coimbatore", "Vijayawada", "Jodhpur", "Madurai", "Raipur", "Kota", "Chandigarh", "Guwahati", "Solapur", "Hubli-Dharwad", "Mysore"],
      "Pakistan": ["Karachi", "Lahore", "Faisalabad", "Rawalpindi", "Gujranwala", "Peshawar", "Multan", "Hyderabad", "Islamabad", "Quetta"],
      "Bangladesh": ["Dhaka", "Chittagong", "Sylhet", "Rajshahi", "Khulna", "Barisal", "Rangpur", "Comilla", "Narayanganj", "Gazipur"],
      "Sri Lanka": ["Colombo", "Kandy", "Galle", "Jaffna", "Negombo", "Anuradhapura", "Trincomalee", "Batticaloa", "Matara", "Badulla"],
      "Nepal": ["Kathmandu", "Pokhara", "Lalitpur", "Bharatpur", "Biratnagar", "Birgunj", "Dharan", "Hetauda", "Janakpur", "Butwal"],
      "Bhutan": ["Thimphu", "Phuntsholing", "Punakha", "Wangdue", "Samdrup Jongkhar", "Gelephu", "Mongar", "Trashigang", "Gasa", "Paro"],
      "Maldives": ["Malé", "Addu City", "Fuvahmulah", "Kulhudhuffushi", "Thinadhoo", "Ungoofaaru", "Naifaru", "Dhidhdhoo", "Maradhoo", "Gan"],
      "Afghanistan": ["Kabul", "Kandahar", "Herat", "Mazar-i-Sharif", "Kunduz", "Jalalabad", "Lashkar Gah", "Taloqan", "Puli Khumri", "Ghazni"]
    },
    "East Asia": {
      "China": ["Beijing", "Shanghai", "Guangzhou", "Shenzhen", "Tianjin", "Wuhan", "Dongguan", "Chengdu", "Nanjing", "Chongqing", "Shenyang", "Hangzhou", "Xi'an", "Harbin", "Suzhou", "Qingdao", "Dalian", "Zhengzhou", "Jinan", "Kunming", "Changchun", "Taiyuan", "Hefei", "Shijiazhuang", "Urumqi", "Foshan", "Changsha", "Nanchang", "Guiyang", "Ningbo", "Lanzhou", "Tangshan", "Zibo", "Weifang", "Baotou", "Xuzhou", "Yantai", "Huai'an", "Wenzhou", "Zhenjiang", "Liuzhou", "Luoyang", "Datong", "Handan", "Jining", "Wuxi", "Anshan", "Fushun", "Zhuhai", "Yinchuan"],
      "Japan": ["Tokyo", "Osaka", "Kyoto", "Yokohama", "Kobe", "Nagoya", "Sapporo", "Fukuoka", "Kawasaki", "Hiroshima"],
      "South Korea": ["Seoul", "Busan", "Incheon", "Daegu", "Daejeon", "Gwangju", "Suwon", "Ulsan", "Changwon", "Goyang"],
      "North Korea": ["Pyongyang", "Hamhung", "Chongjin", "Nampo", "Wonsan", "Sinuiju", "Tanchon", "Kaechon", "Kaesong", "Sariwon"],
      "Mongolia": ["Ulaanbaatar", "Erdenet", "Darkhan", "Choibalsan", "Murun", "Bayankhongor", "Khovd", "Uliastai", "Arvayheer", "Sainshand"],
      "Taiwan": ["Taipei", "Kaohsiung", "Taichung", "Tainan", "Taoyuan", "Hsinchu", "Keelung", "Chiayi", "Changhua", "Yunlin"],
      "Hong Kong": ["Hong Kong", "Kowloon", "Tsuen Wan", "Yuen Long", "Tuen Mun", "Tai Po", "Sha Tin", "Kwun Tong", "Wong Tai Sin", "Sham Shui Po"],
      "Macau": ["Macau", "Taipa", "Coloane", "Cotai"]
    },
    "Central Asia": {
      "Kazakhstan": ["Almaty", "Nur-Sultan", "Shymkent", "Aktobe", "Taraz", "Pavlodar", "Ust-Kamenogorsk", "Karaganda", "Semey", "Atyrau"],
      "Uzbekistan": ["Tashkent", "Samarkand", "Namangan", "Andijan", "Nukus", "Qarshi", "Fergana", "Jizzakh", "Urgench", "Gulistan"],
      "Turkmenistan": ["Ashgabat", "Türkmenabat", "Daşoguz", "Mary", "Balkanabat", "Bayramaly", "Türkmenbaşy", "Gökdepe", "Abadan", "Gazojak"],
      "Kyrgyzstan": ["Bishkek", "Osh", "Jalal-Abad", "Karakol", "Tokmok", "Uzgen", "Naryn", "Talas", "Batken", "Kerben"],
      "Tajikistan": ["Dushanbe", "Khujand", "Kulob", "Qurghonteppa", "Istaravshan", "Konibodom", "Vahdat", "Panjakent", "Isfara", "Rudaki"]
    },
    "Western Asia": {
      "Turkey": ["Istanbul", "Ankara", "Izmir", "Bursa", "Adana", "Gaziantep", "Konya", "Antalya", "Kayseri", "Mersin"],
      "Iran": ["Tehran", "Mashhad", "Isfahan", "Shiraz", "Tabriz", "Ahvaz", "Qom", "Kermanshah", "Urmia", "Rasht"],
      "Iraq": ["Baghdad", "Basra", "Mosul", "Erbil", "Sulaymaniyah", "Najaf", "Karbala", "Nasiriyah", "Ramadi", "Fallujah"],
      "Syria": ["Damascus", "Aleppo", "Homs", "Latakia", "Hama", "Deir ez-Zor", "Raqqa", "Daraa", "Al-Hasakah", "Qamishli"],
      "Saudi Arabia": ["Riyadh", "Jeddah", "Mecca", "Medina", "Dammam", "Khobar", "Tabuk", "Abha", "Khamis Mushait", "Najran"],
      "Israel": ["Jerusalem", "Tel Aviv", "Haifa", "Ashdod", "Rishon LeZion", "Petah Tikva", "Beersheba", "Netanya", "Holon", "Bnei Brak"],
      "Jordan": ["Amman", "Zarqa", "Irbid", "Russeifa", "Wadi as-Sir", "Aqaba", "Madaba", "As-Salt", "Mafraq", "Jerash"],
      "Lebanon": ["Beirut", "Tripoli", "Sidon", "Tyre", "Nabatieh", "Jounieh", "Zahle", "Baalbek", "Byblos", "Aley"],
      "United Arab Emirates": ["Dubai", "Abu Dhabi", "Sharjah", "Al Ain", "Ajman", "Ras Al Khaimah", "Fujairah", "Umm Al Quwain", "Khor Fakkan", "Dibba Al-Fujairah"],
      "Kuwait": ["Kuwait City", "Hawalli", "As Salimiyah", "Sabah as Salim", "Al Farwaniyah", "Al Ahmadi", "Ar Riqqah", "Ar Rumaythiyah", "Al Fahahil", "Bayan"],
      "Qatar": ["Doha", "Al Rayyan", "Al Wakrah", "Al Khor", "Dukhan", "Umm Salal", "Al Shamal", "Mesaieed", "Al Thakhira", "Al Shahaniya"],
      "Bahrain": ["Manama", "Riffa", "Muharraq", "Hamad Town", "A'ali", "Isa Town", "Sitra", "Budaiya", "Jidhafs", "Al-Malikiyah"],
      "Oman": ["Muscat", "Seeb", "Salalah", "Bawshar", "Sohar", "As Suwayq", "Ibri", "Saham", "Barka", "Rustaq"],
      "Yemen": ["Sanaa", "Aden", "Taiz", "Hodeidah", "Ibb", "Dhamar", "Mukalla", "Hajjah", "Amran", "Saada"],
      "Georgia": ["Tbilisi", "Kutaisi", "Batumi", "Rustavi", "Zugdidi", "Gori", "Poti", "Kobuleti", "Khashuri", "Samtredia"],
      "Armenia": ["Yerevan", "Gyumri", "Vanadzor", "Vagharshapat", "Hrazdan", "Abovyan", "Kapan", "Armavir", "Artashat", "Goris"],
      "Azerbaijan": ["Baku", "Ganja", "Sumgayit", "Lankaran", "Mingachevir", "Shirvan", "Nakhchivan", "Shaki", "Yevlakh", "Khachmaz"],
      "Cyprus": ["Nicosia", "Limassol", "Larnaca", "Famagusta", "Paphos", "Kyrenia", "Protaras", "Ayia Napa", "Polis", "Paralimni"]
    }
  },
  "Europe": {
    "Western Europe": {
      "United Kingdom": ["London", "Manchester", "Birmingham", "Liverpool", "Leeds", "Sheffield", "Bristol", "Glasgow", "Leicester", "Edinburgh", "Bradford", "Cardiff", "Belfast", "Stoke-on-Trent", "Wolverhampton", "Plymouth", "Derby", "Southampton", "Swansea", "Salford", "Aberdeen", "Westminster", "Portsmouth", "York", "Peterborough", "Dundee", "Lancaster", "Oxford", "Newport", "Preston", "St Albans", "Norwich", "Chester", "Cambridge", "Salisbury", "Exeter", "Gloucester", "Lisburn", "Chichester", "Winchester", "Londonderry", "Carlisle", "Worcester", "Bath", "Durham", "Lincoln", "Hereford", "Armagh", "Bangor", "Truro"],
      "France": ["Paris", "Lyon", "Marseille", "Toulouse", "Nice", "Nantes", "Strasbourg", "Montpellier", "Bordeaux", "Lille", "Rennes", "Reims", "Le Havre", "Saint-Étienne", "Toulon", "Grenoble", "Dijon", "Angers", "Nimes", "Villeurbanne", "Saint-Denis", "Le Mans", "Aix-en-Provence", "Clermont-Ferrand", "Brest", "Limoges", "Tours", "Amiens", "Perpignan", "Metz", "Besançon", "Boulogne-Billancourt", "Orléans", "Mulhouse", "Rouen", "Saint-Denis", "Argenteuil", "Caen", "Nancy", "Tourcoing", "Roubaix", "Nanterre", "Avignon", "Vitry-sur-Seine", "Créteil", "Dunkirk", "Poitiers", "Asnières-sur-Seine", "Versailles", "Courbevoie"],
      "Germany": ["Berlin", "Munich", "Hamburg", "Cologne", "Frankfurt", "Stuttgart", "Düsseldorf", "Dortmund", "Essen", "Leipzig", "Bremen", "Dresden", "Hanover", "Nuremberg", "Duisburg", "Bochum", "Wuppertal", "Bonn", "Bielefeld", "Halle", "Mannheim", "Karlsruhe", "Münster", "Wiesbaden", "Augsburg", "Aachen", "Mönchengladbach", "Gelsenkirchen", "Braunschweig", "Chemnitz", "Kiel", "Krefeld", "Magdeburg", "Freiburg", "Oberhausen", "Mainz", "Lübeck", "Erfurt", "Rostock", "Kassel", "Hagen", "Potsdam", "Saarbrücken", "Hamm", "Mülheim", "Ludwigshafen", "Leverkusen", "Oldenburg", "Osnabrück", "Solingen"],
      "Spain": ["Madrid", "Barcelona", "Valencia", "Seville", "Zaragoza", "Málaga", "Murcia", "Palma", "Las Palmas", "Bilbao"],
      "Italy": ["Rome", "Milan", "Naples", "Turin", "Palermo", "Genoa", "Bologna", "Florence", "Bari", "Catania"],
      "Netherlands": ["Amsterdam", "Rotterdam", "The Hague", "Utrecht", "Eindhoven", "Tilburg", "Groningen", "Almere", "Breda", "Nijmegen"],
      "Belgium": ["Brussels", "Antwerp", "Ghent", "Charleroi", "Liège", "Bruges", "Namur", "Leuven", "Mons", "Mechelen"],
      "Switzerland": ["Zurich", "Geneva", "Basel", "Bern", "Lausanne", "Winterthur", "Lucerne", "St. Gallen", "Lugano", "Biel"],
      "Austria": ["Vienna", "Graz", "Linz", "Salzburg", "Innsbruck", "Klagenfurt", "Villach", "Wels", "Sankt Pölten", "Dornbirn"],
      "Portugal": ["Lisbon", "Porto", "Vila Nova de Gaia", "Amadora", "Braga", "Funchal", "Coimbra", "Setúbal", "Almada", "Agualva-Cacém"],
      "Ireland": ["Dublin", "Cork", "Limerick", "Galway", "Waterford", "Drogheda", "Dundalk", "Swords", "Bray", "Navan"],
      "Luxembourg": ["Luxembourg City", "Esch-sur-Alzette", "Differdange", "Dudelange", "Ettelbruck", "Diekirch", "Wiltz", "Echternach", "Rumelange", "Grevenmacher"],
      "Monaco": ["Monaco-Ville", "Monte Carlo", "La Condamine", "Fontvieille"],
      "Liechtenstein": ["Vaduz", "Schaan", "Balzers", "Triesen", "Eschen", "Mauren", "Triesenberg", "Ruggell", "Gamprin", "Schellenberg"],
      "Andorra": ["Andorra la Vella", "Escaldes-Engordany", "Encamp", "Sant Julià de Lòria", "La Massana", "Santa Coloma", "Ordino", "El Pas de la Casa", "Arinsal", "Soldeu"]
    },
    "Northern Europe": {
      "Sweden": ["Stockholm", "Gothenburg", "Malmö", "Uppsala", "Västerås", "Örebro", "Linköping", "Helsingborg", "Jönköping", "Norrköping"],
      "Norway": ["Oslo", "Bergen", "Trondheim", "Stavanger", "Bærum", "Kristiansand", "Fredrikstad", "Tromsø", "Sandnes", "Drammen"],
      "Finland": ["Helsinki", "Espoo", "Tampere", "Vantaa", "Oulu", "Turku", "Jyväskylä", "Lahti", "Kuopio", "Kouvola"],
      "Denmark": ["Copenhagen", "Aarhus", "Odense", "Aalborg", "Esbjerg", "Randers", "Kolding", "Horsens", "Vejle", "Roskilde"],
      "Iceland": ["Reykjavik", "Kópavogur", "Hafnarfjörður", "Akureyri", "Reykjanesbær", "Garðabær", "Mosfellsbær", "Akranes", "Selfoss", "Seltjarnarnes"],
      "Estonia": ["Tallinn", "Tartu", "Narva", "Pärnu", "Kohtla-Järve", "Viljandi", "Rakvere", "Maardu", "Sillamäe", "Kuressaare"],
      "Latvia": ["Riga", "Daugavpils", "Liepāja", "Jelgava", "Jūrmala", "Ventspils", "Rēzekne", "Valmiera", "Jēkabpils", "Ogre"],
      "Lithuania": ["Vilnius", "Kaunas", "Klaipėda", "Šiauliai", "Panevėžys", "Alytus", "Marijampolė", "Mažeikiai", "Jonava", "Utena"],
      "Faroe Islands": ["Tórshavn", "Klaksvík", "Runavík", "Eysturoy", "Tvøroyri", "Vágur", "Fuglafjørður", "Vestmanna", "Miðvágur", "Sørvágur"],
      "Greenland": ["Nuuk", "Sisimiut", "Ilulissat", "Qaqortoq", "Aasiaat", "Maniitsoq", "Tasiilaq", "Narsaq", "Paamiut", "Uummannaq"]
    },
    "Eastern Europe": {
      "Russia": ["Moscow", "Saint Petersburg", "Novosibirsk", "Yekaterinburg", "Nizhny Novgorod", "Kazan", "Chelyabinsk", "Omsk", "Samara", "Rostov-on-Don"],
      "Poland": ["Warsaw", "Krakow", "Łódź", "Wrocław", "Poznań", "Gdańsk", "Szczecin", "Bydgoszcz", "Lublin", "Katowice"],
      "Ukraine": ["Kyiv", "Kharkiv", "Odesa", "Dnipro", "Donetsk", "Zaporizhzhia", "Lviv", "Kryvyi Rih", "Mykolaiv", "Mariupol"],
      "Belarus": ["Minsk", "Gomel", "Mogilev", "Vitebsk", "Grodno", "Brest", "Babruysk", "Baranavichy", "Borisov", "Pinsk"],
      "Czech Republic": ["Prague", "Brno", "Ostrava", "Plzen", "Liberec", "Olomouc", "Ústí nad Labem", "České Budějovice", "Hradec Králové", "Pardubice"],
      "Slovakia": ["Bratislava", "Košice", "Prešov", "Žilina", "Banská Bystrica", "Nitra", "Trnava", "Martin", "Trenčín", "Poprad"],
      "Hungary": ["Budapest", "Debrecen", "Szeged", "Miskolc", "Pécs", "Győr", "Nyíregyháza", "Kecskemét", "Székesfehérvár", "Szombathely"],
      "Romania": ["Bucharest", "Cluj-Napoca", "Timișoara", "Iași", "Constanța", "Craiova", "Brașov", "Galați", "Ploiești", "Oradea"],
      "Bulgaria": ["Sofia", "Plovdiv", "Varna", "Burgas", "Ruse", "Stara Zagora", "Pleven", "Sliven", "Dobrich", "Shumen"],
      "Serbia": ["Belgrade", "Novi Sad", "Niš", "Kragujevac", "Subotica", "Zrenjanin", "Pančevo", "Čačak", "Novi Pazar", "Leskovac"],
      "Croatia": ["Zagreb", "Split", "Rijeka", "Osijek", "Zadar", "Pula", "Slavonski Brod", "Karlovac", "Varaždin", "Šibenik"],
      "Slovenia": ["Ljubljana", "Maribor", "Celje", "Kranj", "Velenje", "Koper", "Novo Mesto", "Ptuj", "Trbovlje", "Kamnik"],
      "Bosnia and Herzegovina": ["Sarajevo", "Banja Luka", "Tuzla", "Zenica", "Mostar", "Bijeljina", "Brčko", "Prijedor", "Trebinje", "Cazin"],
      "Montenegro": ["Podgorica", "Nikšić", "Pljevlja", "Bijelo Polje", "Cetinje", "Bar", "Herceg Novi", "Berane", "Ulcinj", "Budva"],
      "North Macedonia": ["Skopje", "Bitola", "Kumanovo", "Prilep", "Tetovo", "Veles", "Štip", "Ohrid", "Gostivar", "Strumica"],
      "Albania": ["Tirana", "Durrës", "Vlorë", "Elbasan", "Shkodër", "Korçë", "Fier", "Berat", "Lushnjë", "Kavajë"],
      "Moldova": ["Chișinău", "Tiraspol", "Bălți", "Bender", "Rîbnița", "Cahul", "Ungheni", "Soroca", "Orhei", "Comrat"]
    },
    "Southern Europe": {
      "Greece": ["Athens", "Thessaloniki", "Patras", "Piraeus", "Larissa", "Heraklion", "Peristeri", "Kallithea", "Acharnes", "Kalamata"],
      "Malta": ["Valletta", "Birkirkara", "Mosta", "Qormi", "Żabbar", "San Pawl il-Baħar", "Sliema", "Żejtun", "Ħamrun", "Naxxar"],
      "San Marino": ["San Marino", "Serravalle", "Borgo Maggiore", "Domagnano", "Fiorentino", "Acquaviva", "Faetano", "Chiesanuova", "Montegiardino"],
      "Vatican City": ["Vatican City"]
    }
  },
  "North America": {
    "United States": {
      "United States": ["New York", "Los Angeles", "Chicago", "Houston", "Phoenix", "Philadelphia", "San Antonio", "San Diego", "Dallas", "San Jose", "Austin", "Jacksonville", "Fort Worth", "Columbus", "Charlotte", "San Francisco", "Indianapolis", "Seattle", "Denver", "Washington", "Boston", "El Paso", "Nashville", "Detroit", "Oklahoma City", "Portland", "Las Vegas", "Memphis", "Louisville", "Baltimore", "Milwaukee", "Albuquerque", "Tucson", "Fresno", "Sacramento", "Kansas City", "Mesa", "Atlanta", "Omaha", "Colorado Springs", "Raleigh", "Miami", "Long Beach", "Virginia Beach", "Minneapolis", "Tampa", "Oakland", "Tulsa", "Arlington", "New Orleans"]
    },
    "Canada": {
      "Canada": ["Toronto", "Montreal", "Vancouver", "Calgary", "Ottawa", "Edmonton", "Mississauga", "Winnipeg", "Quebec City", "Hamilton"]
    },
    "Mexico": {
      "Mexico": ["Mexico City", "Guadalajara", "Monterrey", "Puebla", "Tijuana", "León", "Juárez", "Zapopan", "Mérida", "San Luis Potosí"]
    },
    "Central America": {
      "Guatemala": ["Guatemala City", "Mixco", "Villa Nueva", "Petapa", "San Juan Sacatepéquez", "Quetzaltenango", "Villa Canales", "Escuintla", "Chinautla", "Chimaltenango"],
      "Belize": ["Belize City", "San Ignacio", "Orange Walk", "Belmopan", "Dangriga", "Corozal", "Benque Viejo del Carmen", "Punta Gorda", "Hopkins", "Placencia"],
      "El Salvador": ["San Salvador", "Soyapango", "Santa Ana", "San Miguel", "Mejicanos", "Apopa", "Delgado", "Ilopango", "Cojutepeque", "Chalchuapa"],
      "Honduras": ["Tegucigalpa", "San Pedro Sula", "Choloma", "La Ceiba", "El Progreso", "Choluteca", "Comayagua", "Puerto Cortés", "La Lima", "Danlí"],
      "Nicaragua": ["Managua", "León", "Masaya", "Matagalpa", "Chinandega", "Granada", "Jinotega", "Estelí", "Corinto", "Boaco"],
      "Costa Rica": ["San José", "Cartago", "Puntarenas", "Alajuela", "Heredia", "Limón", "Desamparados", "San Francisco", "Goicoechea", "Guadalupe"],
      "Panama": ["Panama City", "San Miguelito", "Tocumen", "David", "Arraiján", "Colón", "La Chorrera", "Pacora", "Pedregal", "Chilibre"]
    },
    "Caribbean": {
      "Cuba": ["Havana", "Santiago de Cuba", "Camagüey", "Holguín", "Guantánamo", "Santa Clara", "Bayamo", "Las Tunas", "Cienfuegos", "Pinar del Río"],
      "Jamaica": ["Kingston", "Spanish Town", "Portmore", "Montego Bay", "May Pen", "Mandeville", "Old Harbour", "Savanna-la-Mar", "Linstead", "Half Way Tree"],
      "Haiti": ["Port-au-Prince", "Cap-Haïtien", "Carrefour", "Delmas", "Gonaïves", "Pétion-Ville", "Saint-Marc", "Les Cayes", "Fort-de-France", "Jacmel"],
      "Dominican Republic": ["Santo Domingo", "Santiago", "San Pedro de Macorís", "La Romana", "San Francisco de Macorís", "Puerto Plata", "San Fernando de Monte Cristi", "Higüey", "Concepción de La Vega", "Azua"],
      "Puerto Rico": ["San Juan", "Bayamón", "Carolina", "Ponce", "Caguas", "Guaynabo", "Arecibo", "Toa Baja", "Mayagüez", "Trujillo Alto"],
      "Trinidad and Tobago": ["Port of Spain", "San Fernando", "Chaguanas", "Arima", "Point Fortin", "Laventille", "Tunapuna", "Piarco", "Erin", "Penal"],
      "Barbados": ["Bridgetown", "Speightstown", "Oistins", "Bathsheba", "Holetown", "Crane", "Six Cross Roads", "Mangrove", "Blackmans", "Saint Lawrence Gap"],
      "Bahamas": ["Nassau", "Lucaya", "Freeport", "West End", "Coopers Town", "Marsh Harbour", "High Rock", "Clarence Town", "Arthur's Town", "Fresh Creek"]
    }
  },
  "South America": {
    "Brazil": {
      "Brazil": ["São Paulo", "Rio de Janeiro", "Brasília", "Salvador", "Fortaleza", "Belo Horizonte", "Manaus", "Curitiba", "Recife", "Goiânia", "Belém", "Porto Alegre", "Guarulhos", "Campinas", "São Luís", "São Gonçalo", "Maceió", "Duque de Caxias", "Natal", "Teresina", "Campo Grande", "Nova Iguaçu", "São Bernardo do Campo", "João Pessoa", "Santo André", "Osasco", "Jaboatão dos Guararapes", "São José dos Campos", "Ribeirão Preto", "Uberlândia", "Contagem", "Sorocaba", "Aracaju", "Feira de Santana", "Cuiabá", "Joinville", "Aparecida de Goiânia", "Londrina", "Ananindeua", "Serra", "Niterói", "Vila Velha", "Caxias do Sul", "Florianópolis", "Santos", "Mauá", "Carapicuíba", "São José do Rio Preto", "Mogi das Cruzes", "Betim"]
    },
    "Argentina": {
      "Argentina": ["Buenos Aires", "Córdoba", "Rosario", "Mendoza", "La Plata", "Tucumán", "Mar del Plata", "Salta", "Santa Fe", "San Juan"]
    },
    "Colombia": {
      "Colombia": ["Bogotá", "Medellín", "Cali", "Barranquilla", "Cartagena", "Cúcuta", "Bucaramanga", "Pereira", "Santa Marta", "Ibagué"]
    },
    "Chile": {
      "Chile": ["Santiago", "Valparaíso", "Concepción", "La Serena", "Antofagasta", "Temuco", "Rancagua", "Talca", "Arica", "Chillán"]
    },
    "Peru": {
      "Peru": ["Lima", "Arequipa", "Trujillo", "Chiclayo", "Huancayo", "Cusco", "Chimbote", "Piura", "Iquitos", "Huánuco"]
    },
    "Venezuela": {
      "Venezuela": ["Caracas", "Maracaibo", "Valencia", "Barquisimeto", "Maracay", "Ciudad Guayana", "San Cristóbal", "Maturín", "Ciudad Bolívar", "Cumana"]
    },
    "Ecuador": {
      "Ecuador": ["Quito", "Guayaquil", "Cuenca", "Santo Domingo", "Machala", "Durán", "Manta", "Portoviejo", "Ambato", "Riobamba"]
    },
    "Bolivia": {
      "Bolivia": ["La Paz", "Santa Cruz", "Cochabamba", "Sucre", "Oruro", "Potosí", "Tarija", "Sacaba", "Quillacollo", "El Alto"]
    },
    "Paraguay": {
      "Paraguay": ["Asunción", "Ciudad del Este", "San Lorenzo", "Luque", "Capiatá", "Lambaré", "Fernando de la Mora", "Limpio", "Ñemby", "Encarnación"]
    },
    "Uruguay": {
      "Uruguay": ["Montevideo", "Salto", "Paysandú", "Las Piedras", "Rivera", "Maldonado", "Tacuarembó", "Melo", "Mercedes", "Artigas"]
    },
    "Guyana": {
      "Guyana": ["Georgetown", "Linden", "New Amsterdam", "Anna Regina", "Bartica", "Skeldon", "Rosignol", "Mahaica", "Parika", "Corriverton"]
    },
    "Suriname": {
      "Suriname": ["Paramaribo", "Lelydorp", "Brokopondo", "Nieuw Nickerie", "Moengo", "Mariënburg", "Wageningen", "Albina", "Groningen", "Totness"]
    },
    "French Guiana": {
      "French Guiana": ["Cayenne", "Saint-Laurent-du-Maroni", "Kourou", "Matoury", "Rémire-Montjoly", "Macouria", "Mana", "Apatou", "Grand-Santi", "Iracoubo"]
    }
  },
  "Oceania": {
    "Australia and New Zealand": {
      "Australia": ["Sydney", "Melbourne", "Brisbane", "Perth", "Adelaide", "Gold Coast", "Newcastle", "Canberra", "Central Coast", "Wollongong"],
      "New Zealand": ["Auckland", "Wellington", "Christchurch", "Hamilton", "Tauranga", "Napier-Hastings", "Dunedin", "Palmerston North", "Nelson", "Rotorua"]
    },
    "Melanesia": {
      "Papua New Guinea": ["Port Moresby", "Lae", "Mount Hagen", "Popondetta", "Madang", "Wewak", "Vanimo", "Kerema", "Daru", "Mendi"],
      "Fiji": ["Suva", "Nasinu", "Lautoka", "Nadi", "Labasa", "Ba", "Tavua", "Levuka", "Sigatoka", "Rakiraki"],
      "Solomon Islands": ["Honiara", "Malaita", "Auki", "Kirakira", "Buala", "Tulagi", "Lata", "Tigoa", "Noro", "Gizo"],
      "Vanuatu": ["Port Vila", "Luganville", "Isangel", "Sola", "Lenakel", "Lakatoro", "Norsup", "Saratamata", "Lolowai", "Craig Cove"],
      "New Caledonia": ["Nouméa", "Mont-Dore", "Dumbéa", "Païta", "Bourail", "La Foa", "Koné", "Poindimié", "Voh", "Thio"]
    },
    "Micronesia": {
      "Palau": ["Ngerulmud", "Koror", "Airai", "Melekeok", "Ngaraard", "Ngarchelong", "Ngaremlengui", "Ngatpang", "Ngchesar", "Ngiwal"],
      "Federated States of Micronesia": ["Palikir", "Weno", "Kolonia", "Tofol", "Colonia", "Nukuoro", "Kapingamarangi", "Pingelap", "Mokil", "Ngatik"],
      "Marshall Islands": ["Majuro", "Ebeye", "Arno", "Maloelap", "Wotje", "Jaluit", "Kwajalein", "Ailuk", "Likiep", "Namu"],
      "Nauru": ["Yaren", "Denigomodu", "Nibok", "Uaboe", "Aiwo", "Anabar", "Anetan", "Anibare", "Baiti", "Boe"],
      "Kiribati": ["South Tarawa", "Betio", "Bikenibeu", "Teaoraereke", "Bairiki", "Banraeaba", "Antai", "Nawerewere", "Taborio", "Bonriki"]
    },
    "Polynesia": {
      "Samoa": ["Apia", "Vaitele", "Faleula", "Siusega", "Magiagi", "Vailele", "Faleasi'u", "Malie", "Vaiusu", "Nofoali'i"],
      "Tonga": ["Nuku'alofa", "Neiafu", "Haveluliku", "Vaini", "Pangai", "Ohonua", "Mu'a", "Tatakamotonga", "Lapaha", "Kolonga"],
      "Tuvalu": ["Funafuti", "Vaitupu", "Nanumea", "Nui", "Nukufetau", "Nukulaelae", "Nanumaga", "Niutao", "Niulakita"],
      "French Polynesia": ["Papeete", "Faaa", "Punaauia", "Pirae", "Arue", "Mahina", "Paea", "Papara", "Moorea-Maiao", "Taiarapu-Est"],
      "Cook Islands": ["Avarua", "Amuri", "Matavera", "Arorangi", "Titikaveka", "Ngatangiia", "Tupapa-Maraerenga", "Takuvaine", "Tutakimoa", "Nikao"]
    }
  }
};

// Helper functions to get dropdown options
export const getContinents = (): AddressOption[] => {
  return Object.keys(addressData).map(continent => ({
    value: continent,
    label: continent
  }));
};

export const getRegions = (continent: string): AddressOption[] => {
  if (!continent || !addressData[continent]) return [];
  return Object.keys(addressData[continent]).map(region => ({
    value: region,
    label: region
  }));
};

export const getCountries = (continent: string, region: string): AddressOption[] => {
  if (!continent || !region || !addressData[continent]?.[region]) return [];
  return Object.keys(addressData[continent][region]).map(country => ({
    value: country,
    label: country
  }));
};

export const getCities = (continent: string, region: string, country: string): AddressOption[] => {
  if (!continent || !region || !country || !addressData[continent]?.[region]?.[country]) return [];
  return addressData[continent][region][country].map(city => ({
    value: city,
    label: city
  }));
};