import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, CreditCard, MapPin, User, Package, ShoppingBag, AlertCircle, Wallet } from "lucide-react";
import { usePaystackPayment } from "react-paystack";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCart } from "@/hooks/use-cart";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { createOrder, clearUserCart } from "@/lib/firestore-products";
import { db } from "@/lib/firebase";
import { updateDoc, doc } from "firebase/firestore";
import { useWallet } from "@/hooks/use-wallet";
import { formatCurrency } from "@/lib/utils";
import type { InsertOrder } from "@shared/schema";

export default function Checkout() {
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const { cartItems, cartCount, clearCart } = useCart();
  const { wallet, isWalletLoading } = useWallet();
  const { toast } = useToast();

  // State to cities mapping
  const stateCitiesMap: Record<string, string[]> = {
    "Abia": ["Aba", "Umuahia", "Arochukwu", "Bende", "Ikwuano", "Isiala Ngwa North", "Isiala Ngwa South", "Isuikwuato", "Obi Ngwa", "Ohafia", "Osisioma", "Ugwunagbo", "Ukwa East", "Ukwa West", "Umu Nneochi"],
    "Adamawa": ["Yola", "Mubi", "Jimeta", "Numan", "Ganye", "Gombi", "Hong", "Michika", "Song", "Shelleng", "Maiha", "Fufore", "Guyuk", "Lamurde", "Madagascar", "Mayo Belwa", "Mubi North", "Mubi South", "Toungo", "Yola North", "Yola South"],
    "Akwa Ibom": ["Uyo", "Ikot Ekpene", "Eket", "Oron", "Abak", "Eastern Obolo", "Eket", "Esit Eket", "Essien Udim", "Etim Ekpo", "Etinan", "Ibeno", "Ibesikpo Asutan", "Ibiono-Ibom", "Ika", "Ikono", "Ikot Abasi", "Ikot Ekpene", "Ini", "Itu", "Mbo", "Mkpat-Enin", "Nsit-Atai", "Nsit-Ibom", "Nsit-Ubium", "Obot Akara", "Okobo", "Onna", "Oron", "Oruk Anam", "Udung-Uko", "Ukanafun", "Uruan", "Urue-Offong/Oruko", "Uyo"],
    "Anambra": ["Awka", "Onitsha", "Nnewi", "Ekwulobia", "Agulu", "Ayamelum", "Anambra East", "Anambra West", "Anaocha", "Awka North", "Awka South", "Ayamelum", "Dunukofia", "Ekwusigo", "Idemili North", "Idemili South", "Ihiala", "Njikoka", "Nnewi North", "Nnewi South", "Ogbaru", "Onitsha North", "Onitsha South", "Orumba North", "Orumba South", "Oyi"],
    "Bauchi": ["Bauchi", "Azare", "Misau", "Jama'are", "Katagum", "Ningi", "Warji", "Giade", "Kirfi", "Alkaleri", "Bauchi", "Bogoro", "Damban", "Darazo", "Dass", "Gamawa", "Ganjuwa", "Giade", "Itas/Gadau", "Jama'are", "Katagum", "Kirfi", "Misau", "Ningi", "Shira", "Tafawa Balewa", "Toro", "Warji", "Zaki"],
    "Bayelsa": ["Yenagoa", "Brass", "Ekeremor", "Kolokuma/Opokuma", "Nembe", "Ogbia", "Sagbama", "Southern Ijaw"],
    "Benue": ["Makurdi", "Gboko", "Otukpo", "Katsina-Ala", "Adoka", "Agatu", "Apa", "Ado", "Buruku", "Gboko", "Guma", "Gwer East", "Gwer West", "Katsina-Ala", "Konshisha", "Kwande", "Logo", "Makurdi", "Obi", "Ogbadibo", "Ohimini", "Oju", "Okpokwu", "Otukpo", "Tarka", "Ukum", "Ushongo", "Vandeikya"],
    "Borno": ["Maiduguri", "Biu", "Bama", "Gwoza", "Konduga", "Jere", "Abadam", "Askira/Uba", "Bama", "Bayo", "Biu", "Chibok", "Damboa", "Dikwa", "Gubio", "Guzamala", "Gwoza", "Hawul", "Jere", "Kaga", "Kala/Balge", "Konduga", "Kukawa", "Kwaya Kusar", "Mafa", "Magumeri", "Maiduguri", "Marte", "Mobbar", "Monguno", "Ngala", "Nganzai", "Shani"],
    "Cross River": ["Calabar", "Ugep", "Ogoja", "Ikom", "Obudu", "Abi", "Akamkpa", "Akpabuyo", "Bakassi", "Bekwarra", "Biase", "Boki", "Calabar Municipal", "Calabar South", "Etung", "Ikom", "Obanliku", "Obubra", "Obudu", "Odukpani", "Ogoja", "Yakuur", "Yala"],
    "Delta": ["Asaba", "Warri", "Sapele", "Ughelli", "Agbor", "Aniocha North", "Aniocha South", "Bomadi", "Burutu", "Ethiope East", "Ethiope West", "Ika North East", "Ika South", "Isoko North", "Isoko South", "Ndokwa East", "Ndokwa West", "Okpe", "Oshimili North", "Oshimili South", "Patani", "Sapele", "Udu", "Ughelli North", "Ughelli South", "Ukwuani", "Uvwie", "Warri North", "Warri South", "Warri South West"],
    "Ebonyi": ["Abakaliki", "Afikpo", "Onueke", "Uburu", "Abakaliki", "Afikpo North", "Afikpo South", "Ebonyi", "Ezza North", "Ezza South", "Ikwo", "Ishielu", "Ivo", "Izzi", "Ohaozara", "Ohaukwu", "Onicha"],
    "Edo": ["Benin City", "Auchi", "Ekpoma", "Uromi", "Ubiaja", "Igarra", "Akoko-Edo", "Egor", "Esan Central", "Esan North-East", "Esan South-East", "Esan West", "Etsako Central", "Etsako East", "Etsako West", "Igueben", "Ikpoba Okha", "Oredo", "Orhionmwon", "Ovia North-East", "Ovia South-West", "Owan East", "Owan West", "Uhunmwonde"],
    "Ekiti": ["Ado Ekiti", "Ikere", "Oye", "Efon", "Ado Ekiti", "Efon", "Ekiti East", "Ekiti South-West", "Ekiti West", "Emure", "Gbonyin", "Ido Osi", "Ijero", "Ikere", "Ikole", "Ilejemeje", "Irepodun/Ifelodun", "Ise/Orun", "Moba", "Oye"],
    "Enugu": ["Enugu", "Nsukka", "Oji River", "Awgu", "Aninri", "Awgu", "Enugu East", "Enugu North", "Enugu South", "Ezeagu", "Igbo Etiti", "Igbo Eze North", "Igbo Eze South", "Isi Uzo", "Nkanu East", "Nkanu West", "Nsukka", "Oji River", "Udenu", "Udi", "Uzo Uwani"],
    "FCT": ["Abuja", "Gwagwalada", "Kuje", "Bwari", "Kwali", "Municipal Area Council", "Garki", "Wuse", "Maitama", "Asokoro", "Gwarinpa", "Kubwa", "Nyanya", "Karu", "Lugbe", "Jabi", "Utako", "Life Camp", "Guzape", "Katampe", "Lokogoma", "Apo", "Durumi", "Wuye", "Gudu", "Galadimawa", "Kaura", "Mpape", "Dei-Dei", "Zuba", "Jikwoyi", "Karmo", "Dawaki", "Dape", "Gaduwa", "Idu", "Jiwa", "Karshi", "Kuje", "Gwagwa", "Aco Estate", "Airport Road", "Dakwo", "Dakibiyu", "Dutse", "Efab Estate", "Games Village", "Giri", "Idu Industrial", "Kabusa", "Karmo", "Katampe Extension", "Kuchigoro", "Kyami", "Lafenwa", "Mabuchi", "Magaji", "Mbora", "New Nyanya", "Orozo", "Pyakasa", "Sabon Lugbe", "Sauka", "Sun City", "Trademoore", "Tunga Maje", "Ushafa", "Wumba", "Yangoji"],
    "Gombe": ["Gombe", "Billiri", "Kaltungo", "Dukku", "Akko", "Balanga", "Billiri", "Dukku", "Funakaye", "Gombe", "Kaltungo", "Kwami", "Nafada", "Shongom", "Yamaltu/Deba"],
    "Imo": ["Owerri", "Orlu", "Okigwe", "Mbaise", "Aboh Mbaise", "Ahiazu Mbaise", "Ehime Mbano", "Ezinihitte", "Ideato North", "Ideato South", "Ihitte/Uboma", "Ikeduru", "Isiala Mbano", "Isu", "Mbaitoli", "Ngor Okpala", "Njaba", "Nkwerre", "Nwangele", "Obowo", "Oguta", "Ohaji/Egbema", "Okigwe", "Onuimo", "Orlu", "Orsu", "Oru East", "Oru West", "Owerri Municipal", "Owerri North", "Owerri West"],
    "Jigawa": ["Dutse", "Hadejia", "Gumel", "Kazaure", "Auyo", "Babura", "Biriniwa", "Birnin Kudu", "Buji", "Dutse", "Gagarawa", "Garki", "Gumel", "Guri", "Gwaram", "Gwiwa", "Hadejia", "Jahun", "Kafin Hausa", "Kaugama", "Kazaure", "Kiri Kasama", "Kiyawa", "Maigatari", "Malam Madori", "Miga", "Ringim", "Roni", "Sule Tankarkar", "Taura", "Yankwashi"],
    "Kaduna": ["Kaduna", "Zaria", "Kafanchan", "Sabon Gari", "Birnin Gwari", "Chikun", "Giwa", "Igabi", "Ikara", "Jaba", "Jema'a", "Kachia", "Kaduna North", "Kaduna South", "Kagarko", "Kajuru", "Kaura", "Kauru", "Kubau", "Kudan", "Lere", "Makarfi", "Sabon Gari", "Sanga", "Soba", "Zangon Kataf", "Zaria"],
    "Kano": ["Kano", "Wudil", "Gwarzo", "Rano", "Ajingi", "Albasu", "Bagwai", "Bebeji", "Bichi", "Bunkure", "Dala", "Dambatta", "Dawakin Kudu", "Dawakin Tofa", "Doguwa", "Fagge", "Gabasawa", "Garko", "Garun Mallam", "Gaya", "Gezawa", "Gwale", "Gwarzo", "Kabo", "Kano Municipal", "Karaye", "Kibiya", "Kiru", "Kumbotso", "Kunchi", "Kura", "Madobi", "Makoda", "Minjibir", "Nasarawa", "Rano", "Rimin Gado", "Rogo", "Shanono", "Sumaila", "Takai", "Tarauni", "Tofa", "Tsanyawa", "Tudun Wada", "Ungogo", "Warawa", "Wudil", "Sabon Gari", "Kurna", "Zaria Road", "Airport Road", "Hotoro", "Sharada", "Yankaba", "Rijiyar Zaki", "Kofar Mata", "Kofar Ruwa", "Sabongari", "Gyadi-Gyadi", "Panshekara", "Ja'en", "Dorayi", "Bachirawa", "Kantin Kwari", "Singer Market", "Sabon Titi", "Nomansland", "Brigade", "Farm Centre", "Zoo Road", "London Street"],
    "Katsina": ["Katsina", "Daura", "Funtua", "Malumfashi", "Bakori", "Batagarawa", "Batsari", "Baure", "Bindawa", "Charanchi", "Dandume", "Danja", "Dan Musa", "Daura", "Dutsi", "Dutsin Ma", "Faskari", "Funtua", "Ingawa", "Jibia", "Kafur", "Kaita", "Kankara", "Kankia", "Katsina", "Kurfi", "Kusada", "Mai'Adua", "Malumfashi", "Mani", "Mashi", "Matazu", "Musawa", "Rimi", "Sabuwa", "Safana", "Sandamu", "Zango"],
    "Kebbi": ["Birnin Kebbi", "Argungu", "Yauri", "Zuru", "Aleiro", "Arewa Dandi", "Argungu", "Augie", "Bagudo", "Birnin Kebbi", "Bunza", "Dandi", "Fakai", "Gwandu", "Jega", "Kalgo", "Koko/Besse", "Maiyama", "Ngaski", "Sakaba", "Shanga", "Suru", "Wasagu/Danko", "Yauri", "Zuru"],
    "Kogi": ["Lokoja", "Okene", "Kabba", "Anyigba", "Adavi", "Ajaokuta", "Ankpa", "Bassa", "Dekina", "Ibaji", "Idah", "Igalamela Odolu", "Ijumu", "Kabba/Bunu", "Kogi", "Lokoja", "Mopa Muro", "Ofu", "Ogori/Magongo", "Okehi", "Okene", "Olamaboro", "Omala", "Yagba East", "Yagba West"],
    "Kwara": ["Ilorin", "Offa", "Omu-Aran", "Lafiagi", "Asa", "Baruten", "Edu", "Ekiti", "Ifelodun", "Ilorin East", "Ilorin South", "Ilorin West", "Irepodun", "Isin", "Kaiama", "Moro", "Offa", "Oke Ero", "Oyun", "Pategi"],
    "Lagos": ["Lagos", "Ikeja", "Badagry", "Ikorodu", "Epe", "Agege", "Ajeromi-Ifelodun", "Alimosho", "Amuwo-Odofin", "Apapa", "Badagry", "Epe", "Eti Osa", "Ibeju-Lekki", "Ifako-Ijaiye", "Ikeja", "Ikorodu", "Kosofe", "Lagos Island", "Lagos Mainland", "Mushin", "Ojo", "Oshodi-Isolo", "Shomolu", "Surulere", "Victoria Island", "Lekki", "Ajah", "Yaba", "Gbagada", "Ojota", "Ketu", "Magodo", "Ogba", "Ojodu", "Berger", "Maryland", "Anthony", "Palmgroove", "Onikan", "Ikoyi", "Festac", "Satellite Town", "Mile 2", "Orile", "Ijanikin", "Okokomaiko", "Agbara", "Seme", "Isheri", "Egbe", "Idimu", "Igando", "Ikotun", "Alaba", "Iba", "Igbogbo", "Imota", "Sagamu Road", "Ogolonto", "Owutu", "Majidun", "Gberigbe", "Ijede", "Igbokushu", "Ebute", "Noforija"], 
    "Nasarawa": ["Lafia", "Keffi", "Akwanga", "Nasarawa", "Akwanga", "Awe", "Doma", "Karu", "Keana", "Keffi", "Kokona", "Lafia", "Nasarawa", "Nasarawa Egon", "Obi", "Toto", "Wamba"],
    "Niger": ["Minna", "Bida", "Kontagora", "Suleja", "Agaie", "Agwara", "Bida", "Borgu", "Bosso", "Chanchaga", "Edati", "Gbako", "Gurara", "Katcha", "Kontagora", "Lapai", "Lavun", "Magama", "Mariga", "Mashegu", "Mokwa", "Moya", "Paikoro", "Rafi", "Rijau", "Shiroro", "Suleja", "Tafa", "Wushishi"],
    "Ogun": ["Abeokuta", "Ijebu Ode", "Sagamu", "Ilaro", "Abeokuta North", "Abeokuta South", "Ado-Odo/Ota", "Egbado North", "Egbado South", "Ewekoro", "Ifo", "Ijebu East", "Ijebu North", "Ijebu North East", "Ijebu Ode", "Ikenne", "Imeko Afon", "Ipokia", "Obafemi Owode", "Odeda", "Odogbolu", "Ogun Waterside", "Remo North", "Shagamu"],
    "Ondo": ["Akure", "Ondo", "Owo", "Ikare", "Akoko North-East", "Akoko North-West", "Akoko South-West", "Akoko South-East", "Akure North", "Akure South", "Ese Odo", "Idanre", "Ifedore", "Ilaje", "Ile Oluji/Okeigbo", "Irele", "Odigbo", "Okitipupa", "Ondo East", "Ondo West", "Ose", "Owo"],
    "Osun": ["Osogbo", "Ile-Ife", "Ilesa", "Ede", "Atakunmosa East", "Atakunmosa West", "Aiyedaade", "Aiyedire", "Boluwaduro", "Boripe", "Ede North", "Ede South", "Egbedore", "Ejigbo", "Ife Central", "Ife East", "Ife North", "Ife South", "Ifedayo", "Ifelodun", "Ila", "Ilesa East", "Ilesa West", "Irepodun", "Irewole", "Isokan", "Iwo", "Obokun", "Odo Otin", "Ola Oluwa", "Olorunda", "Oriade", "Orolu", "Osogbo"],
    "Oyo": ["Ibadan", "Ogbomoso", "Oyo", "Iseyin", "Afijio", "Akinyele", "Atiba", "Atisbo", "Egbeda", "Ibadan North", "Ibadan North-East", "Ibadan North-West", "Ibadan South-East", "Ibadan South-West", "Ibarapa Central", "Ibarapa East", "Ibarapa North", "Ido", "Irepo", "Iseyin", "Itesiwaju", "Iwajowa", "Kajola", "Lagelu", "Ogbomoso North", "Ogbomoso South", "Ogo Oluwa", "Olorunsogo", "Oluyole", "Ona Ara", "Orelope", "Ori Ire", "Oyo East", "Oyo West", "Saki East", "Saki West", "Surulere", "Agodi", "Apata", "Beere", "Bodija", "Challenge", "Dugbe", "Eleyele", "Felele", "Gbagi", "Iwo Road", "Jericho", "Mokola", "New Bodija", "Ojoo", "Oke Ado", "Oluyole Estate", "Ring Road", "Sango", "UI", "Ojuelegba", "Agbowo", "Ajibode", "Akala Express", "Ashi", "Bashorun", "Kosobo", "Ologuneru", "Omi Adio", "Owode", "Soka", "Toll Gate"],
    "Plateau": ["Jos", "Bukuru", "Pankshin", "Shendam", "Barkin Ladi", "Bassa", "Bokkos", "Jos East", "Jos North", "Jos South", "Kanam", "Kanke", "Langtang North", "Langtang South", "Mangu", "Mikang", "Pankshin", "Qua'an Pan", "Riyom", "Shendam", "Wase"],
    "Rivers": ["Port Harcourt", "Obio-Akpor", "Okrika", "Ahoada", "Abua/Odual", "Ahoada East", "Ahoada West", "Akuku-Toru", "Andoni", "Asari-Toru", "Bonny", "Degema", "Eleme", "Emuoha", "Etche", "Gokana", "Ikwerre", "Khana", "Obio/Akpor", "Ogba/Egbema/Ndoni", "Ogu/Bolo", "Okrika", "Omuma", "Opobo/Nkoro", "Oyigbo", "Port Harcourt", "Tai", "Aba Road", "Ada George", "Aggrey Road", "Bori", "Choba", "D-Line", "Diobu", "Eagle Island", "Elekahia", "GRA", "Mile 1", "Mile 2", "Mile 3", "Mile 4", "New Haven", "Old GRA", "Rumuokwuta", "Rumuola", "Rumuokoro", "Trans Amadi", "Woji", "Alakahia", "Aluu", "Rumuigbo", "Rumuepirikom", "Mgbuoba", "Rumukalagbor", "Rumuodara", "Rumuokparali", "Rumukpakani", "Igwuruta", "Eneka", "Ozuoba", "Elimgbu", "Elelenwo", "Rukpokwu"],
    "Sokoto": ["Sokoto", "Tambuwal", "Gwadabawa", "Illela", "Binji", "Bodinga", "Dange Shuni", "Gada", "Goronyo", "Gudu", "Gwadabawa", "Illela", "Isa", "Kebbe", "Kware", "Rabah", "Sabon Birni", "Shagari", "Silame", "Sokoto North", "Sokoto South", "Tambuwal", "Tangaza", "Tureta", "Wamako", "Wurno", "Yabo"],
    "Taraba": ["Jalingo", "Wukari", "Gembu", "Serti", "Ardo Kola", "Bali", "Donga", "Gashaka", "Gassol", "Ibi", "Jalingo", "Karim Lamido", "Kurmi", "Lau", "Sardauna", "Takum", "Ussa", "Wukari", "Yorro", "Zing"],
    "Yobe": ["Damaturu", "Gashua", "Nguru", "Potiskum", "Bade", "Bursari", "Damaturu", "Fika", "Fune", "Geidam", "Gujba", "Gulani", "Jakusko", "Karasuwa", "Machina", "Nangere", "Nguru", "Potiskum", "Tarmuwa", "Yunusari", "Yusufari"],
    "Zamfara": ["Gusau", "Kaura Namoda", "Talata Mafara", "Zurmi", "Anka", "Bakura", "Birnin Magaji/Kiyaw", "Bukkuyum", "Bungudu", "Gummi", "Gusau", "Kaura Namoda", "Maradun", "Maru", "Shinkafi", "Talata Mafara", "Tsafe", "Zurmi"]
  };

  // Form states
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("wallet");
  const [shippingInfo, setShippingInfo] = useState({
    firstName: "",
    lastName: "",
    email: user?.email || "",
    phone: "",
    address: "",
    city: "",
    state: "",
    country: "Nigeria"
  });

  // Redirect if cart is empty
  useEffect(() => {
    if (cartCount === 0) {
      toast({
        title: "Cart is empty",
        description: "Add some items to your cart before checking out",
        variant: "destructive",
      });
      navigate("/");
    }
  }, [cartCount, navigate, toast]);

  // Block guest users - show login prompt
  if (!user) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-2xl mx-auto text-center">
            <AlertCircle className="w-16 h-16 mx-auto mb-6 text-destructive" />
            <h1 className="text-3xl font-bold text-foreground mb-4">Sign In Required</h1>
            <p className="text-foreground mb-8">
              Please sign in to complete your purchase. Your cart items are safely saved.
            </p>
            <div className="flex gap-4 justify-center">
              <Button onClick={() => navigate("/login")} data-testid="button-sign-in">
                Sign In to Checkout
              </Button>
              <Button variant="default" onClick={() => navigate("/")}>
                Continue Shopping
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Calculate totals
  const subtotal = cartItems.reduce((total, item) => {
    return total + (item.product?.price || 0) * item.quantity;
  }, 0);
  const shipping = subtotal > 50000 ? 0 : 2000; // Free shipping over ₦50,000
  const tax = Math.round(subtotal * 0.075); // 7.5% VAT
  const total = subtotal + shipping + tax;

  // Format price in Nigerian Naira
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  const handleInputChange = (field: string, value: string) => {
    setShippingInfo(prev => {
      const updated = {
        ...prev,
        [field]: value
      };
      
      // Clear city when state changes
      if (field === 'state') {
        updated.city = '';
      }
      
      return updated;
    });
  };

  // Get cities for selected state
  const getCitiesForState = (state: string): string[] => {
    return stateCitiesMap[state] || [];
  };

  // Development helper to fill form with test data
  const fillTestData = () => {
    setShippingInfo(prev => ({
      ...prev,
      firstName: "John",
      lastName: "Doe",
      email: prev.email || "john.doe@example.com",
      phone: "+234 800 123 4567",
      address: "123 Test Street",
      city: "Lagos",
      state: "Lagos",
      postalCode: "100001"
    }));
  };

  // Paystack configuration
  const paystackConfig = {
    reference: new Date().getTime().toString(),
    email: shippingInfo.email,
    amount: total * 100, // Amount in kobo
    publicKey: import.meta.env.VITE_PAYSTACK_PUBLIC_KEY || "",
    currency: "NGN",
    metadata: {
      custom_fields: [
        {
          display_name: "Customer Name",
          variable_name: "customer_name",
          value: `${shippingInfo.firstName} ${shippingInfo.lastName}`
        },
        {
          display_name: "Phone",
          variable_name: "phone",
          value: shippingInfo.phone
        }
      ]
    }
  };

  const initializePayment = usePaystackPayment(paystackConfig);

  const handlePaystackSuccess = async (reference: any) => {
    console.log("Payment successful:", reference);
    setIsProcessing(true);
    
    try {
      // Verify payment with backend
      const response = await fetch('/api/verify-payment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ reference: reference.reference }),
      });
      
      if (response.ok && user) {
        // Group cart items by merchant
        const itemsByMerchant = cartItems.reduce((groups, item) => {
          const merchantId = item.product?.merchantId || "";
          if (!groups[merchantId]) {
            groups[merchantId] = [];
          }
          groups[merchantId].push(item);
          return groups;
        }, {} as Record<string, typeof cartItems>);

        // Create separate orders for each merchant
        const orderIds = [];
        for (const [merchantId, merchantItems] of Object.entries(itemsByMerchant)) {
          const merchantTotal = merchantItems.reduce((sum, item) => {
            return sum + (item.product?.price || 0) * item.quantity;
          }, 0);
          
          const orderData: InsertOrder = {
            customerId: user.uid,
            merchantId,
            products: merchantItems.map(item => ({
              productId: item.productId,
              productName: item.product?.name || "",
              quantity: item.quantity,
              price: item.product?.price || 0,
              subtotal: (item.product?.price || 0) * item.quantity,
              imageUrl: item.product?.imageUrl,
            })),
            totalAmount: merchantTotal,
            paymentStatus: "paid" as const,
            orderStatus: "pending" as const,
            paymentReference: reference.reference,
            shippingAddress: {
              firstName: shippingInfo.firstName,
              lastName: shippingInfo.lastName,
              phone: shippingInfo.phone,
              address: shippingInfo.address,
              city: shippingInfo.city,
              country: shippingInfo.country,
            },
            notes: `Paid via Paystack: ${reference.reference}`,
          };

          const orderId = await createOrder(orderData);
          orderIds.push(orderId);
          console.log(`Order created for merchant ${merchantId}:`, orderId);
        }

        // Clear user's cart from Firestore
        await clearUserCart(user.uid);
        
        // Clear local cart state
        clearCart();
        
        toast({
          title: "Payment Successful!",
          description: `Your payment of ${formatPrice(total)} has been confirmed.`,
          variant: "default",
        });
        
        // Navigate to orders page
        navigate("/orders");
      } else {
        throw new Error("Payment verification failed");
      }
    } catch (error) {
      console.error("Payment verification error:", error);
      toast({
        title: "Payment Verification Failed",
        description: "Please contact support with your transaction reference.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePaystackClose = () => {
    toast({
      title: "Payment Cancelled",
      description: "Your payment was cancelled. You can try again.",
      variant: "destructive",
    });
  };

  const handlePlaceOrder = async () => {
    // Validate required fields
    const requiredFields = ['firstName', 'lastName', 'email', 'phone', 'address', 'city', 'state'];
    const missingFields = requiredFields.filter(field => {
      const value = shippingInfo[field as keyof typeof shippingInfo];
      return !value || value.toString().trim() === '';
    });
    
    console.log("Shipping info:", shippingInfo);
    console.log("Missing fields:", missingFields);
    
    if (missingFields.length > 0) {
      toast({
        title: "Missing Information",
        description: `Please fill in the following required fields: ${missingFields.join(', ')}`,
        variant: "destructive",
      });
      return;
    }

    // Validate cart items have valid merchantIds
    const itemsWithoutMerchant = cartItems.filter(item => 
      !item.product?.merchantId || item.product.merchantId.trim() === ''
    );
    
    if (itemsWithoutMerchant.length > 0) {
      console.error("Cart items without valid merchantId:", itemsWithoutMerchant);
      toast({
        title: "Invalid Cart Items",
        description: "Some items in your cart have invalid merchant information. Please refresh your cart and try again.",
        variant: "destructive",
      });
      return;
    }

    if (paymentMethod === "paystack") {
      // Initialize Paystack payment
      initializePayment({
        onSuccess: handlePaystackSuccess,
        onClose: handlePaystackClose
      });
    } else if (paymentMethod === "wallet" && user) {
      // Handle wallet payment
      setIsProcessing(true);
      
      try {
        // Validate wallet data is loaded and has sufficient balance
        if (isWalletLoading) {
          throw new Error("Loading wallet data, please wait...");
        }
        
        if (!wallet || wallet.balance < total) {
          throw new Error("Insufficient wallet balance");
        }

        // Get Firebase auth token
        const authToken = await user.getIdToken();
        // Group cart items by merchant
        const itemsByMerchant = cartItems.reduce((groups, item) => {
          const merchantId = item.product?.merchantId || "";
          if (!groups[merchantId]) {
            groups[merchantId] = [];
          }
          groups[merchantId].push(item);
          return groups;
        }, {} as Record<string, typeof cartItems>);

        // Calculate totals for proper shipping/tax allocation
        const subtotal = cartItems.reduce((sum, item) => {
          return sum + (item.product?.price || 0) * item.quantity;
        }, 0);
        
        const walletReference = `wallet_checkout_${user.uid}_${Date.now()}`;
        
        // Create orders with proper amount allocation (including proportional shipping/tax)
        const orderDetails = [];
        
        for (const [merchantId, merchantItems] of Object.entries(itemsByMerchant)) {
          const merchantSubtotal = merchantItems.reduce((sum, item) => {
            return sum + (item.product?.price || 0) * item.quantity;
          }, 0);
          
          // Allocate shipping and tax proportionally based on merchant's share of subtotal
          const merchantProportion = subtotal > 0 ? merchantSubtotal / subtotal : 0;
          const merchantShipping = shipping * merchantProportion;
          const merchantTax = tax * merchantProportion;
          const merchantTotal = merchantSubtotal + merchantShipping + merchantTax;
          
          const orderData: InsertOrder = {
            customerId: user.uid,
            merchantId,
            products: merchantItems.map(item => ({
              productId: item.productId,
              productName: item.product?.name || "",
              quantity: item.quantity,
              price: item.product?.price || 0,
              subtotal: (item.product?.price || 0) * item.quantity,
              imageUrl: item.product?.imageUrl,
            })),
            totalAmount: merchantTotal, // Includes allocated shipping and tax
            paymentStatus: "pending" as const, // Will be updated after payment
            orderStatus: "pending" as const,
            paymentReference: walletReference,
            shippingAddress: {
              firstName: shippingInfo.firstName,
              lastName: shippingInfo.lastName,
              phone: shippingInfo.phone,
              address: shippingInfo.address,
              city: shippingInfo.city,
              country: shippingInfo.country,
            },
            notes: `Wallet payment in progress: ${walletReference}`,
          };

          // Create order and immediately process payment for better error handling
          try {
            const orderId = await createOrder(orderData);
            console.log(`Order created for merchant ${merchantId}:`, orderId);
            
            // Process wallet payment immediately for this order
            const idempotencyKey = `${walletReference}_${merchantId}_${orderId}`;
            
            const walletPaymentResponse = await fetch('/api/wallet/order-checkout', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`,
                'Idempotency-Key': idempotencyKey,
              },
              body: JSON.stringify({
                orderId: orderId,
                merchantId: merchantId,
                orderAmount: Math.round(merchantTotal * 100), // Convert to minor units (kobo)
                // Commission rate is controlled server-side for security
              }),
            });

            if (!walletPaymentResponse.ok) {
              const errorData = await walletPaymentResponse.json();
              throw new Error(`Wallet payment failed for order ${orderId}: ${errorData.error || 'Unknown error'}`);
            }

            const walletPaymentData = await walletPaymentResponse.json();
            console.log(`✅ Wallet payment successful for order ${orderId}:`, walletPaymentData);
            
            orderDetails.push({ orderId, merchantId, amount: merchantTotal });
            
          } catch (error) {
            console.error(`Error processing order for merchant ${merchantId}:`, error);
            throw error; // Stop processing further orders if one fails
          }
        }

        // Clear user's cart from Firestore
        await clearUserCart(user.uid);
        
        // Clear local cart state
        clearCart();
        
        toast({
          title: "Payment Successful!",
          description: `Your wallet payment of ${formatPrice(total)} has been processed.`,
          variant: "default",
        });
        
        // Navigate to orders page
        navigate("/orders");
        
      } catch (error) {
        console.error("Wallet payment error:", error);
        toast({
          title: "Wallet Payment Failed",
          description: error instanceof Error ? error.message : "Could not process wallet payment. Please try again.",
          variant: "destructive",
        });
      } finally {
        setIsProcessing(false);
      }
    } else {
      toast({
        title: "Payment method not available",
        description: "Please select a valid payment method.",
        variant: "destructive",
      });
    }
  };

  if (cartCount === 0) {
    return null; // Will redirect via useEffect
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="flex items-center gap-4 mb-8">
            <Button variant="default" size="sm" onClick={() => navigate("/cart")} data-testid="button-back-to-cart">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Cart
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-foreground">Checkout</h1>
              <p className="text-foreground">
                Complete your order - {cartCount} item{cartCount !== 1 ? 's' : ''} in your cart
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Shipping Information */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 justify-between">
                    <div className="flex items-center gap-2">
                      <User className="w-5 h-5" />
                      Shipping Information
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="firstName" className="text-foreground">
                        First Name <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="firstName"
                        value={shippingInfo.firstName}
                        onChange={(e) => handleInputChange('firstName', e.target.value)}
                        data-testid="input-first-name"
                        className={!shippingInfo.firstName.trim() ? "border-red-300" : ""}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="lastName" className="text-foreground">
                        Last Name <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="lastName"
                        value={shippingInfo.lastName}
                        onChange={(e) => handleInputChange('lastName', e.target.value)}
                        data-testid="input-last-name"
                        className={!shippingInfo.lastName.trim() ? "border-red-300" : ""}
                        required
                      />
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="email" className="text-foreground">
                      Email <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      value={shippingInfo.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      data-testid="input-email"
                      className={!shippingInfo.email.trim() ? "border-red-300" : ""}
                      required
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="phone" className="text-foreground">
                      Phone Number <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="phone"
                      value={shippingInfo.phone}
                      onChange={(e) => handleInputChange('phone', e.target.value)}
                      placeholder="+234 800 000 0000"
                      data-testid="input-phone"
                      className={!shippingInfo.phone.trim() ? "border-red-300" : ""}
                      required
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="address" className="text-foreground">
                      Address <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="address"
                      value={shippingInfo.address}
                      onChange={(e) => handleInputChange('address', e.target.value)}
                      placeholder="Street address"
                      data-testid="input-address"
                      className={!shippingInfo.address.trim() ? "border-red-300" : ""}
                      required
                    />
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor="state" className="text-foreground">
                        State <span className="text-red-500">*</span>
                      </Label>
                      <Select value={shippingInfo.state} onValueChange={(value) => handleInputChange('state', value)}>
                        <SelectTrigger className={!shippingInfo.state.trim() ? "border-red-300" : ""}>
                          <SelectValue placeholder="Select state" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Abia">Abia</SelectItem>
                          <SelectItem value="Adamawa">Adamawa</SelectItem>
                          <SelectItem value="Akwa Ibom">Akwa Ibom</SelectItem>
                          <SelectItem value="Anambra">Anambra</SelectItem>
                          <SelectItem value="Bauchi">Bauchi</SelectItem>
                          <SelectItem value="Bayelsa">Bayelsa</SelectItem>
                          <SelectItem value="Benue">Benue</SelectItem>
                          <SelectItem value="Borno">Borno</SelectItem>
                          <SelectItem value="Cross River">Cross River</SelectItem>
                          <SelectItem value="Delta">Delta</SelectItem>
                          <SelectItem value="Ebonyi">Ebonyi</SelectItem>
                          <SelectItem value="Edo">Edo</SelectItem>
                          <SelectItem value="Ekiti">Ekiti</SelectItem>
                          <SelectItem value="Enugu">Enugu</SelectItem>
                          <SelectItem value="FCT">FCT (Abuja)</SelectItem>
                          <SelectItem value="Gombe">Gombe</SelectItem>
                          <SelectItem value="Imo">Imo</SelectItem>
                          <SelectItem value="Jigawa">Jigawa</SelectItem>
                          <SelectItem value="Kaduna">Kaduna</SelectItem>
                          <SelectItem value="Kano">Kano</SelectItem>
                          <SelectItem value="Katsina">Katsina</SelectItem>
                          <SelectItem value="Kebbi">Kebbi</SelectItem>
                          <SelectItem value="Kogi">Kogi</SelectItem>
                          <SelectItem value="Kwara">Kwara</SelectItem>
                          <SelectItem value="Lagos">Lagos</SelectItem>
                          <SelectItem value="Nasarawa">Nasarawa</SelectItem>
                          <SelectItem value="Niger">Niger</SelectItem>
                          <SelectItem value="Ogun">Ogun</SelectItem>
                          <SelectItem value="Ondo">Ondo</SelectItem>
                          <SelectItem value="Osun">Osun</SelectItem>
                          <SelectItem value="Oyo">Oyo</SelectItem>
                          <SelectItem value="Plateau">Plateau</SelectItem>
                          <SelectItem value="Rivers">Rivers</SelectItem>
                          <SelectItem value="Sokoto">Sokoto</SelectItem>
                          <SelectItem value="Taraba">Taraba</SelectItem>
                          <SelectItem value="Yobe">Yobe</SelectItem>
                          <SelectItem value="Zamfara">Zamfara</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="city" className="text-foreground">
                        City <span className="text-red-500">*</span>
                      </Label>
                      <Select 
                        value={shippingInfo.city} 
                        onValueChange={(value) => handleInputChange('city', value)}
                        disabled={!shippingInfo.state}
                      >
                        <SelectTrigger className={!shippingInfo.city.trim() ? "border-red-300" : ""}>
                          <SelectValue 
                            placeholder={
                              !shippingInfo.state 
                                ? "Select state first" 
                                : "Select city"
                            } 
                          />
                        </SelectTrigger>
                        <SelectContent>
                          {getCitiesForState(shippingInfo.state).map((city) => (
                            <SelectItem key={city} value={city}>
                              {city}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Payment Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="w-5 h-5" />
                    Payment Method
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center space-x-2">
                      <input
                        type="radio"
                        id="wallet"
                        name="payment"
                        value="wallet"
                        checked={paymentMethod === "wallet"}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        className="radio-green border-gray-300 focus:ring-green-500 focus:ring-2"
                        data-testid="radio-wallet"
                        disabled={!wallet || wallet.balance < total}
                      />
                      <label htmlFor="wallet" className="text-sm font-medium text-foreground flex items-center gap-2">
                        <Wallet className="w-4 h-4" />
                        Pay with Wallet
                        {!isWalletLoading && wallet && (
                          <span className="text-xs text-muted-foreground">
                            (Balance: {formatCurrency(wallet.balance)})
                          </span>
                        )}
                      </label>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <input
                        type="radio"
                        id="paystack"
                        name="payment"
                        value="paystack"
                        checked={paymentMethod === "paystack"}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        className="w-4 h-4 text-primary bg-gray-100 border-gray-300 focus:ring-primary"
                        data-testid="radio-paystack"
                        disabled={true}
                      />
                      <label htmlFor="paystack" className="text-sm font-medium text-muted-foreground">
                        Pay with Paystack (Card/Bank Transfer) - Coming Soon
                      </label>
                    </div>
                  </div>
                  
                  {paymentMethod === "paystack" && (
                    <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                      <p className="text-sm text-blue-800">
                        💳 You will be redirected to Paystack to complete your payment securely.
                      </p>
                    </div>
                  )}
                  
                  
                  {paymentMethod === "wallet" && (
                    <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                      {wallet && wallet.balance >= total ? (
                        <p className="text-sm text-green-800">
                          💳 {formatCurrency(total)} will be deducted from your wallet balance. Remaining balance after purchase: {formatCurrency(wallet.balance - total)}
                        </p>
                      ) : (
                        <p className="text-sm text-red-800">
                          ❌ Insufficient wallet balance. Please top up your wallet or choose a different payment method.
                        </p>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Order Summary */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Package className="w-5 h-5" />
                    Order Summary
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Cart Items */}
                  <div className="space-y-3 max-h-60 overflow-y-auto">
                    {cartItems.map((item) => (
                      <div key={item.id} className="flex items-center gap-3 p-3 border rounded-lg bg-white">
                        <div className="w-12 h-12 bg-muted rounded flex items-center justify-center flex-shrink-0">
                          <Package className="w-6 h-6 text-foreground" />
                        </div>
                        <div className="flex-grow min-w-0">
                          <h4 className="font-medium text-sm line-clamp-1">
                            {item.product?.name || `Product ${item.productId}`}
                          </h4>
                          <p className="text-xs text-foreground">
                            Qty: {item.quantity} × {formatPrice(item.product?.price || 0)}
                          </p>
                        </div>
                        <div className="text-sm font-medium">
                          {formatPrice((item.product?.price || 0) * item.quantity)}
                        </div>
                      </div>
                    ))}
                  </div>

                  <Separator />

                  {/* Totals */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Subtotal ({cartCount} items)</span>
                      <span>{formatPrice(subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Shipping</span>
                      <span className={shipping === 0 ? "text-green-600" : ""}>
                        {shipping === 0 ? "FREE" : formatPrice(shipping)}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>VAT (7.5%)</span>
                      <span>{formatPrice(tax)}</span>
                    </div>
                  </div>

                  <Separator />

                  <div className="flex justify-between text-lg font-semibold">
                    <span>Total</span>
                    <span>{formatPrice(total)}</span>
                  </div>

                  <Button 
                    className="w-full" 
                    size="lg" 
                    onClick={handlePlaceOrder}
                    disabled={isProcessing || !shippingInfo.email}
                    data-testid="button-place-order"
                  >
                    {isProcessing ? "Processing..." : 
                     paymentMethod === "paystack" ? `Pay ${formatPrice(total)} with Paystack` :
                     paymentMethod === "wallet" ? `Pay ${formatPrice(total)} from Wallet` :
                     `Place Order - ${formatPrice(total)}`}
                  </Button>

                  <div className="text-center text-xs text-foreground">
                    <p>By placing this order, you agree to our Terms of Service</p>
                  </div>
                </CardContent>
              </Card>

              {/* Delivery Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MapPin className="w-5 h-5" />
                    Delivery Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-sm space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                    <span>Standard delivery: 3-5 business days</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}